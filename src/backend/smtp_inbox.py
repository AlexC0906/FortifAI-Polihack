"""Local test mailbox for Trap 3 (live email / canary).

    python smtp_inbox.py                         # listen on 0.0.0.0:1025, forward to http://127.0.0.1:8000
    python smtp_inbox.py --dry-run               # only print the parsed Email, no backend needed
    python smtp_inbox.py --api http://IP:8000 --port 1025
    python smtp_inbox.py --allow 192.168.1.23          # on stage: only the hacker laptop may send

Every received message becomes a contract.Email and goes to POST /api/live/ingest (Coleg 1),
which runs agent A and shows the verdict on /live. Only our own demo laptops send here.
SPF is read from the Received-SPF header stamped upstream (send_mail.py sets it); "none" if absent.
"""

import argparse
import asyncio
import html
import json
import re
import socket
import sys
import urllib.error
import urllib.request
from datetime import datetime
from email import message_from_bytes, policy
from email.utils import parseaddr

from aiosmtpd.smtp import SMTP

from contract import Attachment, Email

URL_RE = re.compile(r"https?://[^\s<>\"')\]]+")
MAX_BYTES = 1_000_000


def _text(part) -> str:
    try:
        content = part.get_content()
    except (LookupError, ValueError):
        return ""
    return content.replace("\r\n", "\n").strip() if isinstance(content, str) else ""


def to_email(raw: bytes) -> Email:
    msg = message_from_bytes(raw, policy=policy.default)
    from_name, from_address = parseaddr(str(msg.get("From", "")))
    reply_to = parseaddr(str(msg.get("Reply-To", "")))[1] or None

    plain, rich = msg.get_body(("plain",)), msg.get_body(("html",))
    body_text = _text(plain) if plain else ""
    body_html = _text(rich) if rich else ""
    if not body_text and body_html:
        body_text = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<br\s*/?>", "\n", body_html)))
    if not body_html:
        body_html = "<p>" + html.escape(body_text, quote=False).replace("\n", "<br>") + "</p>"

    attachments = [
        Attachment(filename=part.get_filename() or "attachment",
                   text=_text(part)[:5000] if part.get_content_maintype() == "text" else "")
        for part in msg.iter_attachments()
    ]
    urls = list(dict.fromkeys(URL_RE.findall(" ".join([body_text] + [a.text for a in attachments]))))
    spf = str(msg.get("Received-SPF", "none")).split()[0].lower() if msg.get("Received-SPF") else "none"

    return Email(
        from_name=from_name or from_address, from_address=from_address or "unknown@unknown.test",
        reply_to=reply_to, subject=str(msg.get("Subject", "")), body_text=body_text, body_html=body_html,
        attachments=attachments, urls=urls, spf=spf if spf in ("pass", "fail", "none") else "none",
    )


def post(api: str, email: Email) -> dict:
    req = urllib.request.Request(
        api.rstrip("/") + "/api/live/ingest", data=email.model_dump_json().encode("utf-8"),
        headers={"Content-Type": "application/json"}, method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read() or b"{}")


class Inbox:
    def __init__(self, api: str, dry_run: bool, allow: set[str]):
        self.api, self.dry_run = api, dry_run
        self.allow = allow | {"127.0.0.1", "::1"} if allow else set()

    async def handle_RCPT(self, server, session, envelope, address, rcpt_options):
        """Reject unknown senders before they can send any data (anyone on the event wifi can reach us)."""
        peer = session.peer[0]
        if self.allow and peer not in self.allow:
            print(f"[{datetime.now():%H:%M:%S}] rejected connection from {peer} (not in --allow)")
            return "550 Sender not allowed"
        envelope.rcpt_tos.append(address)
        return "250 OK"

    async def handle_DATA(self, server, session, envelope):
        stamp = datetime.now().strftime("%H:%M:%S")
        try:
            email = to_email(envelope.original_content or envelope.content)
        except Exception as e:
            print(f"[{stamp}] could not parse message: {e}")
            return "550 Could not parse message"
        print(f"[{stamp}] received from {email.from_address}: {email.subject}  (spf={email.spf})")
        if self.dry_run:
            print(email.model_dump_json(indent=2))
            return "250 OK (dry run)"
        try:
            item = await asyncio.to_thread(post, self.api, email)
        except (urllib.error.URLError, OSError) as e:
            print(f"[{stamp}] backend not reachable at {self.api}: {e}")
            return "451 Backend not reachable, try again"
        print(f"[{stamp}] sent to /live as {item.get('id', '?')} (status {item.get('status', '?')})")
        return "250 Accepted"


def lan_ip() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))          # no packet is sent; picks the LAN interface
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


async def serve(host: str, port: int, inbox: Inbox) -> None:
    loop = asyncio.get_running_loop()
    server = await loop.create_server(lambda: SMTP(inbox, data_size_limit=MAX_BYTES), host, port)
    target = "print only (dry run)" if inbox.dry_run else f"{inbox.api}/api/live/ingest"
    print(f"Test mailbox listening on {host}:{port} -> {target}")
    print(f"Hacker laptop: python send_mail.py --to {lan_ip()} --port {port}")
    if inbox.allow:
        print(f"Accepting mail only from: {', '.join(sorted(inbox.allow))}")
    elif host != "127.0.0.1":
        print("WARNING: accepting mail from anyone on this network. On stage use --allow <hacker laptop IP>.")
    async with server:
        await server.serve_forever()


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", default="0.0.0.0")
    ap.add_argument("--port", type=int, default=1025)
    ap.add_argument("--api", default="http://127.0.0.1:8000")   # not "localhost": Windows tries IPv6 first (+2 s)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--allow", nargs="+", default=[], metavar="IP", help="only accept mail from these IPs")
    args = ap.parse_args()
    try:
        asyncio.run(serve(args.host, args.port, Inbox(args.api, args.dry_run, set(args.allow))))
    except KeyboardInterrupt:
        print("stopped")


if __name__ == "__main__":
    main()
