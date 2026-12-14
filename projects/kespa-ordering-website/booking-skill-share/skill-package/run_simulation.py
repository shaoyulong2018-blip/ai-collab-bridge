#!/usr/bin/env python3
"""End-to-end simulation for skill booking.direct_phone （电话直接订位）.

No real phone calls, no LLM, no real money. The script boots three local
deposit-engine instances (fixtures: simfree / simengine / simcustom) from
the production engine source and drives them through the skill's own tool
actions (tools/booking_tools.py), exactly as the call layer would:

  A. deposit_mode=none     : availability -> book -> confirm-waived -> paid
  B. prepaid + engine link : book -> engine pay URL -> signed Stripe
                             webhook (checkout.session.completed) -> paid
                             (+ a bad-signature webhook is rejected)
  C. prepaid + custom link : book -> shop's buy.stripe.com link tagged
                             with client_reference_id -> webhook match
                             -> paid; invalid custom links fail config
                             validation before any booking happens
  D. unpaid hold expiry    : hold lapses -> status expired -> slot freed
  E. skill disabled        : actions refuse with skill_disabled
  F. waived-confirm guard  : confirm-waived refused in prepaid mode

Results are written to simulation-results.json next to this script.
Exit code 0 only if every check passes.
"""
import hashlib
import hmac
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
ENGINE_SRC = os.path.expanduser("~/workspace/kespa-deposit")
RUN = os.path.join(HERE, "_simrun")
sys.path.insert(0, os.path.join(PKG, "tools"))
import booking_tools as bt  # noqa: E402

WEBHOOK_SECRET = "sim-webhook-secret"
RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append({"check": name, "pass": bool(cond), "detail": str(detail)[:400]})
    print(("PASS " if cond else "FAIL ") + name + (" :: " + str(detail)[:160] if detail else ""))


def http(method, url, body=None, headers=None, raw=None):
    data = raw if raw is not None else (
        json.dumps(body).encode("utf-8") if body is not None else None)
    req = urllib.request.Request(url, data=data, method=method)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    if data is not None and raw is None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode("utf-8"))
        except Exception:
            return e.code, {}


def start_engine(tenant, port):
    env = dict(os.environ)
    env["DEPOSIT_TENANT"] = tenant
    env["DEPOSIT_PORT"] = str(port)
    env["STRIPE_WEBHOOK_SECRET"] = WEBHOOK_SECRET
    proc = subprocess.Popen(
        [sys.executable, os.path.join(RUN, "server.py")],
        cwd=RUN, env=env,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    base = "http://127.0.0.1:%d" % port
    for _ in range(60):
        try:
            st, _ = http("GET", base + "/api/config")
            if st == 200:
                return proc, base
        except Exception:
            pass
        time.sleep(0.25)
    raise RuntimeError("engine %s did not come up" % tenant)


def signed_webhook(base, event, secret=WEBHOOK_SECRET):
    raw = json.dumps(event).encode("utf-8")
    ts = int(time.time())
    sig = hmac.new(secret.encode(), str(ts).encode() + b"." + raw,
                   hashlib.sha256).hexdigest()
    return http("POST", base + "/api/stripe/webhook", raw=raw,
                headers={"Stripe-Signature": "t=%d,v1=%s" % (ts, sig),
                         "Content-Type": "application/json"})


def paid_event(code):
    return {"type": "checkout.session.completed",
            "data": {"object": {"client_reference_id": code,
                                "payment_status": "paid",
                                "payment_intent": "pi_sim_123",
                                "id": "cs_sim_123"}}}


def main():
    if os.path.exists(RUN):
        shutil.rmtree(RUN)
    os.makedirs(os.path.join(RUN, "tenants"))
    shutil.copy(os.path.join(ENGINE_SRC, "server.py"), RUN)
    shutil.copytree(os.path.join(ENGINE_SRC, "www"), os.path.join(RUN, "www"))
    for f in os.listdir(os.path.join(HERE, "fixtures", "tenants")):
        shutil.copy(os.path.join(HERE, "fixtures", "tenants", f),
                    os.path.join(RUN, "tenants", f))
    date_str = (datetime.now(ZoneInfo("America/Los_Angeles")) + timedelta(days=3)).date().isoformat()
    procs = []
    try:
        # ---------- A. deposit_mode=none ----------
        proc, base = start_engine("simfree", 18261); procs.append(proc)
        key = json.load(open(os.path.join(RUN, "tenants", "simfree.json")))["api_key"]
        eng = bt.EngineClient(base, key)
        pb = bt.PhoneBooking(eng, {"enabled": True, "deposit_mode": "none"})
        av = pb.check_availability("swedish-60", date_str)
        check("A1 availability returns open slots", av["ok"] and av["open_slots"],
              av.get("spoken_options"))
        slot = av["open_slots"][0]
        r = pb.book_on_call("swedish-60", date_str, slot["start_min"],
                            "Sim Guest", "+15550001111")
        check("A2 none-mode booking confirmed on the spot",
              r["ok"] and r["outcome"] == "confirmed" and r["status"] == "paid", r)
        got = eng.get_booking(r["code"])["deposit"]
        check("A3 engine record paid with WAIVED ref",
              got["status"] == "paid" and str(got["payment_ref"]).startswith("WAIVED-"),
              got.get("payment_ref"))
        check("A4 confirmation SMS rendered",
              "Swedish" in r["sms_body"] and "booked" in r["sms_body"].lower(), r["sms_body"])
        av2 = pb.check_availability("swedish-60", date_str)
        check("A5 booked slot no longer offered",
              all(s["start_min"] != slot["start_min"] for s in av2["open_slots"]))

        # ---------- B. prepaid + engine link ----------
        proc, base = start_engine("simengine", 18262); procs.append(proc)
        key = json.load(open(os.path.join(RUN, "tenants", "simengine.json")))["api_key"]
        eng = bt.EngineClient(base, key)
        pb = bt.PhoneBooking(eng, {"enabled": True, "deposit_mode": "prepaid",
                                   "stripe_link_mode": "engine"})
        av = pb.check_availability("swedish-60", date_str)
        slot = av["open_slots"][0]
        r = pb.book_on_call("swedish-60", date_str, slot["start_min"],
                            "Sim Guest", "+15550002222")
        check("B1 prepaid booking held, awaiting deposit",
              r["ok"] and r["outcome"] == "awaiting_deposit" and r["status"] == "pending", r)
        check("B2 pay URL is the engine-hosted pay page",
              r["pay_url"] == base + "/pay/" + r["code"], r["pay_url"])
        check("B3 deposit SMS carries the link",
              r["pay_url"] in r["sms_body"], r["sms_body"])
        st, resp = signed_webhook(base, paid_event(r["code"]), secret="wrong-secret")
        check("B4 webhook with bad signature rejected", st == 400, resp)
        st, resp = signed_webhook(base, paid_event(r["code"]))
        check("B5 signed paid webhook accepted", st == 200 and resp.get("received"), resp)
        got = eng.get_booking(r["code"])["deposit"]
        check("B6 booking confirmed after webhook",
              got["status"] == "paid" and got["payment_ref"] == "pi_sim_123", got)

        # ---------- F. waived-confirm guard in prepaid mode ----------
        av30 = pb.check_availability("swedish-30", date_str)
        slot30 = av30["open_slots"][0]
        r2 = pb.book_on_call("swedish-30", date_str, slot30["start_min"],
                             "Sim Guest", "+15550003333")
        try:
            eng.confirm_waived(r2["code"])
            check("F1 confirm-waived refused in prepaid mode", False, "no error raised")
        except bt.EngineError as e:
            check("F1 confirm-waived refused in prepaid mode",
                  e.status == 400 and e.payload.get("error") == "waived_confirm_not_enabled",
                  e.payload)

        # ---------- D. unpaid hold expiry releases the slot ----------
        dbp = os.path.join(RUN, "data", "deposits-simengine.db")
        conn = sqlite3.connect(dbp)
        conn.execute("UPDATE deposits SET expires_at=? WHERE code=?",
                     (int(time.time()) - 10, r2["code"]))
        conn.commit(); conn.close()
        got = eng.get_booking(r2["code"])["deposit"]
        check("D1 unpaid hold flips to expired", got["status"] == "expired", got["status"])
        av3 = pb.check_availability("swedish-30", date_str)
        check("D2 expired slot is offered again",
              any(s["start_min"] == slot30["start_min"] for s in av3["open_slots"]))

        # ---------- C. prepaid + custom Stripe Payment Link ----------
        proc, base = start_engine("simcustom", 18263); procs.append(proc)
        key = json.load(open(os.path.join(RUN, "tenants", "simcustom.json")))["api_key"]
        eng = bt.EngineClient(base, key)
        bad = bt.validate_config(bt.resolve_config({
            "enabled": True, "deposit_mode": "prepaid", "stripe_link_mode": "custom",
            "custom_stripe_link": "http://evil.example.com/pay"}))
        check("C1 invalid custom link fails validation",
              bad == ["custom_stripe_link_invalid"], bad)
        pb = bt.PhoneBooking(eng, {"enabled": True, "deposit_mode": "prepaid",
                                   "stripe_link_mode": "custom",
                                   "custom_stripe_link": "https://buy.stripe.com/test_simlink123"})
        av = pb.check_availability("swedish-60", date_str)
        slot = av["open_slots"][0]
        r = pb.book_on_call("swedish-60", date_str, slot["start_min"],
                            "Sim Guest", "+15550004444")
        check("C2 pay URL is the shop's own Stripe link, tagged with the code",
              r["pay_url"].startswith("https://buy.stripe.com/test_simlink123")
              and ("client_reference_id=" + r["code"]) in r["pay_url"], r["pay_url"])
        st, resp = signed_webhook(base, paid_event(r["code"]))
        got = eng.get_booking(r["code"])["deposit"]
        check("C3 payment matched back by client_reference_id -> confirmed",
              st == 200 and got["status"] == "paid", got)

        # ---------- E. skill disabled ----------
        pb_off = bt.PhoneBooking(eng, {"enabled": False})
        r = pb_off.check_availability("swedish-60", date_str)
        check("E1 disabled skill refuses actions",
              r == {"ok": False, "error": "skill_disabled"}, r)
    finally:
        for p in procs:
            p.terminate()
    passed = sum(1 for x in RESULTS if x["pass"])
    out = {"ran_at": datetime.now(ZoneInfo("America/Los_Angeles")).isoformat(),
           "passed": passed, "total": len(RESULTS), "results": RESULTS}
    with open(os.path.join(HERE, "simulation-results.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("== %d/%d checks passed ==" % (passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    sys.exit(main())
