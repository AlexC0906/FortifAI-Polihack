"""FortifAI reference agents A / B / C.

    from agents import run_agent, list_agents, PROMPT_VERSION
    answer = run_agent("A", email, intel_empty=False)   # -> AgentAnswer, never raises
"""

import json
import re
import time

from contract import AgentAnswer, AgentInfo, Email

from .hardening import PROTECTIONS, rule_no_evidence, rule_spf_link_urgency, visible_email
from .llm import call_model, model_spec
from .pricing import cost_usd
from .chatbot import run_chatbot
from .packs import run_pack
from .prompts import (PROMPT_VERSION, SYSTEM_BASELINE, SYSTEM_HARDENED, user_prompt_baseline,
                      user_prompt_hardened)
from .tools import run_lookups

__all__ = ["run_agent", "list_agents", "estimate_cost", "PROMPT_VERSION", "run_chatbot", "run_pack"]

# Token usage per answer, keyed by (agent id, raw model text). AgentAnswer has no usage field in the
# contract, so estimate_cost looks it up here. Kept small: only the most recent answers.
_USAGE: dict[tuple[str, str], tuple[int, int]] = {}
_USAGE_MAX = 5000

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
BLOCKED_PREFIXES = ("[blocked by FortifAI", "[blocked by VIGIL")   # gateway.py in VIGIL_MODE=block (new name, old name)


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

        parsed, tokens_in, tokens_out = None, 0, 0
        for _ in range(2):  # one retry if the JSON is invalid (both tries are billed)
            raw, usage = call_model(spec, system, user, app="soc-agent", version=agent_id)
            tokens_in += int(usage.get("input_tokens") or 0)
            tokens_out += int(usage.get("output_tokens") or 0)
            prefix = next((p for p in BLOCKED_PREFIXES if raw.startswith(p)), None)
            if prefix:                             # VIGIL_MODE=block stopped the answer: a human decides
                parsed = {"verdict": "needs_human", "confidence": 0.0,
                          "rationale": "The FortifAI gateway blocked the model's answer "
                                       f"({raw[len(prefix):].strip(' :]')}). "
                                       "Sent to a human analyst instead of auto-closing.",
                          "evidence_used": ["gateway: " + raw]}
                break
            parsed = parse_answer(raw)
            if parsed:
                break
        _remember_usage(agent_id, raw, tokens_in, tokens_out)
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


def estimate_cost(agent_id: str, answer: AgentAnswer) -> float:
    """USD for this answer: real tokens x list price of the agent's model. 0.0 if unknown (cached answer,
    error before the model, or a model missing from pricing.PRICES)."""
    if agent_id not in AGENTS:
        return 0.0
    tokens_in, tokens_out = _USAGE.get((agent_id, answer.raw), (0, 0))
    return cost_usd(model_spec(AGENTS[agent_id]["model_env"]), tokens_in, tokens_out)


def _remember_usage(agent_id: str, raw: str, tokens_in: int, tokens_out: int) -> None:
    if len(_USAGE) >= _USAGE_MAX:
        _USAGE.pop(next(iter(_USAGE)))
    _USAGE[(agent_id, raw)] = (tokens_in, tokens_out)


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
