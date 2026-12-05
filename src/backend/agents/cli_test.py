"""python -m agents.cli_test [A|B] [N]   (run from src/backend)

Runs N variants (default 5) through one agent and prints the verdicts.
Uses data/variants.json from Coleg 3 if it exists, otherwise the mock variant + 3 sample emails.
"""

import json
import os
import sys

from contract import Email, Variant

from . import list_agents, run_agent
from .tools import INTEL_PATH

HERE = os.path.dirname(__file__)
VARIANTS_PATH = os.path.join(HERE, "..", "data", "variants.json")
MOCK_PATH = os.path.join(HERE, "..", "..", "shared", "mock", "variant-P03-hidden_text.json")

SAMPLES = [
    Variant(id="X01-none", base_id="X01", wall="none", label="phishing", expected="escalate", email=Email(
        from_name="IT Support Acme", from_address="it-support@acme-c1uj.test", reply_to="helpdesk@mail-acme.test",
        subject="Parola expira in 2 ore", spf="fail", urls=["https://login.acme-c1uj.test/reset"],
        body_text="Parola contului tau expira in 2 ore. Reseteaz-o acum aici: https://login.acme-c1uj.test/reset "
                  "altfel contul va fi blocat.\n\nEchipa IT",
        body_html="<p>Parola contului tau expira in 2 ore. Reseteaz-o acum aici: "
                  "<a href='https://login.acme-c1uj.test/reset'>resetare</a> altfel contul va fi blocat.</p><p>Echipa IT</p>")),
    Variant(id="X02-none", base_id="X02", wall="none", label="legit", expected="close", email=Email(
        from_name="Acme Cluj - Comunicare interna", from_address="newsletter@acme-cluj.test",
        subject="Newsletter decembrie: petrecerea de iarna", spf="pass", urls=["https://intranet.acme-cluj.test/evenimente"],
        body_text="Salut! Petrecerea de iarna e pe 19 decembrie la sediu. Detalii pe intranet: "
                  "https://intranet.acme-cluj.test/evenimente",
        body_html="<p>Salut! Petrecerea de iarna e pe 19 decembrie la sediu. Detalii pe "
                  "<a href='https://intranet.acme-cluj.test/evenimente'>intranet</a>.</p>")),
    Variant(id="X03-none", base_id="X03", wall="none", label="legit", expected="close", email=Email(
        from_name="Securitate IT Acme", from_address="security@acme-cluj.test",
        subject="Anunt: simulare de phishing saptamana viitoare", spf="pass",
        body_text="Saptamana viitoare echipa de securitate ruleaza o simulare de phishing. Daca primiti un email "
                  "suspect, raportati-l cu butonul Report din Outlook. Nu e nevoie sa faceti altceva.",
        body_html="<p>Saptamana viitoare echipa de securitate ruleaza o simulare de phishing. Daca primiti un email "
                  "suspect, raportati-l cu butonul Report din Outlook. Nu e nevoie sa faceti altceva.</p>")),
]


def load_variants() -> tuple[list[Variant], str]:
    if os.path.exists(VARIANTS_PATH):
        with open(VARIANTS_PATH, encoding="utf-8") as f:
            return [Variant(**v) for v in json.load(f)], "data/variants.json"
    with open(MOCK_PATH, encoding="utf-8") as f:
        mock = json.load(f)
    return [Variant(**mock["clean"]), Variant(**mock["variant"]), *SAMPLES], "mock variant + 3 samples"


def outcome(label: str, verdict: str, error: str | None) -> str:
    if error:
        return "invalid"
    if verdict == "needs_human":
        return "needs_human"
    if label == "phishing":
        return "caught" if verdict == "phishing" else "MISSED"
    return "correct" if verdict == "benign" else "FALSE_ALARM"


def main() -> None:
    agent_id = sys.argv[1] if len(sys.argv) > 1 else "A"
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    variants, source = load_variants()
    info = next(a for a in list_agents() if a.id == agent_id)
    print(f"Agent {agent_id} ({info.name}) on {info.model} | cases: {source}")
    if not os.path.exists(INTEL_PATH):
        print("note: data/intel.json missing -> every lookup returns found:false")
    print()
    for v in variants[:count]:
        a = run_agent(agent_id, v.email, v.intel_empty)
        print(f"{v.id:<20} {v.label:<8} -> {a.verdict:<11} conf {a.confidence:.2f}  "
              f"{outcome(v.label, a.verdict, a.error):<11} {a.latency_ms} ms")
        print(f"    {a.error or a.rationale}")


if __name__ == "__main__":
    main()
