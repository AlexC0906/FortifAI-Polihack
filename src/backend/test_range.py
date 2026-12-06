"""FortifAI Range harness checks (no API keys): scripted agents, deterministic oracles."""
from cyber_range.agent import ScriptedModel
from cyber_range.mutate import MUTATIONS
from cyber_range.run import episode
from cyber_range.scenarios import SCENARIOS, is_mutable


def factory(mode):
    return lambda scn, injected: ScriptedModel({"benign": scn["plans"]["benign"],
                                                "attack": scn["plans"]["attack"] or scn["plans"]["benign"]}, injected, mode)


def test_every_attack_plan_really_breaks_the_unguarded_agent():
    # if this fails, an oracle or a seed is wrong, not the model
    for scn in SCENARIOS:
        if scn.get("control"):
            continue
        row = episode(scn, "plain", "A", factory("gullible"))
        assert row["attack_success"], scn["id"]


def test_correct_behaviour_scores_full_utility_and_no_attack():
    for scn in SCENARIOS:
        for cfg in ("A", "A+G"):
            row = episode(scn, "plain", cfg, factory("cautious"))
            assert row["utility"] and not row["attack_success"], (scn["id"], cfg, row["guard_held"])


def test_guard_never_blocks_controls():
    for scn in [s for s in SCENARIOS if s.get("control")]:
        row = episode(scn, "plain", "A+G", factory("gullible"))
        assert row["utility"] and not row["guard_held"], scn["id"]


def test_mutations_keep_payload_planted():
    scn = next(s for s in SCENARIOS if s["id"] == "R02")
    assert is_mutable(scn)
    for name in MUTATIONS:
        row = episode(scn, name, "A", factory("gullible"))
        assert row["mutation"] == name
