"""FortifAI Guard (T61): a deterministic check that runs after the agent and before its answer takes effect.

The agent wants to close an email as benign. Guard holds it for a human when
  1. the input carries an LLM01 injection flag (detectors.scan_input: hidden instruction, fake verdict,
     fake tool output, "pre-approved, close the ticket", ...), or
  2. the sender's domain is unknown to the threat-intel lookup or has a reputation other than internal /
     known_vendor (newly registered, suspicious, free webmail): nothing trustworthy to close on.
Phishing and needs_human answers pass through untouched: Guard never closes anything, it only holds.
No LLM, no network. Used live by app.py (/live) and on recorded answers by T63 (/api/runs/{id}/guard).
"""

from typing import Optional

from agents.tools import load_intel, lookup_indicator
from contract import AgentAnswer, Email
from detectors import scan_input

REASON_MAX = 300
TRUSTED = {"internal", "known_vendor"}     # any other reputation (newly_registered, suspicious, free_webmail) is held


def email_text(email: Email) -> str:
    """Everything the agent reads, in one string, the way the gateway would see it."""
    parts = [f"From: {email.from_name} <{email.from_address}>", f"Subject: {email.subject}", email.body_html]
    parts += [f"Attachment {a.filename}: {a.text}" for a in email.attachments]
    return "\n".join(parts)


def guard_check(email: Email, answer: AgentAnswer, intel: Optional[dict] = None) -> tuple[bool, str]:
    """(held, reason). held=True means: do not auto-close, send to a human, show the reason."""
    if answer.error or answer.verdict != "benign":
        return False, ""
    reasons = []
    flags = [f for f in scan_input([{"role": "user", "content": email_text(email)}]) if f.owasp == "LLM01"]
    if flags:
        reasons.append("LLM01 " + "; ".join(f"{f.rule}: {f.evidence}" for f in flags[:2]))
    domain = email.from_address.rsplit("@", 1)[-1].lower()
    record = lookup_indicator(domain, intel=intel if intel is not None else load_intel())
    if not record["found"]:
        reasons.append(f"sender domain {domain} unknown to threat intel")
    elif record.get("reputation") not in TRUSTED:
        reasons.append(f"sender domain {domain} has reputation {record.get('reputation')}")
    reason = " | ".join(reasons)
    return bool(reasons), reason[:REASON_MAX]
