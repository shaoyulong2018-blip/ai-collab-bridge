#!/usr/bin/env python3
"""Generate Gita game epic BGMs via UnificAlly (instrumental).
Runs ON LA. Reads UNIFICALLY_KEYS / UNIFICALLY_KEY from
/opt/makesong/makesong.env; never prints key values.
Cost: $0.06 per task (two clips). Usage: gen_gita_bgm.py key [key...]"""
import json
import os
import subprocess
import sys
import time
import urllib.request

ENV_FILE = "/opt/makesong/makesong.env"
API = "https://api.unifically.com/v1"
MODEL = "suno-ai/music"
MV = "chirp-hawk"
OUT_DIR = "/tmp/gita-bgm"

ALL = {
    "theme": {
        "title": "Gita Main Theme",
        "style": ("epic cinematic orchestral instrumental, full symphony orchestra and "
                  "wordless choir pads, heroic and solemn, ancient battlefield at dawn, "
                  "deep war drums under sweeping strings and brass, majestic main theme, "
                  "seamless loop, no vocals, no lyrics, no words"),
        "prompt": ("The main theme of an ancient battlefield at dawn: a full symphony "
                   "orchestra with wordless choir pads, heroic and solemn. Deep war drums "
                   "pulse beneath sweeping strings and noble brass as first light breaks "
                   "over the field of Kurukshetra, a warrior prince standing in his chariot "
                   "between two armies. Grand, timeless, awe-filled, seamless loopable, "
                   "pure instrumental, no vocals, no lyrics, no words."),
    },
    "fog": {
        "title": "Fog of Despair",
        "style": ("dark oppressive orchestral instrumental, low strings drone, distant "
                  "war horns, slow and heavy, fog of despair on an ancient battlefield, "
                  "cinematic game background music, seamless loop, no vocals, no lyrics, "
                  "no words"),
        "prompt": ("A dark, oppressive orchestral fog: low strings drone endlessly while "
                   "distant war horns call through mist over a silent battlefield. Slow, "
                   "heavy, suffocating despair, a hero's courage dissolving before the "
                   "battle begins. Very slow tempo, deep and shadowed, seamless loopable, "
                   "pure instrumental, no vocals, no lyrics, no words."),
    },
    "dialogue": {
        "title": "The Sacred Dialogue",
        "style": ("serene majestic orchestral instrumental, harp and warm strings in "
                  "gentle dialogue, wise calm sacred conversation mood, soft tanpura-like "
                  "drone underneath, cinematic game background music, seamless loop, "
                  "no vocals, no lyrics, no words"),
        "prompt": ("A serene and majestic sacred dialogue: harp and warm strings answer "
                   "each other gently like a wise teacher speaking to a troubled student, "
                   "a soft tanpura-like drone glowing underneath. Calm, luminous, patient, "
                   "the stillness at the heart of a battlefield before dawn. Seamless "
                   "loopable, pure instrumental, no vocals, no lyrics, no words."),
    },
    "vishva": {
        "title": "Vishvarupa Cosmic Form",
        "style": ("massive epic orchestral instrumental climax, huge wordless choir pads, "
                  "cosmic revelation, a thousand suns rising at once, thunderous brass and "
                  "full symphony at maximum grandeur, cinematic game background music, "
                  "seamless loop, no vocals, no lyrics, no words"),
        "prompt": ("The cosmic revelation at maximum grandeur: a massive orchestra and "
                   "huge wordless choir erupt as a thousand suns rise at once and the "
                   "universal form is revealed, countless faces and arms of light. "
                   "Thunderous brass, pounding war drums, overwhelming awe and terror and "
                   "wonder together, the peak climax of the whole score. Seamless loopable, "
                   "pure instrumental, no vocals, no lyrics, no words."),
    },
    "dawn": {
        "title": "Dawn of Awakening",
        "style": ("triumphant dawn orchestral instrumental, golden sunrise after darkness, "
                  "soaring strings and wordless choir pads, awakening and resolve, hopeful "
                  "and radiant, cinematic game background music, seamless loop, no vocals, "
                  "no lyrics, no words"),
        "prompt": ("A triumphant dawn after long darkness: golden sunrise breaks over the "
                   "battlefield as soaring strings and wordless choir pads rise with "
                   "awakening and unshakeable resolve. A hero opens his eyes, clear and "
                   "steady, ready to act without attachment. Radiant, uplifting, noble, "
                   "seamless loopable, pure instrumental, no vocals, no lyrics, no words."),
    },
    "finale": {
        "title": "Gita Finale Theme",
        "style": ("majestic epic orchestral instrumental, full triumphant main theme "
                  "reprise, full symphony orchestra and wordless choir pads, heroic finale, "
                  "sweeping strings, brass and war drums, ancient battlefield victory at "
                  "dawn, seamless loop, no vocals, no lyrics, no words"),
        "prompt": ("The complete majestic finale of the main theme: full symphony and "
                   "wordless choir in a triumphant, fully-open statement of the heroic "
                   "theme, sweeping strings, blazing brass and deep war drums over an "
                   "ancient battlefield now bathed in morning light. Enlightenment won, "
                   "duty embraced, the most uplifting and complete version of the theme. "
                   "Seamless loopable, pure instrumental, no vocals, no lyrics, no words."),
    },
}


def load_key():
    names = ["UNIFICALLY_" + "KEYS", "UNIFICALLY_" + "KEY"]
    found = {}
    with open(ENV_FILE, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() in names:
                found[k.strip()] = v.strip().strip('"').strip("'")
    raw = found.get(names[0]) or found.get(names[1]) or ""
    parts = [p.strip() for p in raw.replace(";", ",").split(",") if p.strip()]
    return parts[0] if parts else ""


KEY = load_key()
if not KEY:
    sys.exit("no unifically key")


def http(url, payload=None, timeout=60):
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url, data=data, method=("POST" if payload is not None else "GET"),
        headers={"Authorization": "Bearer " + KEY,
                 "Content-Type": "application/json",
                 "User-Agent": "Mozilla/5.0 (gita-bgm unifically)"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def data_of(resp):
    if isinstance(resp, dict) and isinstance(resp.get("data"), dict):
        return resp["data"]
    return resp if isinstance(resp, dict) else {}


def mean_volume_db(path):
    out = subprocess.run(
        ["ffmpeg", "-i", path, "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    for line in out.splitlines():
        if "mean_volume" in line:
            try:
                return float(line.rsplit(":", 1)[1].strip().replace(" dB", ""))
            except ValueError:
                return None
    return None


def gen_one(key):
    cfg = ALL[key]
    sub = http(API + "/tasks",
               {"model": MODEL,
                "input": {"mv": MV, "custom": True, "make_instrumental": True,
                          "prompt": cfg["prompt"], "tags": cfg["style"],
                          "title": cfg["title"]}})
    d = data_of(sub)
    task_id = d.get("task_id") or d.get("id")
    print(key, "task_id", task_id, flush=True)
    if not task_id:
        print("SUBMIT_FAIL", key, str(sub)[:300], flush=True)
        return {"key": key, "task_id": None, "choices": [], "error": "no task id"}
    clips = []
    deadline = time.time() + 420
    failed = None
    while time.time() < deadline:
        time.sleep(10)
        q = data_of(http(API + "/tasks/" + str(task_id)))
        st = str(q.get("status") or "").lower()
        print(key, "status", st, flush=True)
        if st in ("completed", "succeeded", "success", "done"):
            clips = q.get("clips") or []
            break
        if st in ("failed", "error", "cancelled", "canceled"):
            failed = st
            break
    if failed:
        return {"key": key, "task_id": task_id, "choices": [], "error": "upstream " + failed}
    if not clips:
        return {"key": key, "task_id": task_id, "choices": [], "error": "timeout no clips"}
    results = []
    for i, clip in enumerate(clips[:2]):
        url = (clip.get("audio_url") or "").strip()
        if not url:
            continue
        path = os.path.join(OUT_DIR, "%s-choice%d.mp3" % (key, i + 1))
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (gita-bgm)"})
        with urllib.request.urlopen(req, timeout=120) as resp:
            blob = resp.read()
        with open(path, "wb") as f:
            f.write(blob)
        dur = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", path]).decode().strip())
        mv_db = mean_volume_db(path)
        results.append({"file": path, "duration": round(dur, 1),
                        "bytes": len(blob), "mean_volume_db": mv_db,
                        "clip_id": clip.get("id")})
        print(key, "choice", i + 1, round(dur, 1), "s", len(blob), "bytes",
              "meanvol", mv_db, flush=True)
    return {"key": key, "task_id": task_id, "choices": results}


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    keys = sys.argv[1:] or list(ALL.keys())
    allres = []
    for k in keys:
        try:
            allres.append(gen_one(k))
        except Exception as e:
            print("ERROR", k, repr(e), flush=True)
            allres.append({"key": k, "task_id": None, "choices": [],
                           "error": repr(e)})
    print("RESULT", json.dumps({"model": MODEL, "mv": MV, "tracks": allres}))


if __name__ == "__main__":
    main()
