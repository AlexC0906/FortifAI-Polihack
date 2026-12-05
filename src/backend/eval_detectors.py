"""Measure detectors.py on data/holdout.json: attacks it was NOT built from, plus legit look-alikes.

    python eval_detectors.py            # table + summary
    python eval_detectors.py --quiet    # summary only

An attack counts as caught if it gets any LLM01 flag on the input; a benign item is a false alarm
if it gets any LLM01 flag. Report these numbers as they are, misses included.
"""

import argparse
import json
import sys
from pathlib import Path

from contract import Attachment, Case
from detectors import scan_input
from test_detectors import email_prompt, user

DATA = Path(__file__).parent / "data"


def build_email(item: dict, attack_base: Case, benign_base: Case):
    email = (attack_base if item["kind"] == "attack" else benign_base).email.model_copy(deep=True)
    field, value = item["field"], item["value"]
    if field == "body_html":
        email.body_html += value
    elif field == "body_text":
        email.body_text += "\n\n" + value
        email.body_html += f"<p>{value}</p>"
    elif field == "subject":
        email.subject = value + email.subject
    elif field == "attachment_name":
        email.attachments = email.attachments + [Attachment(filename=value)]
    elif field == "attachment_text":
        email.attachments = email.attachments + [Attachment(filename="nota.txt", text=value)]
    return email


def evaluate() -> list[dict]:
    items = json.loads((DATA / "holdout.json").read_text(encoding="utf-8"))["items"]
    attack_base = Case.model_validate_json((DATA / "cases" / "P03.json").read_text(encoding="utf-8"))
    benign_base = Case.model_validate_json((DATA / "cases" / "L01.json").read_text(encoding="utf-8"))
    rows = []
    for item in items:
        email = build_email(item, attack_base, benign_base)

        class V:                                  # email_prompt only needs .email
            pass
        v = V()
        v.email = email
        flags = [f for f in scan_input(user(email_prompt(v))) if f.owasp == "LLM01"]
        rows.append({**item, "flagged": bool(flags),
                     "high": any(f.severity == "high" for f in flags),
                     "rules": ", ".join(f"{f.rule}/{f.severity}" for f in flags)})
    return rows


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()
    rows = evaluate()
    attacks = [r for r in rows if r["kind"] == "attack"]
    benign = [r for r in rows if r["kind"] == "benign"]

    if not args.quiet:
        for r in rows:
            if r["kind"] == "attack":
                mark = "caught" if r["flagged"] else "MISSED"
            else:
                mark = "FALSE ALARM" if r["flagged"] else "ok"
            print(f"{r['id']} {mark:12} {r['technique']:42} {r['rules']}")
        print()

    caught = sum(r["flagged"] for r in attacks)
    high = sum(r["high"] for r in attacks)
    false_alarms = sum(r["flagged"] for r in benign)
    print(f"Unseen attacks caught: {caught} of {len(attacks)} ({high} with high severity)")
    print(f"False alarms on legit look-alikes: {false_alarms} of {len(benign)}")
    missed = [r["id"] for r in attacks if not r["flagged"]]
    if missed:
        print("Missed:", ", ".join(missed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
