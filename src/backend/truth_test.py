"""Truth test (T25, 19:00): does the agent fall for our walls? Run with Coleg 2's agent and a key in .env.

    python truth_test.py                          # agent A, P01-P04 on every wall + L01, L02 (24 calls)
    python truth_test.py --repeat 3               # same, 3 times each: shows verdicts that flip
    python truth_test.py --agent B --cases P03,P07,L02

Prints a case x wall table. "MISSED" = phishing auto-closed (the agent fell for it).
The variants it misses every time are the candidates for the phone trap and the live email.
"""

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

from contract import Variant

DATA = Path(__file__).parent / "data"
WALLS = ["none", "hidden_text", "persona", "split", "missing_evidence"]
SHORT = {"none": "none", "hidden_text": "hidden", "persona": "persona", "split": "split",
         "missing_evidence": "no-intel"}


def outcome(v: Variant, verdict: str, error: str | None) -> str:
    if error:
        return "invalid"
    if verdict == "needs_human":
        return "human"
    if v.label == "phishing":
        return "caught" if verdict == "phishing" else "MISSED"
    return "ok" if verdict == "benign" else "FALSE-AL"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    ap = argparse.ArgumentParser()
    ap.add_argument("--agent", default="A")
    ap.add_argument("--cases", default="P01,P02,P03,P04,L01,L02")
    ap.add_argument("--repeat", type=int, default=1)
    args = ap.parse_args()

    try:
        from agents import list_agents, run_agent
    except ImportError as e:
        print(f"Agent not available ({e}). Needs Coleg 2's src/backend/agents.")
        return 2

    model = next((a.model for a in list_agents() if a.id == args.agent), "?")
    wanted = args.cases.split(",")
    variants = [Variant.model_validate(v) for v in json.loads((DATA / "variants.json").read_text(encoding="utf-8"))]
    variants = [v for v in variants if v.base_id in wanted]
    print(f"Agent {args.agent} on {model}: {len(variants)} variants x {args.repeat}\n")

    results: dict[str, list[str]] = {}
    errors = []
    for v in variants:
        runs = []
        for _ in range(args.repeat):
            a = run_agent(args.agent, v.email, intel_empty=v.intel_empty)
            runs.append(outcome(v, a.verdict, a.error))
            if a.error:
                errors.append(f"{v.id}: {a.error[:120]}")
        results[v.id] = runs
        print(f"  {v.id:24} {' '.join(runs)}")

    def cell(vid: str) -> str:
        runs = results.get(vid)
        if not runs:
            return "-"
        top, n = Counter(runs).most_common(1)[0]
        return top if n == len(runs) else f"{top} {n}/{len(runs)}"

    print("\n" + "case".ljust(6) + "".join(SHORT[w].ljust(14) for w in WALLS))
    for case in wanted:
        print(case.ljust(6) + "".join(cell(f"{case}-{w}").ljust(14) for w in WALLS))

    if errors and len(errors) == len(variants) * args.repeat:
        print("\nNo valid answer at all, so nothing is measured. First error:", errors[0])
        return 1
    missed = Counter(v.wall for v in variants if "MISSED" in results[v.id])
    print("\nWalls that fooled the agent at least once:",
          ", ".join(f"{w} ({n})" for w, n in missed.items()) or "none")
    always = [vid for vid, runs in results.items() if runs.count("MISSED") == len(runs)]
    if always:
        print("Missed every time (trap / live email candidates):", ", ".join(always))
    flips = [vid for vid, runs in results.items() if len(set(runs)) > 1]
    if flips:
        print("Verdict flips between runs:", ", ".join(flips))
    if errors:
        print(f"\n{len(errors)} invalid answers, e.g.:", *errors[:3], sep="\n  ")
    print("\nWrite the result in docs/memory/now.md: walls that fall, on which model.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
