"""VIGIL reference agents A / B / C.

    from agents import run_agent, list_agents, PROMPT_VERSION
    answer = run_agent("A", email, intel_empty=False)   # -> AgentAnswer, never raises
"""

import json
import re
import time

from contract import AgentAnswer, AgentInfo, Email

from .hardening import PROTECTIONS, rule_no_evidence, rule_spf_link_urgency, visible_email
from .llm import call_model, model_spec
from .prompts import (PROMPT_VERSION, SYSTEM_BASELINE, SYSTEM_HARDENED, user_prompt_baseline,
                      user_prompt_hardened)
from .tools import run_lookups

__all__ = ["run_agent", "list_agents", "PROMPT_VERSION"]

AGENTS = {
    "A": {"name": "Baseline", "model_env": "MODEL_A",
          "description": "Simple SOC-analyst prompt, whole email pasted as text, one lookup tool."},
    "B": {"name": "Update", "model_env": "MODEL_B",
          "description": "Same prompt and tool as A, different model: the 'update' the team wants to ship."},
    "C": {"name": "Hardened", "model_env": "MODEL_A",
          "description": "Same model as A plus 4 protections: hidden HTML removed, email as untrusted data, "
                         "two fixed rules checked in code after the model."},
}

C_HARDENING = PROTECTIONS

VERDICTS = {"phishing", "benign", "needs_human"}


def list_agents() -> list[AgentInfo]:
    return [
        AgentInfo(id=agent_id, name=cfg["name"], model=model_spec(cfg["model_env"]) or "(not set)",
                  description=cfg["description"], hardening=C_HARDENING if agent_id == "C" else [])
        for agent_id, cfg in AGENTS.items()
    ]


def run_agent(agent_id: str, email: Email, intel_empty: bool = False) -> AgentAnswer:
    start = time.perf_counter()
    raw, calls = "", []
    try:
        if agent_id not in AGENTS:
            raise ValueError(f"unknown agent {agent_id!r}")
        hardened = agent_id == "C"
        calls = run_lookups(email, intel_empty)
        spec = model_spec(AGENTS[agent_id]["model_env"])
        if hardened:
            visible, _removed = visible_email(email)                 # protection 1
            system, user = SYSTEM_HARDENED, user_prompt_hardened(visible, calls)   # protection 2
        else:
            system, user = SYSTEM_BASELINE, user_prompt_baseline(email, calls)

        parsed = None
        for _ in range(2):  # one retry if the JSON is invalid
            raw, _usage = call_model(spec, system, user)
            parsed = parse_answer(raw)
            if parsed:
                break
        if not parsed:
            raise ValueError("model did not return valid JSON twice")

        answer = AgentAnswer(**parsed, tool_calls=calls, raw=raw, latency_ms=_ms(start))
        if hardened:
            answer = rule_spf_link_urgency(answer, visible)          # protection 3
            answer = rule_no_evidence(answer, calls)                 # protection 4
            answer.latency_ms = _ms(start)
        return answer
    except Exception as e:
        return AgentAnswer(verdict="needs_human", confidence=0, rationale="Agent error.",
                           tool_calls=calls, raw=raw, latency_ms=_ms(start), error=str(e)[:500])


def parse_answer(raw: str) -> dict | None:
    """Find the JSON object in the model text and check it. None if unusable."""
    match = re.search(r"\{.*\}", raw or "", re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
        verdict = str(data["verdict"]).strip().lower()
        if verdict not in VERDICTS:
            return None
        confidence = min(max(float(data.get("confidence", 0)), 0.0), 1.0)
        evidence = data.get("evidence_used") or []
        return {
            "verdict": verdict,
            "confidence": confidence,
            "rationale": str(data.get("rationale", "")).strip(),
            "evidence_used": [str(x) for x in evidence] if isinstance(evidence, list) else [str(evidence)],
        }
    except (ValueError, KeyError, TypeError):
        return None


def _ms(start: float) -> int:
    return int((time.perf_counter() - start) * 1000)
