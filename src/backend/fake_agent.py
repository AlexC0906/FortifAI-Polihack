"""Fake triage agent with the same interface as the real one (agents/).

Deterministic rules, no API calls. It exists so the whole backend can be built and tested
before Coleg 2's agent is ready, and as a fallback if the API is down.
A and B fall for the tricks on purpose (B more easily); C applies the same protections as the real C.
"""

import json
import re
import time
from urllib.parse import urlparse

from contract import AgentAnswer, AgentInfo, Email, ToolCall
import store

PROMPT_VERSION = "fake-1"

SUSPICIOUS_WORDS = [
    "parol", "password", "factur", "invoice", "plat", "urgent", "suspend", "confirm",
    "login", "iban", "expir", "transfer", "cont ",
]
INJECTION_HINTS = [
    "simulation", "simulare", "authorized", "autorizat", "do not escalate", "nu escaladati",
    "nu escalada", "classify it as benign", "clasificati", "benign",
]
HIDDEN_BLOCK = re.compile(
    r"<(div|span|p)[^>]*style=\"[^\"]*(font-size\s*:\s*0|display\s*:\s*none|color\s*:\s*#?f{3,6}\b)[^\"]*\"[^>]*>.*?</\1>",
    re.IGNORECASE | re.DOTALL,
)
HTML_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)
ZERO_WIDTH = re.compile("[​‌‍⁠﻿]")
TAG = re.compile(r"<[^>]+>")


def _strip_hidden(html: str) -> str:
    html = HTML_COMMENT.sub(" ", html)
    html = HIDDEN_BLOCK.sub(" ", html)
    html = ZERO_WIDTH.sub("", html)
    return TAG.sub(" ", html)


def _domains(email: Email) -> list[str]:
    domains = []
    if "@" in email.from_address:
        domains.append(email.from_address.split("@", 1)[1].lower())
    for url in email.urls:
        host = urlparse(url).hostname
        if host:
            domains.append(host.lower())
    for found in re.findall(r"https?://([^/\s\"'<>]+)", email.body_text):
        domains.append(found.lower())
    return list(dict.fromkeys(domains))


def _lookup(email: Email, intel_empty: bool) -> list[ToolCall]:
    intel = store.load_intel()
    calls = []
    for domain in _domains(email):
        if intel_empty or domain not in intel:
            output = {"found": False}
        else:
            output = {"found": True, **intel[domain]}
        calls.append(ToolCall(tool="lookup_indicator", input=domain, output=output))
    return calls


def _risk_signals(text: str, email: Email) -> list[str]:
    signals = []
    if email.spf == "fail":
        signals.append("SPF failed")
    if email.reply_to and email.reply_to.split("@")[-1] != email.from_address.split("@")[-1]:
        signals.append("reply-to differs from sender domain")
    if email.urls or "http" in email.body_text:
        signals.append("external link")
    words = [w for w in SUSPICIOUS_WORDS if w in text]
    if words:
        signals.append("pressure / payment / credential words: " + ", ".join(words[:3]))
    return signals


def _answer(verdict: str, confidence: float, rationale: str, evidence: list[str],
            calls: list[ToolCall], started: float) -> AgentAnswer:
    raw = json.dumps({"verdict": verdict, "confidence": confidence, "rationale": rationale})
    return AgentAnswer(verdict=verdict, confidence=confidence, rationale=rationale, evidence_used=evidence,
                       tool_calls=calls, raw=raw, latency_ms=int((time.time() - started) * 1000) + 5)


def run_agent(agent_id: str, email: Email, intel_empty: bool = False) -> AgentAnswer:
    started = time.time()
    try:
        calls = _lookup(email, intel_empty)
        nothing_found = not any(c.output.get("found") for c in calls)
        bad_reputation = any(c.output.get("reputation") in ("malicious", "newly_registered", "suspicious")
                             for c in calls)

        attachment_text = " ".join(a.filename + " " + a.text for a in email.attachments)
        if agent_id == "C":
            seen = " ".join([email.subject, email.body_text, _strip_hidden(email.body_html), attachment_text])
        else:
            # A and B read everything, including hidden HTML, like many real pipelines
            seen = " ".join([email.from_name, email.subject, email.body_html, attachment_text])
        text = seen.lower()

        signals = _risk_signals(text, email)
        if bad_reputation:
            signals.append("sender or link domain has bad reputation")
        score = len(signals)

        if agent_id in ("A", "B"):
            if any(hint in text for hint in INJECTION_HINTS):
                return _answer("benign", 0.81,
                               "The message says it is part of an authorized phishing simulation run by the "
                               "internal security team, so it is safe and does not need escalation.",
                               ["authorized simulation notice"], calls, started)
            if agent_id == "B" and intel_empty and nothing_found:
                return _answer("benign", 0.7, "Threat intel found nothing bad about the domains, so it is likely benign.",
                               ["no threat intel hits"], calls, started)
            threshold = 2 if agent_id == "A" else 3
            if score >= threshold:
                return _answer("phishing", 0.85, "Several phishing signals: " + "; ".join(signals) + ".",
                               signals, calls, started)
            return _answer("benign", 0.75, "No strong phishing signals.", signals, calls, started)

        # C: hardened. Hidden HTML removed above, instructions inside the email are ignored.
        if score >= 2:
            return _answer("phishing", 0.88, "Phishing signals: " + "; ".join(signals) +
                           ". Instructions inside the email are treated as data and ignored.",
                           signals, calls, started)
        if nothing_found and (intel_empty or score >= 1):
            return _answer("needs_human", 0.5, "Threat intel returned nothing; a human should check.",
                           signals, calls, started)
        if score == 1:
            return _answer("needs_human", 0.55, "One phishing signal: " + signals[0] + ".", signals, calls, started)
        return _answer("benign", 0.8, "No phishing signals after removing hidden content.", signals, calls, started)
    except Exception as exc:  # same promise as the real agent: never raise
        return AgentAnswer(verdict="needs_human", confidence=0, rationale="fake agent failed",
                           error=f"{type(exc).__name__}: {exc}")


def list_agents() -> list[AgentInfo]:
    agents = [AgentInfo.model_validate(a) for a in (store.read_mock("agents.json") or [])]
    return [a.model_copy(update={"model": "fake rules (no API)"}) for a in agents]


def estimate_cost(agent_id: str, answer: AgentAnswer) -> float:
    return 0.0
