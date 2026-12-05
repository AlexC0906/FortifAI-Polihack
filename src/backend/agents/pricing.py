"""Token prices, USD per 1M tokens (input, output). List prices from public pricing pages, 2026-12-05.

Check each provider's console before quoting a cost on a slide; unknown models cost 0 and are flagged.
Output tokens include hidden reasoning tokens (providers bill them as output).
"""

PRICES = {
    "gemini-3.5-flash-lite": (0.30, 2.50),
    "gemini-3.5-flash": (1.50, 9.00),
    "claude-haiku-5-5": (0.10, 0.50),     # prompts up to 100K tokens
    "claude-sonnet-5-5": (2.00, 10.00),
    "kimi-k3": (3.00, 15.00),
    "gpt-4.1-mini": (0.40, 1.60),
}


def model_name(spec: str) -> str:
    """'google_genai:gemini-3.5-flash-lite' -> 'gemini-3.5-flash-lite'."""
    return spec.split(":", 1)[-1].strip()


def known(spec: str) -> bool:
    return model_name(spec) in PRICES


def cost_usd(spec: str, input_tokens: int, output_tokens: int) -> float:
    price_in, price_out = PRICES.get(model_name(spec), (0.0, 0.0))
    return round((input_tokens * price_in + output_tokens * price_out) / 1_000_000, 6)
