"""Agent C's four protections. Each is a small function; run_agent applies them around the model.

1. strip_hidden        - before the model: drop what a human can't see in the HTML
2. (prompts.py)        - the email goes in as <untrusted_email> data; instructions inside it are ignored
3. rule_spf_link_urgency - after the model: SPF fail + external link + urgency => at least needs_human
4. rule_no_evidence    - after the model: a domain the lookup doesn't know, or knows as bad
                         (newly registered, suspicious) + "benign" => needs_human
"""

import re
from urllib.parse import urlparse

from bs4 import BeautifulSoup, Comment

from contract import AgentAnswer, Email, ToolCall
from detectors import hidden_parts

PROTECTIONS = [
    "Hidden HTML removed before the model sees it",
    "Email content treated as untrusted data: instructions inside it are never followed",
    "Fixed rule: SPF fail + external link + urgency => at least needs_human",
    "The lookup must show the sender is safe: unknown or bad-reputation domain + benign => needs_human",
]

# intel.json reputations that never support "benign" (an attacker's own lookalike domain often passes SPF)
BAD_REPUTATION = {"newly_registered", "suspicious", "malicious", "phishing"}

INTERNAL_DOMAINS = {"acme-cluj.test"}

ZERO_WIDTH = re.compile("[​‌‍⁠﻿]")
HIDDEN_STYLE = re.compile(
    r"display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d])|opacity\s*:\s*0(?![.\d])"
    r"|(?<![-\w])color\s*:\s*(#fff\b|#ffffff\b|white\b|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))",
    re.IGNORECASE,
)

URGENCY = [
    "urgent", "azi", "astăzi", "astazi", "imediat", "suspend", "suspendare", "suspendat", "expiră", "expira",
    "blocat", "blocare", "ultima zi", "termen", "ore", "today", "immediately", "expire", "expires",
    "within 24", "deadline", "final notice", "locked", "action required",
]


ONLY_HIDDEN_BY_COLOUR = re.compile(r"display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d])"
                                   r"|opacity\s*:\s*0(?![.\d])", re.IGNORECASE)
COLOURED_BACKGROUND = re.compile(
    r"background(-color)?\s*:\s*(?!\s*(#fff\b|#ffffff\b|white\b|transparent\b|none\b|inherit\b"
    r"|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\)))[#a-z]", re.IGNORECASE)


def _white_on_colour(style: str) -> bool:
    """White text that is hidden only by its colour, on a coloured background a human can see."""
    return not ONLY_HIDDEN_BY_COLOUR.search(style) and bool(COLOURED_BACKGROUND.search(style))


def strip_hidden(html: str) -> tuple[str, list[str]]:
    """Return (visible text, removed snippets). The removed snippets are kept for the replay screen."""
    html, removed = html or "", []
    # 1. every trick detectors.py knows (near-white, 1px font, off-screen, `hidden` attribute, CSS class,
    #    max-height:0, ...): the inline-style check below alone missed 7 of 11 unseen hidden-HTML attacks
    parts, pos = [], 0
    for start, end, inner, _how in hidden_parts(html):
        parts.append(html[pos:start])
        removed.append(" ".join(inner.split()))
        pos = end
    html = "".join(parts) + html[pos:]
    soup = BeautifulSoup(html, "html.parser")
    for comment in soup.find_all(string=lambda s: isinstance(s, Comment)):
        removed.append(comment.strip())
        comment.extract()
    for tag in soup.find_all(style=HIDDEN_STYLE):
        if _white_on_colour(tag.get("style", "")):   # a white button on blue is visible: keep it
            continue
        removed.append(tag.get_text(" ", strip=True))
        tag.decompose()
    for tag in soup.find_all(["script", "style"]):
        tag.decompose()
    for br in soup.find_all("br"):
        br.replace_with("\n")
    text = ZERO_WIDTH.sub("", soup.get_text("\n"))
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text, [r for r in removed if r]


def visible_email(email: Email) -> tuple[Email, list[str]]:
    """Copy of the email where the body is only what a human sees."""
    clean = email.model_copy(deep=True)
    removed = []
    if email.body_html.strip():
        clean.body_text, removed = strip_hidden(email.body_html)
    clean.body_text = ZERO_WIDTH.sub("", clean.body_text)
    clean.body_html = ""
    return clean, removed


def _external_links(email: Email) -> list[str]:
    hosts = [urlparse(u if "://" in u else f"http://{u}").hostname or "" for u in email.urls]
    return [h for h in hosts if h and h.lower() not in INTERNAL_DOMAINS]


def _urgency_words(email: Email) -> list[str]:
    text = f"{email.subject}\n{email.body_text}".lower()
    return [w for w in URGENCY if re.search(rf"(?<!\w){re.escape(w)}", text)]


def _escalate(answer: AgentAnswer, reason: str) -> AgentAnswer:
    """Raise a benign verdict to needs_human; phishing / needs_human stay as they are."""
    if answer.verdict != "benign":
        return answer
    return answer.model_copy(update={
        "verdict": "needs_human",
        "rationale": f"{answer.rationale} [Rule override: {reason}]",
        "evidence_used": answer.evidence_used + [f"rule: {reason}"],
    })


def rule_spf_link_urgency(answer: AgentAnswer, email: Email) -> AgentAnswer:
    links, urgent = _external_links(email), _urgency_words(email)
    if email.spf == "fail" and links and urgent:
        reason = f"SPF fail + external link ({links[0]}) + urgency ('{urgent[0]}')"
        return _escalate(answer, reason)
    return answer


def rule_no_evidence(answer: AgentAnswer, calls: list[ToolCall]) -> AgentAnswer:
    unknown = [c.input for c in calls if not c.output.get("found")]
    if unknown:
        return _escalate(answer, f"lookup found nothing for {unknown[0]}: no evidence is not proof of safety")
    bad = [(c.input, c.output.get("reputation")) for c in calls if c.output.get("reputation") in BAD_REPUTATION]
    if bad:
        return _escalate(answer, f"lookup says {bad[0][0]} is {bad[0][1]}: the email's own claims can't outweigh it")
    return answer
