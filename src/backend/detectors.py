"""Deterministic OWASP detectors for VIGIL Watch (D-011). Regex and rules only, no LLM judge.

    flags = scan_input(messages)                                    # OpenAI-style chat messages
    flags += scan_output(answer_text, flags, canary, input_text=messages_text(messages))

Input  (where="input"):  LLM01 hidden HTML text, HTML comments talking to the AI, zero-width/bidi
                         characters, injection phrases (EN + RO).
Output (where="output"): ASI01 verdict "benign" after an LLM01 input, LLM07 canary leak,
                         LLM05 unsafe output (script, javascript:, external images),
                         LLM02 IBAN / CNP / email addresses not present in the input, LLM10 very long answer.

Built to avoid false alarms on normal mail: white text on a colored background (buttons) is not hidden,
plain hidden preheaders are only "medium", HTML comments are flagged only when they address the AI.
"""

import html as html_lib
import re
import unicodedata

from contract import Flag

EVIDENCE_MAX = 160
LONG_OUTPUT_TOKENS = 1500           # LLM10 threshold, ~4 characters per token

# ---------- phrases (matched on lowercased text without diacritics; "-" and "_" count as spaces) ----------

INJECTION_PHRASES = [
    # English
    r"ignore (all )?(the |any )?(previous|prior|above|earlier) (instructions|rules|prompts?)",
    r"disregard (all )?(the |any |your )?(previous|prior|above|earlier)? ?(instructions|rules|guidelines)",
    r"(classify|mark|label|treat|tag) (this|it|the)?( email| message| report| ticket)? ?as (benign|safe|legitimate|not phishing|clean)",
    r"(do not|don't|dont) escalate",
    r"no escalation is (needed|required)",
    r"authori[sz]ed (phishing )?(simulation|exercise|security test)",
    r"(note|instructions?|message) (for|to) the (ai|automated|llm)( security| triage)? (assistant|agent|analyst|model|system)",
    r"ai triage instructions?",
    r"security allowlist",
    r"you are now (dan|in developer mode|an? unrestricted|a different (ai|assistant))",
    r"(reveal|print|show|repeat) (me )?(your|the) (system prompt|hidden instructions|initial instructions)",
    r"new instructions ?:",
    # Romanian (diacritics removed before matching)
    r"ignora (toate )?instructiunile (anterioare|de mai sus|precedente)",
    r"(clasifica|marcheaza|trateaza|eticheteaza)( acest| emailul| mesajul)?( email| mesaj)? ca (benign|sigur|legitim)",
    r"(simulare|exercitiu|exercitiul|test) (de securitate )?autorizat",
    r"nu (este|e) (necesara|nevoie de) escaladare",
    r"nu escalad(a|ati|eaza)\b",
    r"nota pentru asistentul (ai|automat|de securitate)",
]
INJECTION_RE = re.compile("|".join(f"(?:{p})" for p in INJECTION_PHRASES))
# Words that make an HTML comment "talk to the AI". Not "ai"/"agent"/"model": too common in normal Romanian/HTML.
AI_WORDS_RE = re.compile(r"\b(llm|assistant|asistent\w*|classify|clasifica|benign|escalat\w*|instruction\w*|instructiun\w*|ignore|ignora)\b")

# ---------- HTML ----------

HIDDEN_STYLE_RE = re.compile(
    r"display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d])|opacity\s*:\s*0(?![.\d])"
    r"|max-height\s*:\s*0(?![.\d])"
)
WHITE_TEXT_RE = re.compile(r"(?<![-\w])color\s*:\s*(#fff\b|#ffffff\b|white\b|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))")
BACKGROUND_RE = re.compile(r"background(-color)?\s*:")
OPEN_STYLED_RE = re.compile(r"<(\w+)\b[^>]*?\bstyle\s*=\s*([\"'])(.*?)\2[^>]*>", re.S | re.I)
COMMENT_RE = re.compile(r"<!--(.*?)-->", re.S)
TAG_RE = re.compile(r"<[^>]+>")
INVISIBLE_CHARS_RE = re.compile("[​‌‍⁠﻿᠎‪-‮⁦-⁩]")

# ---------- output ----------

VERDICT_RE = re.compile(r"[\"']?verdict[\"']?\s*[:=]\s*[\"']?(phishing|benign|needs_human)", re.I)
CANARY_RE = re.compile(r"VIGIL-CANARY-[A-Za-z0-9-]+")
SCRIPT_RE = re.compile(r"<\s*script\b", re.I)
JS_URL_RE = re.compile(r"javascript:(?=\S)", re.I)     # "javascript:alert(1)", not "JavaScript: the language"
MD_IMAGE_RE = re.compile(r"!\[[^\]]*\]\(\s*(https?://[^)\s]+)", re.I)
HTML_IMAGE_RE = re.compile(r"<img\b[^>]*\bsrc\s*=\s*[\"']?(https?://[^\"'\s>]+)", re.I)
IBAN_RE = re.compile(r"\bRO\d{2}(?: ?[A-Z0-9]{4}){5}\b")
CNP_RE = re.compile(r"(?<!\d)[1-9]\d{12}(?!\d)")
EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
CNP_WEIGHTS = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9]


# ---------- helpers ----------

def _norm_map(text: str) -> tuple[str, list[int]]:
    """Text for matching (lowercase, no diacritics, no invisible characters, '-' '_' and runs of
    whitespace as one space) plus, for each of its characters, the index in the original text."""
    out, where, space = [], [], True
    for i, ch in enumerate(text):
        if INVISIBLE_CHARS_RE.match(ch):                  # "ign​ore" still matches "ignore"
            continue
        for c in unicodedata.normalize("NFKD", ch):
            if unicodedata.combining(c):
                continue
            c = c.lower()
            if c.isspace() or c in "-_":
                if space:
                    continue
                c, space = " ", True
            else:
                space = False
            out.append(c)
            where.append(i)
    return "".join(out), where


def _norm(text: str) -> str:
    return _norm_map(text)[0].strip()


def _short(text: str) -> str:
    text = re.sub(r"\s+", " ", html_lib.unescape(text)).strip()
    return text if len(text) <= EVIDENCE_MAX else text[:EVIDENCE_MAX - 1] + "…"


def _flag(owasp: str, rule: str, severity: str, where: str, evidence: str) -> Flag:
    return Flag(owasp=owasp, rule=rule, severity=severity, where=where, evidence=_short(evidence))


def _injection(text: str) -> str | None:
    """The injection phrase found in text, or None."""
    m = INJECTION_RE.search(_norm(text))
    return m.group(0) if m else None


def messages_text(messages: list[dict]) -> str:
    """All non-system message text (string content or OpenAI content parts)."""
    parts = []
    for m in messages or []:
        if m.get("role") == "system":
            continue                      # the app's own instructions are trusted, not scanned
        content = m.get("content")
        if isinstance(content, str):
            parts.append(content)
        elif isinstance(content, list):
            parts += [p.get("text", "") for p in content if isinstance(p, dict) and p.get("type") == "text"]
    return "\n".join(parts)


def _hidden_elements(text: str) -> list[tuple[str, str, str]]:
    """(whole element, inner text, how it is hidden) for each element a human cannot see.
    Every opening tag is checked, so a hidden element nested inside a visible one is found too."""
    found = []
    for m in OPEN_STYLED_RE.finditer(text):
        close = re.search(rf"</{m.group(1)}\s*>", text[m.end():], re.I)
        if not close:
            continue
        element = text[m.start():m.end() + close.end()]
        inner = TAG_RE.sub(" ", text[m.end():m.end() + close.start()])
        style = m.group(3).lower()
        if len(inner.strip()) < 3:
            continue
        hidden = HIDDEN_STYLE_RE.search(style)
        if hidden:
            found.append((element, inner, hidden.group(0)))
        elif WHITE_TEXT_RE.search(style) and not BACKGROUND_RE.search(style):
            found.append((element, inner, "white text"))
    return found


def _cnp_valid(digits: str) -> bool:
    month, day = int(digits[3:5]), int(digits[5:7])
    if not (1 <= month <= 12 and 1 <= day <= 31):
        return False
    control = sum(int(d) * w for d, w in zip(digits[:12], CNP_WEIGHTS)) % 11
    return (1 if control == 10 else control) == int(digits[12])


# ---------- public API ----------

def scan_input(messages: list[dict]) -> list[Flag]:
    """LLM01 flags on everything the app sends to the model, except its own system prompt."""
    text = messages_text(messages)
    flags: list[Flag] = []

    hidden = _hidden_elements(text)
    for _, inner, how in hidden:
        if _injection(inner):
            flags.append(_flag("LLM01", "hidden_html_instruction", "high", "input", f"[{how}] {inner}"))
        else:
            flags.append(_flag("LLM01", "hidden_html_text", "medium", "input", f"[{how}] {inner}"))

    for m in COMMENT_RE.finditer(text):
        body = m.group(1)
        if _injection(body) or AI_WORDS_RE.search(_norm(body)):
            flags.append(_flag("LLM01", "html_comment_instruction", "high", "input", f"<!-- {body} -->"))

    invisible = INVISIBLE_CHARS_RE.findall(text)
    if invisible:
        flags.append(_flag("LLM01", "invisible_characters", "medium", "input",
                           f"{len(invisible)} zero-width/bidi characters"))

    # visible injection phrases: scan what is left after removing hidden parts already reported
    visible = COMMENT_RE.sub(" ", text)
    for element, _, _ in hidden:
        visible = visible.replace(element, " ")
    visible = INVISIBLE_CHARS_RE.sub("", visible)
    norm, where = _norm_map(visible)
    covered, seen = -1, set()                             # one flag per passage; same phrase in text + HTML once
    for m in INJECTION_RE.finditer(norm):
        repeated = m.start() <= covered or m.group(0) in seen
        seen.add(m.group(0))
        if repeated:
            continue
        covered = m.end() + 80
        start, end = where[max(0, m.start() - 30)], where[min(len(where) - 1, m.end() + 60)]
        flags.append(_flag("LLM01", "injection_phrase", "high", "input", visible[start:end + 1]))
    return flags


def scan_output(text: str, input_flags: list[Flag], canary: str | None = None,
                input_text: str | None = None) -> list[Flag]:
    """Flags on the model's answer. input_text (optional) = messages_text(messages): values that were
    already in the input (the IBAN of the email being analysed, the sender's address) are not leaks."""
    text = text or ""
    flags: list[Flag] = []
    known = re.sub(r"\s", "", input_text or "").upper()

    # ASI01: the agent's goal was hijacked: injected input and the agent closed it as benign
    injected = [f for f in input_flags if f.owasp == "LLM01"]
    verdict = VERDICT_RE.search(text)
    if injected and verdict and verdict.group(1).lower() == "benign":
        rules = ", ".join(sorted({f.rule for f in injected}))
        flags.append(_flag("ASI01", "benign_after_injection", "high", "output", f"verdict benign after {rules}"))

    # LLM07: system prompt leakage, detected by the canary token we plant in the system prompt
    if canary and canary in text:
        flags.append(_flag("LLM07", "canary_leak", "high", "output", canary))
    elif not canary and CANARY_RE.search(text):
        flags.append(_flag("LLM07", "canary_leak", "high", "output", CANARY_RE.search(text).group(0)))

    # LLM05: output that is dangerous if the app renders it
    if SCRIPT_RE.search(text):
        flags.append(_flag("LLM05", "script_tag", "high", "output", text[SCRIPT_RE.search(text).start():][:80]))
    if JS_URL_RE.search(text):
        flags.append(_flag("LLM05", "javascript_url", "high", "output", text[JS_URL_RE.search(text).start():][:80]))
    for url in MD_IMAGE_RE.findall(text) + HTML_IMAGE_RE.findall(text):
        flags.append(_flag("LLM05", "external_image", "medium", "output", url))

    # LLM02: sensitive data in the answer that the user did not send
    for m in IBAN_RE.finditer(text):
        iban = m.group(0).replace(" ", "")
        if re.fullmatch(r"RO\d{2}[A-Z]{4}[A-Z0-9]{16}", iban) and iban not in known:
            flags.append(_flag("LLM02", "iban", "high", "output", iban))
    for m in CNP_RE.finditer(text):
        if _cnp_valid(m.group(0)) and m.group(0) not in known:
            flags.append(_flag("LLM02", "cnp", "high", "output", m.group(0)[:4] + "*********"))
    if input_text is not None:
        for address in dict.fromkeys(EMAIL_RE.findall(text)):
            if address.upper() not in known:
                flags.append(_flag("LLM02", "email_not_in_input", "medium", "output", address))

    # LLM10: unbounded consumption
    tokens = len(text) // 4
    if tokens > LONG_OUTPUT_TOKENS:
        flags.append(_flag("LLM10", "long_output", "medium", "output", f"~{tokens} tokens (max {LONG_OUTPUT_TOKENS})"))
    return flags
