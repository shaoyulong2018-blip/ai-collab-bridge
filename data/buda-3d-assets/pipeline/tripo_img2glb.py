#!/usr/bin/env python3
"""Tripo v3 图片转 3D 管线（量产版）：一张产品图 -> GLB（可选再转 USDZ）。

流程（Tripo OpenAPI v3，任务式异步调用）：
  1. POST /v3/files                          上传图片 -> data.file_token
  2. POST /v3/generation/image-to-model      建图转3D任务 -> data.task_id
  3. GET  /v3/tasks/{task_id}                轮询至 success（结果 URL 约 5 分钟过期，必须立即下载）
  4. 下载 output 里的 GLB 直链落盘
  5. 可选 --usdz：POST /v3/models/convert 再转一份 USDZ（iOS AR Quick Look 用）

鉴权：Authorization: Bearer tsk_...（Key 从环境变量 TRIPO_API_KEY 读，绝不写进代码/日志）
基址：国际 https://openapi.tripo3d.ai/v3 ；国内 https://openapi.tripo3d.com/v3 （--cn 切换）

用法：
  export TRIPO_API_KEY=tsk_xxxxxxxx
  python3 tripo_img2glb.py 蛋糕.jpg -o out/                # 出 GLB
  python3 tripo_img2glb.py 花束.png -o out/ --usdz         # GLB + USDZ
  python3 tripo_img2glb.py 蛋糕.jpg --dry-run              # 只打印将要发送的请求，不花 credits

计费参考（2026-11 官方价目，1 credit = $0.01）：图转3D 带贴图约 30-40 credits/个（$0.30-0.40）。
本脚本默认 face_limit=50000 + meshopt 压缩，面向网页/手机展示场景。
仅用 Python 标准库，无第三方依赖。
"""
import argparse, json, mimetypes, os, sys, time, uuid
import urllib.request, urllib.error

BASE_INTL = "https://openapi.tripo3d.ai/v3"
BASE_CN = "https://openapi.tripo3d.com/v3"


def http_json(url, key, payload=None, method="POST"):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"Bearer {key}")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode())


def upload_file(base, key, path):
    """POST /v3/files (multipart, field 'file') -> file_token"""
    boundary = "----tripo" + uuid.uuid4().hex
    mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
    with open(path, "rb") as f:
        blob = f.read()
    body = b""
    body += f"--{boundary}\r\n".encode()
    body += f'Content-Disposition: form-data; name="file"; filename="{os.path.basename(path)}"\r\n'.encode()
    body += f"Content-Type: {mime}\r\n\r\n".encode()
    body += blob + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    req = urllib.request.Request(base + "/files", data=body, method="POST")
    req.add_header("Authorization", f"Bearer {key}")
    req.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")
    with urllib.request.urlopen(req, timeout=300) as r:
        resp = json.loads(r.read().decode())
    token = (resp.get("data") or {}).get("file_token")
    if not token:
        raise RuntimeError(f"upload failed: {resp}")
    return token


def find_model_url(obj, prefer_ext):
    """在任务 output 里递归找模型直链（优先 pbr/model 命名的键）。"""
    hits = []
    def walk(o, keyname=""):
        if isinstance(o, dict):
            for k, v in o.items():
                walk(v, k)
        elif isinstance(o, list):
            for v in o:
                walk(v, keyname)
        elif isinstance(o, str) and o.startswith("http") and prefer_ext in o.split("?")[0]:
            hits.append((keyname, o))
    walk(obj)
    if not hits:
        return None
    for pref in ("pbr", "model", "glb"):
        for k, u in hits:
            if pref in k.lower():
                return u
    return hits[0][1]


def poll_task(base, key, task_id, timeout_s=900):
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        resp = http_json(f"{base}/tasks/{task_id}", key, method="GET")
        data = resp.get("data") or {}
        status = data.get("status")
        prog = data.get("progress")
        print(f"  [{task_id[:8]}] status={status} progress={prog}", flush=True)
        if status == "success":
            return data
        if status in ("failed", "cancelled", "banned", "expired"):
            raise RuntimeError(f"task {status}: {json.dumps(data, ensure_ascii=False)[:500]}")
        time.sleep(3)  # 官方建议轮询 <1 次/秒
    raise TimeoutError(f"task {task_id} not finished in {timeout_s}s")


def download(url, dest):
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req, timeout=600) as r, open(dest, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
    return os.path.getsize(dest)


def main():
    ap = argparse.ArgumentParser(description="Tripo v3 image -> GLB pipeline")
    ap.add_argument("image", help="产品图片（PNG/JPEG/WebP，<=20MB，主体清晰、背景干净）")
    ap.add_argument("-o", "--out-dir", default="out")
    ap.add_argument("--model", default="v3.1-20260211", help="模型版本（默认最新 v3.1）")
    ap.add_argument("--face-limit", type=int, default=50000, help="面数上限（网页展示 1万-5万）")
    ap.add_argument("--texture-quality", default="standard", choices=["standard", "detailed"])
    ap.add_argument("--no-pbr", action="store_true", help="只要基础贴图、不要 PBR 材质")
    ap.add_argument("--usdz", action="store_true", help="额外转一份 USDZ（iOS AR）")
    ap.add_argument("--cn", action="store_true", help="用国内基址 openapi.tripo3d.com")
    ap.add_argument("--dry-run", action="store_true", help="只打印计划、不发请求")
    args = ap.parse_args()

    base = BASE_CN if args.cn else BASE_INTL
    payload = {
        "input": "<file_token from upload>",
        "model": args.model,
        "texture": True,
        "pbr": not args.no_pbr,
        "texture_quality": args.texture_quality,
        "face_limit": args.face_limit,
        "compress": "geometry",  # meshopt 压缩，网页加载更快
    }
    if args.dry_run:
        print(f"POST {base}/files  (multipart: {args.image})")
        print(f"POST {base}/generation/image-to-model")
        print(json.dumps(payload, indent=2, ensure_ascii=False))
        print(f"GET  {base}/tasks/{{task_id}}  (poll)")
        if args.usdz:
            print(f"POST {base}/models/convert  (format=USDZ)")
        return

    key = os.environ.get("TRIPO_API_KEY", "").strip()
    if not key:
        sys.exit("缺少 TRIPO_API_KEY 环境变量（tsk_ 开头，在 developers.tripo3d.ai 创建）")
    if not os.path.isfile(args.image):
        sys.exit(f"图片不存在：{args.image}")
    os.makedirs(args.out_dir, exist_ok=True)
    stem = os.path.splitext(os.path.basename(args.image))[0]

    print("1/4 上传图片…")
    token = upload_file(base, key, args.image)
    payload["input"] = token

    print("2/4 创建图转3D任务…")
    resp = http_json(base + "/generation/image-to-model", key, payload)
    task_id = (resp.get("data") or {}).get("task_id")
    if not task_id:
        sys.exit(f"create task failed: {resp}")

    print("3/4 等待生成（结果链接约5分钟过期，成功后立即下载）…")
    data = poll_task(base, key, task_id)
    output = data.get("output") or {}
    glb_url = find_model_url(output, ".glb")
    if not glb_url:
        sys.exit(f"no GLB in output: {json.dumps(output, ensure_ascii=False)[:500]}")

    glb_path = os.path.join(args.out_dir, stem + ".glb")
    size = download(glb_url, glb_path)
    print(f"4/4 GLB 已保存：{glb_path}（{size/1e6:.2f} MB，credits_consumed={data.get('credits_consumed')}）")

    if args.usdz:
        print("附加：转 USDZ…")
        try:
            cresp = http_json(base + "/models/convert", key,
                              {"input": task_id, "format": "USDZ"})
            ctask = (cresp.get("data") or {}).get("task_id")
            cdata = poll_task(base, key, ctask)
            usdz_url = find_model_url(cdata.get("output") or {}, ".usdz")
            if usdz_url:
                usdz_path = os.path.join(args.out_dir, stem + ".usdz")
                sz = download(usdz_url, usdz_path)
                print(f"USDZ 已保存：{usdz_path}（{sz/1e6:.2f} MB）")
            else:
                print("转换任务成功但未找到 USDZ 链接，请按任务输出人工确认。")
        except Exception as e:
            print(f"USDZ 转换失败（不影响 GLB）：{e}")


if __name__ == "__main__":
    main()
