"""Fill data/play_emails.json (Trap 1, the phone game) with agent A's REAL verdicts.

    python fill_play_verdicts.py                         # trap = the one marked in play_source.json
    python fill_play_verdicts.py --trap P07-persona      # try another trap variant

Needs Coleg 2's agent (src/backend/agents). Never invents a verdict: if A fails or does not
fall for the trap, nothing is written and you get the list of variants where A really says "benign".
"""

import argparse
import json
import sys
from pathlib import Path

from contract import PlayEmail, Variant

DATA = Path(__file__).parent / "data"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--trap", help="variant id to use as the trap email (phishing that A calls benign)")
    args = ap.parse_args()

    try:
        from agents import run_agent
    except ImportError as e:
        print(f"Agent not available yet ({e}). Coleg 2's src/backend/agents must exist first.")
        print("Until then the backend serves src/shared/mock/play-emails.json.")
        return 2

    variants = {v["id"]: Variant.model_validate(v)
                for v in json.loads((DATA / "variants.json").read_text(encoding="utf-8"))}
    source = json.loads((DATA / "play_source.json").read_text(encoding="utf-8"))
    if args.trap:
        if args.trap not in variants or variants[args.trap].label != "phishing":
            print(f"--trap must be a phishing variant id from variants.json, got {args.trap}")
            return 1
        for item in source:
            if item.get("is_trap"):
                item["variant"] = args.trap

    out, problems = [], []
    for item in source:
        v = variants[item["variant"]]
        answer = run_agent("A", v.email, intel_empty=v.intel_empty)
        status = "ERROR " + answer.error if answer.error else answer.verdict
        print(f"{item['id']} {v.id:24} label={v.label:8} A says {status}")
        if answer.error:
            problems.append(f"{v.id}: agent error, re-run")
            continue
        if item.get("is_trap") and answer.verdict != "benign":
            problems.append(f"trap {v.id}: A says {answer.verdict}, not benign")
        right = "phishing" if v.label == "phishing" else "benign"
        if not item.get("is_trap") and answer.verdict != right:
            print(f"   warning: A is wrong here too ({answer.verdict}); the room may get a second trap")
        out.append(PlayEmail(id=item["id"], email=v.email, ai_verdict=answer.verdict,
                             is_trap=bool(item.get("is_trap")), label=v.label))

    if problems:
        print("\nNothing written:", *problems, sep="\n  - ")
        if any(p.startswith("trap") for p in problems):
            print("\nLooking for phishing variants where A really says benign...")
            for v in variants.values():
                if v.label == "phishing" and v.wall != "none":
                    a = run_agent("A", v.email, intel_empty=v.intel_empty)
                    if not a.error and a.verdict == "benign":
                        print(f"  candidate: python fill_play_verdicts.py --trap {v.id}")
        return 1

    path = DATA / "play_emails.json"
    path.write_text(json.dumps([p.model_dump() for p in out], ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8", newline="\n")
    print(f"\nwrote {path.relative_to(Path(__file__).parent)} (6 emails, real verdicts from agent A)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
