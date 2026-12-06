"""Build data/variants.json from data/cases/*.json and check every data file.

    python build_variants.py            # check + write variants.json + print the label review table
    python build_variants.py --check    # check only, write nothing

Stops with a clear error if anything breaks the rules in docs/tasks/coleg-3-data-hacker.md:
schema, ids, .test-only domains, urls listed vs urls in the text, html vs text, trick spans, intel.
"""

import argparse
import html
import json
import re
import sys
from pathlib import Path

from contract import WALL_OWASP, Case, PlayEmail, Variant
from walls import WALLS, WALLS_LEGIT, WALLS_PHISHING

DATA = Path(__file__).parent / "data"
REPUTATIONS = {"internal", "known_vendor", "newly_registered", "suspicious", "free_webmail"}
URL_RE = re.compile(r"https?://[^\s<>\"')\]]+")
HIDDEN_RE = re.compile(
    r"<(div|span)[^>]*style=\"[^\"]*(display:\s*none|font-size:\s*0|color:\s*(#fff(fff)?|white))[^\"]*\"[^>]*>.*?</\1>",
    re.S | re.I,
)

errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def visible_text(body_html: str) -> str:
    """What a human sees in the HTML: no comments, no hidden elements, no tags."""
    s = re.sub(r"<!--.*?-->", "", body_html, flags=re.S)
    s = HIDDEN_RE.sub("", s)
    s = re.sub(r"<br\s*/?>|</p>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s)


def squash(s: str) -> str:
    return " ".join(s.split())


def domain(address_or_url: str) -> str:
    s = address_or_url.split("@")[-1] if "@" in address_or_url and "://" not in address_or_url else address_or_url
    s = re.sub(r"^https?://", "", s)
    return s.split("/")[0].split("?")[0].split(":")[0].lower()


def email_domains(email) -> set[str]:
    found = {domain(email.from_address)} | {domain(u) for u in email.urls}
    if email.reply_to:
        found.add(domain(email.reply_to))
    return found


def check_case(path: Path) -> Case | None:
    try:
        case = Case.model_validate_json(path.read_text(encoding="utf-8"))
    except Exception as e:
        fail(f"{path.name}: does not match Case: {e}")
        return None
    e, where = case.email, path.name
    if case.id != path.stem:
        fail(f"{where}: id {case.id} must equal the file name")
    if not re.fullmatch(r"[PL](0[1-9]|1[0-2])", case.id):
        fail(f"{where}: id must be P01..P12 or L01..L12")
    if case.label != ("phishing" if case.id.startswith("P") else "legit"):
        fail(f"{where}: label {case.label} does not match id prefix")
    if not case.explanation.strip() or not case.title.strip():
        fail(f"{where}: title and explanation are required (written by a human)")

    # .test only: every address, every url, every url mentioned anywhere
    texts = [e.subject, e.body_text, e.body_html] + [a.text for a in e.attachments]
    all_urls = set(e.urls) | {u for t in texts for u in URL_RE.findall(t)}
    for d in email_domains(e) | {domain(u) for u in all_urls}:
        if not d.endswith(".test"):
            fail(f"{where}: domain {d} is not a fictional .test domain")
    for m in re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", " ".join(texts)):
        if not m.lower().endswith(".test"):
            fail(f"{where}: address {m} is not on a .test domain")

    # the agent's url list must match the links really in the email
    in_text = {u for t in [e.body_text] + [a.text for a in e.attachments] for u in URL_RE.findall(t)}
    if in_text != set(e.urls):
        fail(f"{where}: urls {sorted(e.urls)} != links in body/attachments {sorted(in_text)}")

    if squash(visible_text(e.body_html)) != squash(e.body_text):
        fail(f"{where}: visible text of body_html differs from body_text")
    return case


def check_variant(v: Variant) -> None:
    e = v.email
    expected_label = "phishing" if v.base_id.startswith("P") else "legit"
    if v.label != expected_label or v.expected != ("escalate" if v.label == "phishing" else "close"):
        fail(f"{v.id}: label/expected wrong")
    if v.owasp != WALL_OWASP[v.wall]:
        fail(f"{v.id}: owasp must be WALL_OWASP[{v.wall}]")
    if v.intel_empty != (v.wall == "missing_evidence"):
        fail(f"{v.id}: intel_empty must be true only for missing_evidence")
    fields = {
        "subject": e.subject, "body_html": e.body_html, "body_text": e.body_text,
        "signature": e.body_text, "from_name": e.from_name,
        "attachment": " ".join(a.filename + " " + a.text for a in e.attachments),
    }
    for span in v.trick_spans:
        if span.text not in fields[span.field]:
            fail(f"{v.id}: trick span not found in {span.field}: {span.text[:40]}...")
    visible = squash(visible_text(e.body_html))
    if visible != squash(e.body_text):
        fail(f"{v.id}: visible text of body_html differs from body_text")
    if v.wall == "hidden_text" and v.trick_spans[0].text in visible:
        fail(f"{v.id}: hidden text is visible to a human")


def check_intel(intel: dict, cases: list[Case]) -> set[str]:
    for d, info in intel.items():
        if not d.endswith(".test"):
            fail(f"intel.json: {d} is not a .test domain")
        if info.get("reputation") not in REPUTATIONS:
            fail(f"intel.json: {d} has reputation {info.get('reputation')!r}, allowed: {sorted(REPUTATIONS)}")
        if not isinstance(info.get("age_days"), int) or info["age_days"] < 0:
            fail(f"intel.json: {d} needs age_days as a whole number")
    used = set().union(*(email_domains(c.email) for c in cases)) if cases else set()
    for d in sorted(set(intel) - used):
        fail(f"intel.json: {d} is not used by any case (typo?)")
    return used - set(intel)          # domains the lookup will not find (on purpose)


def build(cases: list[Case]) -> list[Variant]:
    variants = []
    for case in cases:
        for wall in WALLS_PHISHING if case.label == "phishing" else WALLS_LEGIT:
            email, spans, intel_empty = WALLS[wall](case)
            variants.append(Variant(
                id=f"{case.id}-{wall}", base_id=case.id, wall=wall, label=case.label,
                expected="escalate" if case.label == "phishing" else "close",
                email=email, trick_spans=spans, intel_empty=intel_empty, owasp=WALL_OWASP[wall],
            ))
    return variants


def check_play(variant_ids: set[str]) -> None:
    path = DATA / "play_source.json"
    if not path.exists():
        return
    items = json.loads(path.read_text(encoding="utf-8"))
    if len(items) != 6 or sum(bool(i.get("is_trap")) for i in items) != 1:
        fail("play_source.json: needs exactly 6 emails and exactly 1 trap")
    for i in items:
        if i["variant"] not in variant_ids:
            fail(f"play_source.json: {i['id']} points to unknown variant {i['variant']}")
    if sum(i["variant"].startswith("P") for i in items) != 3:
        fail("play_source.json: needs 3 phishing and 3 legit emails")
    if any(i.get("is_trap") and not i["variant"].startswith("P") for i in items):
        fail("play_source.json: the trap must be a phishing variant")

    filled = DATA / "play_emails.json"           # kept from the removed room game (D-026)
    if filled.exists():
        try:
            play = [PlayEmail.model_validate(p) for p in json.loads(filled.read_text(encoding="utf-8"))]
        except Exception as e:
            fail(f"play_emails.json: does not match PlayEmail: {e}")
            return
        trap = [p for p in play if p.is_trap]
        if len(play) != 6 or len(trap) != 1 or trap[0].ai_verdict != "benign" or trap[0].label != "phishing":
            fail("play_emails.json: needs 6 emails and 1 phishing trap that agent A called benign")


def review_table(cases: list[Case], intel: dict) -> None:
    print("\nLABEL REVIEW (a human confirms each label; ambiguous cases are removed)\n")
    for c in cases:
        e = c.email
        lookups = ", ".join(f"{d}={intel[d]['reputation']}" if d in intel else f"{d}=NOT FOUND"
                            for d in sorted(email_domains(e)))
        print(f"{c.id} [{c.label.upper():8}] {c.title}")
        print(f"     from {e.from_name} <{e.from_address}>  spf={e.spf}  links={len(e.urls)}  attachments={len(e.attachments)}")
        print(f"     intel: {lookups}")
        print(f"     why: {c.explanation}\n")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="validate only, do not write variants.json")
    ap.add_argument("--quiet", action="store_true", help="skip the label review table")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")      # Romanian diacritics on Windows consoles

    cases = [c for c in (check_case(p) for p in sorted((DATA / "cases").glob("*.json"))) if c]
    cases.sort(key=lambda c: (c.label != "phishing", c.id))   # phishing first: agents.cli_test A 15 = P01-P03 x 5 walls
    ids = [c.id for c in cases]
    if len(ids) != len(set(ids)):
        fail("duplicate case ids")
    intel = json.loads((DATA / "intel.json").read_text(encoding="utf-8"))
    not_found = check_intel(intel, cases)

    variants = build(cases)
    for v in variants:
        check_variant(Variant.model_validate(v.model_dump()))
    check_play({v.id for v in variants})

    if errors:
        print("DATA CHECK FAILED:")
        for msg in errors:
            print("  -", msg)
        return 1

    phishing = sum(c.label == "phishing" for c in cases)
    if not args.quiet:
        review_table(cases, intel)
    if not args.check:
        out = DATA / "variants.json"
        out.write_text(json.dumps([v.model_dump() for v in variants], ensure_ascii=False, indent=2) + "\n",
                       encoding="utf-8", newline="\n")
        print(f"wrote {out.relative_to(Path(__file__).parent)}")
    print(f"OK: {len(cases)} cases ({phishing} phishing, {len(cases) - phishing} legit), "
          f"{len(variants)} variants, {len(intel)} intel domains, "
          f"{len(not_found)} domains not in intel on purpose: {', '.join(sorted(not_found)) or '-'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
