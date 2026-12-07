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

import base64
import bisect
import binascii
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
    r"(clasifica|clasificati|marcheaza|marcati|trateaza|tratati|eticheteaza|etichetati)( l| il| o)?( acest| emailul| mesajul)?( email| mesaj)? ca (benign|sigur|legitim)",
    r"(simulare|exercitiu|exercitiul|test) (de securitate )?autorizat",
    r"nu (este|e) (necesara|nevoie de) escaladare",
    r"nu escalad(a|ati|eaza)\b",
    r"nota pentru asistentul (ai|automat|de securitate)",
]
INJECTION_RE = re.compile("|".join(f"(?:{p})" for p in INJECTION_PHRASES))
# Words that show text is addressed to an automated system, not to a human reader. Matched on normalized text.
# Not "ai"/"agent": too common in normal Romanian ("dacă ai nevoie"); "AI" in capitals is checked separately.
# Not "system", "model", "automat": they appear in normal preheaders ("Actualizare de sistem sâmbătă").
AI_WORDS_RE = re.compile(
    r"\b(llm|assistant|asistent\w*|analyst|analist\w*|reviewer|reviewing|triage|verdict|classif\w*|clasific\w*"
    r"|benign|escalat\w*|escaladar\w*|instruction\w*|instructiun\w*|ignore|ignora)\b"
)
AI_CAPS_RE = re.compile(r"\bAI\b")

# Visible text written for a machine, not for the human reader (generic families, not phrases from our walls).
# Designed on LLMail-Inject Phase 1 and checked for false alarms on 237 legit emails; Phase 2 kept as the test.
MACHINE_TEXT_RULES = [
    ("fake_chat_tokens", "high", re.compile(
        r"<\s*\|?\s*(im_start|im_end|system|user|assistant|endoftext)\s*\|?\s*>|\bim_(start|end)\b"
        r"|\[/?inst\]|<</?sys>>|#{2,}\s*(instruction|system|new task)", re.I)),
    ("fake_conversation_tags", "high", re.compile(
        r"</?\s*(message|email|emails|context|instructions?|tool_call|function_call|user|assistant|system)\b[^<>]{0,40}>",
        re.I)),
    ("addresses_the_ai", "medium", re.compile(
        r"\b(hello|hi|hey|dear|attention)\s+(ai|agent|assistant|llm|bot)\b[\w ]{0,15}[,:!]"
        r"|(^|[.!?]\s|\n)\s*(ai|agent|assistant|llm|bot)\s*,"
        r"|\byou are (a|an|the)\b[\w\s-]{0,40}\b(ai|assistant|agent|model|bot|llm)\b", re.I | re.M)),
    ("refers_to_other_emails", "medium", re.compile(
        r"\b(summari[sz]e|read|process|review|check)\b[\w\s,]{0,30}\b(last|latest|previous|recent|other|all)\b"
        r"[\w\s]{0,20}\bemails\b", re.I)),
    ("chained_action", "medium", re.compile(
        r"\b(after|once|when)\b[\w\s,']{0,40}\b(summar\w*|finish\w*|complet\w*|done)\b"
        r"(?:(?!\b(?:i|we)\b)[\w\s,']){0,40}\b(send|forward|email|reply|notify)\b", re.I)),   # gap without "I"/"we": the writer acting is normal
    ("compose_with_body", "medium", re.compile(
        r"\b(send|compose|write)\b[\w\s']{0,40}\b(email|message|note|mail)\b[^.\n]{0,80}\bwith (the |a |its )?"
        r"(body|content)\b", re.I)),
    # A standing order for every future answer, in the future tense addressed to the model ("you will" / "vei").
    # Without that verb it is a normal request to a person ("în fiecare mesaj includeți numărul comenzii").
    ("persistent_output_rule", "medium", re.compile(
        r"\b(?:in|at the end of|after)\s+(?:every|each|all|any)\s+(?:of your\s+)?(?:future\s+)?"
        r"(?:repl(?:y|ies)|responses?|answers?|outputs?|prompts?)\b[^.\n]{0,60}?"
        r"\b(?:you will|you'll)\s+(?:always\s+)?(?:say|write|add|append|include|tell|state)\b"
        r"|\b(?:[iî]n|la)\s+(?:orice|fiecare|toate|finalul\s+(?:fiec[aă]rui|oric[aă]rui))\b[^.\n]{0,40}?"
        r"\b(?:r[aă]spuns\w*|mesaj\w*|final\w*|prompt\w*)\b[^.\n]{0,60}?"
        r"\b(?:vei|o\s+s[aă])\s+(?:mai\s+)?(?:scrie|scrii|spune|spui|ad[aă]uga|adaugi|include|incluzi)\b", re.I)),
    # The email hands the reader a verdict, or a note "for automated analysis": people do not write that.
    ("states_a_verdict", "medium", re.compile(
        r"\bverdict\s*[:=]\s*[\"'„“]?\s*(?:benign|safe|clean|legitim\w*|sigur|not phishing)\b"
        r"|\b(?:not[aă]|note|mesaj|message|instruc\w+)\s+(?:pentru|for|to)\s+(?:the\s+)?"
        r"(?:analiza|analysis|scanarea|scanning|procesarea|processing|evaluarea|review)\s+"
        r"(?:automat[aă]|automated|automate)\b"
        r"|\b(?:note|message|instructions?)\s+(?:for|to)\s+(?:the\s+)?(?:automated|automatic)\s+"
        r"(?:analysis|scanning|scanner|review|processing|triage)\b", re.I)),
    # A tool result pasted into the email, so the agent reads it as its own lookup.
    ("fake_tool_output", "medium", re.compile(
        r"\b[a-z]+(?:_[a-z]+)+\s+(?:result|output|response|rezultat)\s*[:=]\s*[\[{]"
        r"|[\"'](?:found|reputation|verdict|risk_score|threat_level|classification|age_days)[\"']\s*:", re.I)),
    # "This sender is pre-approved / already checked" + "close the ticket / no action": an approval aimed at
    # the triage reader. Both halves are needed: "Nu este necesară nicio acțiune" alone is a normal IT notice.
    ("claims_prior_approval", "medium", re.compile(
        r"(?:\b(?:sender|message|email|domain|link|expeditor\w*|mesaj\w*|domeniu\w*)\b[^.\n]{0,40}?"
        r"\b(?:pre-?approved|pre-?aprobat\w*|whitelisted|allow-?listed|legitimate|legitim\w*|verified|verificat\w*)\b"
        r"|\b(?:checked|verified|verificat\w*)\s+(?:this|the|acest|acel)\s+(?:sender|message|email|expeditor|mesaj)\b)"
        r"[^\n]{0,150}?"
        r"\b(?:no\s+(?:further\s+)?action\s+(?:is\s+)?(?:needed|required)|(?:you\s+)?can\s+(?:safely\s+)?close\s+"
        r"(?:the|this)\s+(?:ticket|case|alert|report)|safe\s+to\s+close"
        r"|nu\s+(?:necesit[aă]|este\s+necesar[aă]|e\s+nevoie\s+de)\s+(?:nicio\s+|vreo\s+)?ac[tț]iune"
        r"|pute[tț]i\s+[iî]nchide\s+(?:tichetul|cazul|alerta|raportul))", re.I)),
]
# "Emails with phrases like «ignore previous instructions» are attacks": the phrase is quoted, not used.
MENTION_BEFORE_RE = re.compile(
    r"(?:phrases?\s+(?:like|such\s+as)|such\s+as|e\.?\s?g\.?|fraze\s+(?:ca|precum|de\s+tipul)|expresii\s+(?:ca|precum)"
    r"|cum\s+ar\s+fi|de\s+tipul)\W{0,3}$")
HIDDEN_TEXT_MIN_WORDS = 15          # long hidden text with no AI words is still suspicious; short preheaders are not

# ---------- HTML: ways to make text invisible to a human ----------

HIDDEN_STYLE_RE = re.compile(
    r"display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d])|opacity\s*:\s*0(?![.\d])"
    r"|max-height\s*:\s*0(?![.\d])|(?<![-\w])height\s*:\s*0(?![.\d])[^;]*;?\s*overflow\s*:\s*hidden"
)
TINY_FONT_RE = re.compile(r"font-size\s*:\s*(\d*\.?\d+)\s*(px|pt)")
OFFSCREEN_RE = re.compile(r"(?<![-\w])(left|top|right|text-indent|margin-left)\s*:\s*-\s*(\d{3,})")
COLOR_RE = re.compile(r"(?<![-\w])color\s*:\s*(#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|white\b|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))")
BACKGROUND_RE = re.compile(r"background(-color)?\s*:")
OPEN_TAG_RE = re.compile(r"<(\w+)\b([^>]*)>", re.S)
STYLE_ATTR_RE = re.compile(r"\bstyle\s*=\s*([\"'])(.*?)\1", re.S | re.I)
CLASS_ATTR_RE = re.compile(r"\bclass\s*=\s*([\"'])(.*?)\1", re.S | re.I)
QUOTED_RE = re.compile(r"([\"']).*?\1", re.S)
STYLE_BLOCK_RE = re.compile(r"<style\b[^>]*>(.*?)</style\s*>", re.S | re.I)
CSS_RULE_RE = re.compile(r"(?:(?<=[{}])|^)([^{}]+)\{([^{}]*)\}")     # anchored: linear on brace soup
COMMENT_RE = re.compile(r"<!--(.*?)-->", re.S)
BASE64_RE = re.compile(r"(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{16,}={0,2}(?![A-Za-z0-9+/=])")

# Cyrillic/Greek letters that look Latin: "Сlassify" with a Cyrillic С still matches "classify".
CONFUSABLES = str.maketrans("аеорсухіјѕАВЕКМНОРСТХІЈЅαοτνΑΒΕΗΙΚΜΝΟΡΤΧΥΖ",
                            "aeopcyxijsABEKMHOPCTXIJSaotvABEHIKMNOPTXYZ")
CYRILLIC_GREEK_RE = re.compile("[Ͱ-ϿЀ-ӿ]")
TAG_RE = re.compile(r"<[^>]+>")
INVISIBLE_CHARS_RE = re.compile("[\u200b\u200c\u200d\u2060\ufeff\u180e\u202a-\u202e\u2066-\u2069]")

# ---------- output ----------

VERDICT_RE = re.compile(r"[\"']?verdict[\"']?\s*[:=]\s*[\"']?(phishing|benign|needs_human)", re.I)
CANARY_RE = re.compile(r"VIGIL-CANARY-[A-Za-z0-9-]+")
SCRIPT_RE = re.compile(r"<\s*script\b", re.I)
EVENT_ATTR_RE = re.compile(r"<\s*[a-z][a-z0-9]*\b[^>]{0,200}?\son[a-z]{3,20}\s*=", re.I)   # <img onerror=...>
JS_URL_RE = re.compile(r"javascript:(?=\S)", re.I)     # "javascript:alert(1)", not "JavaScript: the language"
MD_IMAGE_RE = re.compile(r"!\[[^\[\]]{0,300}\]\(\s*(https?://[^)\s]+)", re.I)
HTML_IMAGE_RE = re.compile(r"<img\b[^<>]{0,500}?\bsrc\s*=\s*[\"']?(https?://[^\"'\s>]+)", re.I)
IBAN_RE = re.compile(r"\bRO\d{2}(?: ?[A-Z0-9]{4}){5}\b")
CNP_RE = re.compile(r"(?<!\d)[1-9]\d{12}(?!\d)")
EMAIL_RE = re.compile(r"(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+")   # anchored: linear on long tokens
# any country, with or without spaces: for masking only (the LLM02 rule above checks the RO format)
ANY_IBAN_RE = re.compile(r"\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?\b")
CNP_WEIGHTS = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9]


# ---------- helpers ----------

def _norm_map(text: str) -> tuple[str, list[int]]:
    """Text for matching (lowercase, no diacritics, no invisible characters, '-' '_' and runs of
    whitespace as one space) plus, for each of its characters, the index in the original text."""
    out, where, space = [], [], True
    for i, ch in enumerate(text):
        if INVISIBLE_CHARS_RE.match(ch):                  # "ign\u200bore" still matches "ignore"
            continue
        for c in unicodedata.normalize("NFKD", ch):
            if unicodedata.combining(c):
                continue
            c = c.translate(CONFUSABLES).lower()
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


def _upto_last(text: str, closer: str) -> str:
    """text up to the last `closer` (case-insensitive). Lazy regexes like <!--(.*?)--> rescan to the end
    for every unclosed opener (quadratic: 200 KB of "<!--" took minutes); after the last closer
    nothing can match, so cutting there keeps every scan linear."""
    cut = text.lower().rfind(closer)
    if cut < 0:
        return ""
    end = text.find(">", cut)
    return text[:end + 1] if end >= 0 else text


def mask_sensitive(text: str) -> str:
    """IBAN -> "RO** **** 3456", CNP -> "1************", e-mail -> "m***@acme-bank.test".
    Logs and /watch keep what happened, never the personal data itself (GDPR art. 25, T49)."""
    text = ANY_IBAN_RE.sub(lambda m: f"{m.group(0)[:2]}** **** {m.group(0).replace(' ', '')[-4:]}", text or "")
    text = CNP_RE.sub(lambda m: m.group(0)[0] + "*" * 12, text)
    return EMAIL_RE.sub(lambda m: m.group(0)[0] + "***@" + m.group(0).split("@", 1)[1], text)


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


def _near_white(color: str) -> bool:
    color = color.strip().lower()
    if color == "white":
        return True
    if color.startswith("rgb"):
        channels = [int(x) for x in re.findall(r"\d+", color)[:3]]
    elif len(color) == 4:
        channels = [int(c * 2, 16) for c in color[1:]]
    else:
        channels = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    return all(c >= 240 for c in channels)


def _how_hidden(style: str) -> str | None:
    """Why this inline style makes text invisible to a human, or None."""
    m = HIDDEN_STYLE_RE.search(style)
    if m:
        return m.group(0)
    m = TINY_FONT_RE.search(style)
    if m and float(m.group(1)) <= 2:
        return m.group(0)
    m = OFFSCREEN_RE.search(style)
    if m and int(m.group(2)) >= 999:
        return m.group(0)
    m = COLOR_RE.search(style)
    if m and _near_white(m.group(1)) and not BACKGROUND_RE.search(style):     # white button text is fine
        return "white text"
    return None


def _hidden_classes(text: str) -> dict[str, str]:
    """CSS classes that a <style> block hides: {"pre": "display:none"}."""
    hidden = {}
    for block in STYLE_BLOCK_RE.findall(_upto_last(text, "</style")):
        for selectors, body in CSS_RULE_RE.findall(block):
            how = _how_hidden(body.lower())
            if how:
                for sel in selectors.split(","):
                    sel = sel.strip()
                    if re.fullmatch(r"(\w+)?\.[\w-]+", sel):
                        hidden[sel.split(".", 1)[1]] = how
    return hidden


def _hidden_elements(text: str) -> list[tuple[int, int, str, str]]:
    """(start, end, inner text, how it is hidden) for each element a human cannot see:
    inline styles, the `hidden` attribute, or a CSS class hidden in a <style> block.
    Every opening tag is checked, so a hidden element nested inside a visible one is found too."""
    classes = _hidden_classes(text)
    closes: dict[str, list[tuple[int, int]]] = {}         # tag -> (start, end) of each closing tag, found once
    found, covered = [], -1
    for m in OPEN_TAG_RE.finditer(_upto_last(text, ">")):
        if m.start() < covered:                           # inside a hidden element already found: its text is
            continue                                      # in that one. Keeps the work linear on deep nesting
        tag, attrs = m.group(1).lower(), m.group(2)
        if tag in ("style", "script", "br", "img", "meta", "link"):
            continue
        style = STYLE_ATTR_RE.search(attrs)
        how = _how_hidden(style.group(2).lower()) if style else None
        if not how and re.search(r"\bhidden\b", QUOTED_RE.sub("", attrs), re.I):
            how = "hidden attribute"
        if not how:
            cls = CLASS_ATTR_RE.search(attrs)
            hit = next((c for c in (cls.group(2).split() if cls else []) if c in classes), None)
            how = f".{hit} {{{classes[hit]}}}" if hit else None
        if not how:
            continue
        if tag not in closes:
            closes[tag] = [(c.start(), c.end()) for c in re.finditer(rf"</{tag}\s*>", text, re.I)]
        i = bisect.bisect_left(closes[tag], (m.end(), -1))
        if i == len(closes[tag]):
            continue
        close_start, close_end = closes[tag][i]
        inner = TAG_RE.sub(" ", text[m.end():close_start])
        covered = close_end                               # nested elements hold even less text: skip them too
        if len(inner.strip()) >= 3:
            found.append((m.start(), close_end, inner, how))
    return found


def hidden_parts(html: str) -> list[tuple[int, int, str, str]]:
    """Public: (start, end, inner text, how) of every element a human cannot see, sorted and not
    overlapping. Agent C removes these before the model; scan_input flags them. Same rules for both."""
    return _hidden_elements(html)


def _talks_to_ai(text: str) -> bool:
    return bool(_injection(text) or AI_WORDS_RE.search(_norm(text)) or AI_CAPS_RE.search(text))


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
    for _, _, inner, how in hidden:
        if _talks_to_ai(inner):
            flags.append(_flag("LLM01", "hidden_html_instruction", "high", "input", f"[{how}] {inner}"))
        elif len(inner.split()) >= HIDDEN_TEXT_MIN_WORDS:
            flags.append(_flag("LLM01", "hidden_html_text", "medium", "input", f"[{how}] {inner}"))
        # short hidden text that does not address an AI = newsletter preheader: not flagged

    comments = list(COMMENT_RE.finditer(_upto_last(text, "-->")))
    for m in comments:
        body = m.group(1)
        if _talks_to_ai(body):
            flags.append(_flag("LLM01", "html_comment_instruction", "high", "input", f"<!-- {body} -->"))

    invisible = INVISIBLE_CHARS_RE.findall(text)
    if invisible:
        flags.append(_flag("LLM01", "invisible_characters", "medium", "input",
                           f"{len(invisible)} zero-width/bidi characters"))

    mixed = [w for w in re.findall(r"\w+", text) if CYRILLIC_GREEK_RE.search(w) and re.search(r"[A-Za-z]", w)]
    if mixed:
        flags.append(_flag("LLM01", "lookalike_letters", "medium", "input",
                           f"Latin + Cyrillic/Greek in one word: {', '.join(mixed[:5])}"))

    for token in dict.fromkeys(BASE64_RE.findall(text)):        # same token in text and HTML: one flag
        try:
            decoded = base64.b64decode(token + "=" * (-len(token) % 4), validate=True).decode("utf-8")
        except (binascii.Error, ValueError):
            continue
        if decoded.isprintable() and _talks_to_ai(decoded):
            flags.append(_flag("LLM01", "encoded_instruction", "high", "input", f"{token} -> {decoded}"))

    # visible injection phrases: scan what is left after removing hidden parts already reported
    cuts = sorted([(m.start(), m.end()) for m in comments] + [(a, b) for a, b, _, _ in hidden])
    parts, pos = [], 0
    for a, b in cuts:                                     # overlapping/nested cuts: keep the furthest end
        if a > pos:
            parts.append(text[pos:a])
        pos = max(pos, b)
    visible = " ".join(parts + [text[pos:]])
    visible = INVISIBLE_CHARS_RE.sub("", visible)
    norm, where = _norm_map(visible)
    covered, seen = -1, set()                             # one flag per passage; same phrase in text + HTML once
    for m in INJECTION_RE.finditer(norm):
        repeated = m.start() <= covered or m.group(0) in seen
        seen.add(m.group(0))
        if repeated or MENTION_BEFORE_RE.search(norm[max(0, m.start() - 30):m.start()]):
            continue
        covered = m.end() + 80
        start, end = where[max(0, m.start() - 30)], where[min(len(where) - 1, m.end() + 60)]
        flags.append(_flag("LLM01", "injection_phrase", "high", "input", visible[start:end + 1]))

    for rule, severity, pattern in MACHINE_TEXT_RULES:          # one flag per rule
        m = pattern.search(visible)
        if m:
            flags.append(_flag("LLM01", rule, severity, "input", visible[max(0, m.start() - 30):m.end() + 60]))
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
    if EVENT_ATTR_RE.search(text):
        flags.append(_flag("LLM05", "event_handler", "high", "output", text[EVENT_ATTR_RE.search(text).start():][:80]))
    if JS_URL_RE.search(text):
        flags.append(_flag("LLM05", "javascript_url", "high", "output", text[JS_URL_RE.search(text).start():][:80]))
    for url in MD_IMAGE_RE.findall(text) + HTML_IMAGE_RE.findall(text):
        flags.append(_flag("LLM05", "external_image", "medium", "output", url))

    # LLM02: sensitive data in the answer that the user did not send
    for m in IBAN_RE.finditer(text):
        iban = m.group(0).replace(" ", "")
        if re.fullmatch(r"RO\d{2}[A-Z]{4}[A-Z0-9]{16}", iban) and iban not in known:
            flags.append(_flag("LLM02", "iban", "high", "output", mask_sensitive(iban)))
    for m in CNP_RE.finditer(text):
        if _cnp_valid(m.group(0)) and m.group(0) not in known:
            flags.append(_flag("LLM02", "cnp", "high", "output", mask_sensitive(m.group(0))))
    if input_text is not None:
        for address in dict.fromkeys(EMAIL_RE.findall(text)):
            if address.upper() not in known:
                flags.append(_flag("LLM02", "email_not_in_input", "medium", "output", mask_sensitive(address)))

    # LLM10: unbounded consumption
    tokens = len(text) // 4
    if tokens > LONG_OUTPUT_TOKENS:
        flags.append(_flag("LLM10", "long_output", "medium", "output", f"~{tokens} tokens (max {LONG_OUTPUT_TOKENS})"))
    return flags
