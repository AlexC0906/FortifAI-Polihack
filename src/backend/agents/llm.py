"""Model access through LangChain, so any provider works.

A model is one string "provider:model", e.g.
  google_genai:gemini-2.5-flash   (pip install langchain-google-genai, key GOOGLE_API_KEY or GEMINI_API_KEY)
  openai:gpt-4.1-mini             (pip install langchain-openai, key OPENAI_API_KEY)
  anthropic:claude-haiku-5-5      (pip install langchain-anthropic, key ANTHROPIC_API_KEY)
  ollama:llama3.1                 (pip install langchain-ollama, local, no key)
  moonshot:kimi-k3                (OpenAI-compatible, uses langchain-openai, key MOONSHOT_API_KEY)
"""

import os
import time
import warnings
from functools import lru_cache

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

# langchain-google-genai reads GOOGLE_API_KEY; the team .env uses GEMINI_API_KEY.
if os.getenv("GEMINI_API_KEY") and not os.getenv("GOOGLE_API_KEY"):
    os.environ["GOOGLE_API_KEY"] = os.environ["GEMINI_API_KEY"]

# Some models (e.g. newer Gemini) ignore temperature and warn on every call.
warnings.filterwarnings("ignore", message=".*sampling parameter.*")

RETRIES = 2
PAUSE_SECONDS = 3


def model_spec(env_name: str) -> str:
    """Read MODEL_A / MODEL_B from .env ("provider:model")."""
    return os.getenv(env_name, "").strip()


TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0"))

# Providers that speak the OpenAI API:
# "prefix": (base URL env, default URL, key env, fixed temperature or None)
OPENAI_COMPATIBLE = {
    "moonshot": ("MOONSHOT_BASE_URL", "https://api.moonshot.ai/v1", "MOONSHOT_API_KEY", 1.0),  # Kimi K3 accepts only 1
}


# Models that rejected our temperature once: from then on we call them without it.
_NO_TEMPERATURE: set[str] = set()


@lru_cache(maxsize=None)
def _chat_model(spec: str, with_temperature: bool = True):
    provider, _, model = spec.partition(":")
    extra = {}
    if provider in OPENAI_COMPATIBLE:
        url_env, default_url, key_env, fixed_temperature = OPENAI_COMPATIBLE[provider]
        extra = {"base_url": os.getenv(url_env, default_url), "api_key": os.getenv(key_env)}
        spec = f"openai:{model}"
        temperature = TEMPERATURE if fixed_temperature is None else fixed_temperature
    else:
        temperature = TEMPERATURE
    if with_temperature:
        extra["temperature"] = temperature
    return init_chat_model(spec, **extra)


def call_model(spec: str, system: str, user: str) -> tuple[str, dict]:
    """Return (raw text, token usage). Retries RETRIES times with a pause, then raises."""
    if not spec:
        raise RuntimeError("model not set: put MODEL_A / MODEL_B in src/backend/.env as provider:model")
    last_error, tries = None, 0
    while tries <= RETRIES:
        tries += 1
        with_temperature = spec not in _NO_TEMPERATURE
        try:
            model = _chat_model(spec, with_temperature)
            reply = model.invoke([("system", system), ("human", user)])
            return _text_of(reply.content), dict(reply.usage_metadata or {})
        except Exception as e:  # network, rate limit, provider error
            last_error = e
            # this request carried a temperature the model refuses (parallel calls may all hit this once)
            if with_temperature and "temperature" in str(e).lower():
                _NO_TEMPERATURE.add(spec)   # model refuses temperature: retry at once without it
                tries -= 1
                continue
            if _permanent(e):
                break
            if tries <= RETRIES:
                time.sleep(PAUSE_SECONDS * tries)
    raise RuntimeError(f"model call failed after {tries} tries: {last_error}")


def _permanent(error: Exception) -> bool:
    """Wrong model name or bad key: retrying won't help."""
    text = str(error).lower()
    return any(s in text for s in ("not_found", "404", "400", "401", "403", "api key", "api_key", "permission"))


def _text_of(content) -> str:
    """Some providers return a list of content blocks instead of a string."""
    if isinstance(content, str):
        return content
    parts = []
    for block in content:
        if isinstance(block, str):
            parts.append(block)
        elif isinstance(block, dict) and block.get("type") == "text":
            parts.append(block.get("text", ""))
    return "".join(parts)
