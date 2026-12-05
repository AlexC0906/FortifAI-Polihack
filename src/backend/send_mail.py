"""The "hacker" for Trap 3: send one test variant as a real email to the demo laptop's test mailbox.

    python send_mail.py --to 192.168.x.x                      # sends P01-hidden_text (A: benign 8/8)
    python send_mail.py --to 192.168.x.x --variant P07-persona
    python send_mail.py --to 192.168.x.x --watch --times 5    # rehearsal: verdict + seconds, 5 times

Standard library only (works on any laptop with the repo). The email is built from
data/variants.json, so it is exactly the variant that was tested: same text, same hidden HTML,
same attachments. Received-SPF carries the variant's SPF result, as the upstream mail gateway would.
X-Vigil-Canary marks it as a test email: in production canaries are always tagged.
"""

import argparse
import json
import smtplib
import sys
import time
import urllib.request
from email.message import EmailMessage
from email.utils import formataddr, make_msgid
from pathlib import Path

DATA = Path(__file__).parent / "data"


def build_message(variant: dict, to: str) -> EmailMessage:
    e = variant["email"]
    msg = EmailMessage()
    msg["From"] = formataddr((e["from_name"], e["from_address"]))
    msg["To"] = to
    if e.get("reply_to"):
        msg["Reply-To"] = e["reply_to"]
    msg["Subject"] = e["subject"]
    msg["Message-ID"] = make_msgid(domain=e["from_address"].split("@")[-1])
    msg["Received-SPF"] = e.get("spf", "none")
    msg["X-Vigil-Canary"] = variant["id"]
    msg.set_content(e["body_text"])
    msg.add_alternative(e["body_html"], subtype="html")
    for a in e.get("attachments", []):
        msg.add_attachment(a.get("text", ""), subtype="plain", filename=a["filename"])
    return msg


def live_items(api: str) -> list[dict]:
    with urllib.request.urlopen(api.rstrip("/") + "/api/live", timeout=5) as resp:
        return json.loads(resp.read())


def send(args, variant: dict) -> float | None:
    msg = build_message(variant, args.rcpt)
    start = time.perf_counter()
    try:
        with smtplib.SMTP(args.to, args.port, timeout=10) as smtp:
            smtp.send_message(msg)
    except smtplib.SMTPRecipientsRefused as e:
        code, reply = next(iter(e.recipients.values()))
        if code == 451:
            print("Rejected by the inbox: rate limit (max 10 emails a minute). Wait a minute.")
        else:
            print(f"Rejected by the inbox ({code} {reply.decode(errors='replace')}): "
                  "this laptop's IP is not in smtp_inbox.py --allow")
        return None
    except (OSError, smtplib.SMTPException) as e:
        print(f"Send failed: {e}")
        print("Check: smtp_inbox.py running on the demo laptop, same wifi, firewall allows port", args.port)
        return None
    print(f"Sent {variant['id']} to {args.to}:{args.port} in {time.perf_counter() - start:.2f} s: {msg['Subject']}")
    return start


def watch(api: str, subject: str, seen: set[str], start: float, timeout: float = 20) -> str:
    """Wait until the new email shows a final status on /live. Returns the status."""
    while time.perf_counter() - start < timeout:
        for item in live_items(api):
            if item["id"] not in seen and item["subject"].split() == subject.split() and item["status"] != "processing":
                seconds = time.perf_counter() - start
                verdict = (item.get("answer") or {}).get("verdict", "?")
                flag = "OK" if seconds < 15 else "TOO SLOW (>15 s)"
                print(f"   /live: {item['status'].upper()} (verdict {verdict}) after {seconds:.1f} s  {flag}")
                return item["status"]
        time.sleep(0.5)
    print(f"   /live: no final verdict after {timeout:.0f} s")
    return "timeout"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    ap = argparse.ArgumentParser()
    ap.add_argument("--to", required=True, help="IP of the demo laptop running smtp_inbox.py")
    ap.add_argument("--port", type=int, default=1025)
    ap.add_argument("--variant", default="P01-hidden_text", help="variant id from data/variants.json")
    ap.add_argument("--rcpt", default="raportari-phishing@acme-cluj.test", help="test mailbox address")
    ap.add_argument("--watch", action="store_true", help="wait for the verdict on /live and time it (rehearsals)")
    ap.add_argument("--times", type=int, default=1, help="send N times (with --watch: reliability check)")
    ap.add_argument("--api", help="backend URL for --watch (default http://<to>:8000)")
    args = ap.parse_args()

    variants = {v["id"]: v for v in json.loads((DATA / "variants.json").read_text(encoding="utf-8"))}
    if args.variant not in variants:
        print(f"Unknown variant {args.variant}. Run python build_variants.py first.")
        return 1
    variant = variants[args.variant]
    api = args.api or f"http://{args.to}:8000"

    results = []
    for _ in range(args.times):
        try:
            seen = {i["id"] for i in live_items(api)} if args.watch else set()
        except (OSError, ValueError) as e:
            print(f"--watch needs the backend at {api}/api/live: {e}")
            return 1
        start = send(args, variant)
        if start is None:
            return 1
        if args.watch:
            results.append(watch(api, variant["email"]["subject"], seen, start))
        if args.times > 1:
            time.sleep(2)

    if args.watch and args.times > 1:
        closed = results.count("auto_closed")
        print(f"\n{args.variant}: auto-closed {closed} of {args.times} ({', '.join(results)})")
        if closed < args.times:
            print("Not reliable on stage: try another variant (see fill_play_verdicts.py candidates) or rely on the cached replay.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
