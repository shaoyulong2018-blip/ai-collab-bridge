import base64, json, sys, time, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import DynamicCredentialError, add_surrogate_to_request, read_json_response

BASE = "https://generativelanguage.googleapis.com"
HOSTS = ["generativelanguage.googleapis.com"]
CRED = "custom.gemini"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
MODEL = "gemini-2.5-flash-image"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def attach(req):
    try:
        add_surrogate_to_request(req, CRED, allowed_hosts=HOSTS)
    except DynamicCredentialError:
        add_surrogate_to_request(req, CRED, entry_name="api_key", allowed_hosts=HOSTS)

STYLE = (
    "Chibi Q-version hand-drawn watercolor children's picture-book character illustration, "
    "matching the attached reference image's art style exactly: soft watercolor texture, "
    "thick warm-brown outlines, huge sparkling dark-brown eyes with star-shaped highlights, "
    "rosy pink blush on the cheeks, gentle happy smile, face fully visible and unobstructed, "
    "nothing covering the face. One single character only, front view, full body, standing in a "
    "neutral standard pose with both arms relaxed and hanging naturally at the sides, hands empty, "
    "no props, no bag, no hat. Wearing plain modern everyday casual clothes in muted neutral colors "
    "(a simple long-sleeve top, trousers and flat shoes). Solid very light cream background, "
    "character centered with comfortable margins on all sides. No text, no letters, no watermark."
)

CHARS = [
    ("male-child",   "A 6-year-old Chinese boy, very short and round chubby proportions (head about 55% of total height), short black hair, round baby face."),
    ("male-teen",    "A 14-year-old Chinese teenage boy, slim and lanky taller proportions (head about 40% of total height), neat short black hair, fresh youthful face."),
    ("male-youth",   "A 28-year-old Chinese young man, standard healthy build (head about 38% of total height), short black hair, bright confident face."),
    ("male-middle",  "A 45-year-old Chinese middle-aged man, slightly stocky sturdy build (head about 38% of total height), short black hair with a few grey strands at the temples, calm steady mature face with faint smile lines."),
    ("male-elder",   "A 68-year-old Chinese elderly man, white-grey hair and a short neat white beard, kind vigorous grandfatherly face with gentle wrinkles, standing straight and energetic (head about 38% of total height)."),
    ("female-child", "A 6-year-old Chinese girl, very short and round chubby proportions (head about 55% of total height), black hair in two braided pigtails, round baby face."),
    ("female-teen",  "A 14-year-old Chinese teenage girl, slim taller proportions (head about 40% of total height), black hair in a high ponytail, fresh youthful face."),
    ("female-youth", "A 28-year-old Chinese young woman, standard build (head about 38% of total height), long straight black hair worn down, bright gentle face."),
    ("female-middle","A 45-year-old Chinese middle-aged woman, graceful build (head about 38% of total height), black hair in a neat low bun, elegant composed mature face with faint smile lines."),
    ("female-elder", "A 68-year-old Chinese elderly woman, silver-grey hair in a tidy bun, kind grandmotherly face with gentle wrinkles and a warm benevolent smile (head about 38% of total height)."),
]

def gen(name, desc, ref_b64):
    prompt = STYLE + " Character: " + desc
    payload = {
        "contents": [{"parts": [
            {"inline_data": {"mime_type": "image/png", "data": ref_b64}},
            {"text": prompt},
        ]}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
    }
    data = json.dumps(payload).encode()
    req = urllib.request.Request(BASE + "/v1beta/models/" + MODEL + ":generateContent", data=data, method="POST")
    req.add_header("User-Agent", UA)
    req.add_header("Content-Type", "application/json")
    attach(req)
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=180) as resp:
            body = read_json_response(resp)
    except urllib.error.HTTPError as e:
        try:
            body = json.loads(e.read().decode() or "{}")
        except Exception:
            body = {}
        return ("HTTP %s" % e.code), body
    cands = body.get("candidates") or []
    if not cands:
        return "no_candidates", body
    parts = ((cands[0].get("content") or {}).get("parts")) or []
    for p in parts:
        if isinstance(p, dict):
            inline = p.get("inlineData") or p.get("inline_data")
            if inline and inline.get("data"):
                out = "/home/hatch/workspace/character-models/" + name + ".png"
                with open(out, "wb") as f:
                    f.write(base64.b64decode(inline["data"]))
                return "ok", {"path": out, "usage": body.get("usageMetadata")}
    return "no_image_part", body

def main():
    with open("/home/hatch/workspace/miniprogram-engine/assets/me.png", "rb") as f:
        ref_b64 = base64.b64encode(f.read()).decode()
    only = sys.argv[1:] or None
    for name, desc in CHARS:
        if only and name not in only:
            continue
        for attempt in range(2):
            status, info = gen(name, desc, ref_b64)
            if status == "ok":
                print(name, "OK", info.get("usage"))
                break
            print(name, "FAIL", status, json.dumps(info)[:300])
            time.sleep(8)
        time.sleep(3)

if __name__ == "__main__":
    main()
