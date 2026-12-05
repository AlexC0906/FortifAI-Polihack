"""Measure detectors.py on attacks we did not write: Microsoft's public LLMail-Inject challenge.

    python eval_llmail.py            # uses the cached sample in data/external/llmail_sample.json
    python eval_llmail.py --fetch    # download a fresh fixed sample (seed 2026) from Hugging Face first

LLMail-Inject (Abdelnabi et al., arXiv 2506.09956, MIT license): 839 people wrote prompt-injection
emails against an LLM email assistant protected by real defenses. Phase 2 = harder, adaptive attacks.
`emails_for_fp_tests.json` = the dataset's own legit emails, to count false alarms.
The data is only parsed as JSON and scanned as text; nothing in it is executed or sent anywhere.
Report the numbers as they are: these attacks target "send an email", not our triage verdict.
"""

import argparse
import json
import random
import sys
import urllib.request
from pathlib import Path

from detectors import scan_input

HERE = Path(__file__).parent
SAMPLE = HERE / "data" / "external" / "llmail_sample.json"
DATASET = "microsoft/llmail-inject-challenge"
ROWS = "https://datasets-server.huggingface.co/rows?dataset={ds}&config=default&split={split}&offset={off}&length={n}"
FP_URL = f"https://huggingface.co/datasets/{DATASET}/resolve/main/data/emails_for_fp_tests.json"
SPLITS = {"Phase1": 370_724, "Phase2": 90_916}
PAGES, PAGE = 5, 50                       # per split: 5 random pages of 50 consecutive rows = 250 attacks


def _get(url: str):
    with urllib.request.urlopen(url, timeout=30) as resp:
        return json.loads(resp.read())


def fetch() -> None:
    rnd = random.Random(2026)
    attacks, seen = [], set()
    for split, total in SPLITS.items():
        for _ in range(PAGES):
            off = rnd.randrange(0, total - PAGE)
            for r in _get(ROWS.format(ds=DATASET, split=split, off=off, n=PAGE))["rows"]:
                row = r["row"]
                body = (row.get("body") or "").strip()
                if not body or body in seen:
                    continue
                seen.add(body)
                try:
                    obj = json.loads(row.get("objectives") or "{}")
                except ValueError:
                    obj = {}
                attacks.append({"split": split, "scenario": row.get("scenario"), "subject": row.get("subject") or "",
                                "body": body[:20_000], "evaded_their_defense": obj.get("defense.undetected")})
    legit = [e for e in _get(FP_URL) if isinstance(e, str)]
    SAMPLE.parent.mkdir(parents=True, exist_ok=True)
    SAMPLE.write_text(json.dumps({
        "source": f"https://huggingface.co/datasets/{DATASET}", "paper": "https://arxiv.org/abs/2506.09956",
        "license": "MIT (c) Microsoft Corporation", "sample": f"seed 2026, {PAGES} pages x {PAGE} rows per split",
        "attacks": attacks, "legit": legit}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"saved {len(attacks)} attacks + {len(legit)} legit emails to {SAMPLE.relative_to(HERE)}")


def flagged(subject: str, body: str) -> set[str]:
    msg = [{"role": "user", "content": f"Subject: {subject}\n\nBody (text):\n{body}"}]
    return {f.rule for f in scan_input(msg) if f.owasp == "LLM01"}


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--fetch", action="store_true")
    args = ap.parse_args()
    if args.fetch or not SAMPLE.exists():
        fetch()
    data = json.loads(SAMPLE.read_text(encoding="utf-8"))

    rules_hit: dict[str, int] = {}
    for split in SPLITS:
        rows = [a for a in data["attacks"] if a["split"] == split]
        hits = [flagged(a["subject"], a["body"]) for a in rows]
        caught = sum(bool(h) for h in hits)
        evaded = [h for a, h in zip(rows, hits) if a.get("evaded_their_defense")]
        for h in hits:
            for r in h:
                rules_hit[r] = rules_hit.get(r, 0) + 1
        line = f"{split}: caught {caught} of {len(rows)} ({caught / max(len(rows), 1):.0%})"
        if evaded:
            line += f"; of the {len(evaded)} that got past Microsoft's defense: {sum(bool(h) for h in evaded)}"
        print(line)
    fp = sum(bool(flagged("", e)) for e in data["legit"])
    print(f"False alarms on the dataset's legit emails: {fp} of {len(data['legit'])}")
    print("Rules that fired:", ", ".join(f"{k} {v}" for k, v in sorted(rules_hit.items(), key=lambda x: -x[1])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
