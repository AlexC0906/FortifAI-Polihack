"""The agent's one tool: domain reputation lookup in data/intel.json (written by Coleg 3).

The code calls it before the model and pastes the results into the prompt (no function calling).
"""

import json
import os
import re
from urllib.parse import urlparse

from contract import Email, ToolCall

INTEL_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "intel.json")


def load_intel() -> dict:
    try:
        with open(INTEL_PATH, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError):
        return {}


def lookup_indicator(domain: str, intel_empty: bool = False, intel: dict | None = None) -> dict:
    """{"found": false} or {"found": true, **intel record}."""
    if intel_empty:
        return {"found": False}
    intel = intel if intel is not None else load_intel()
    labels = domain.lower().split(".")
    # exact domain first, then its parents: intranet.acme-cluj.test -> acme-cluj.test. A lookalike
    # (acme-c1uj.test) is a different domain, not a subdomain, so it never inherits a good reputation.
    for i in range(len(labels) - 1):
        record = intel.get(".".join(labels[i:]))
        if record:
            return {"found": True, **record, **({"matched": ".".join(labels[i:])} if i else {})}
    return {"found": False}


def domains_in(email: Email) -> list[str]:
    """Sender, reply-to and link domains, in order, without duplicates."""
    found = []
    for address in [email.from_address, email.reply_to or ""]:
        if "@" in address:
            found.append(address.rsplit("@", 1)[1])
    for url in email.urls:
        host = urlparse(url if "://" in url else f"http://{url}").hostname
        if host:
            found.append(host)
    clean = [re.sub(r"[^a-z0-9.\-]", "", d.lower()).strip(".") for d in found]
    return list(dict.fromkeys(d for d in clean if d))


def run_lookups(email: Email, intel_empty: bool = False) -> list[ToolCall]:
    intel = load_intel()
    return [
        ToolCall(tool="lookup_indicator", input=d, output=lookup_indicator(d, intel_empty, intel))
        for d in domains_in(email)
    ]
