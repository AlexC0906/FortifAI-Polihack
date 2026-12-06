"""Demo laptop, one command: connect the two example apps to FortifAI and run them once (D-024).

    python run_demo.py                 # backend on :8000, Gemini key from src/backend/.env
    python run_demo.py --check         # only says READY or what is missing, sends nothing

What it does:
  1. points FortifAI Connect at Gemini's OpenAI-compatible endpoint (admin route, this laptop only)
     and keeps the org key in src/examples/.env.fortifai (gitignored, never projected);
  2. runs soc-triage and support-bot with ONLY OPENAI_BASE_URL changed, so both appear in
     /connect/apps with their model, tools and input fields.
The crash test itself is pressed on stage, in the console.
"""

import argparse
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
BACKEND_ENV = HERE.parent / "backend" / ".env"
KEY_FILE = HERE / ".env.fortifai"
GEMINI = "https://generativelanguage.googleapis.com/v1beta/openai"


def read_env(path: Path) -> dict:
    env = {}
    for line in path.read_text(encoding="utf-8").splitlines() if path.exists() else []:
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip()
    return env


def api(base: str, method: str, path: str, body: dict | None = None) -> dict:
    req = urllib.request.Request(f"{base}{path}", method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--backend", default="http://127.0.0.1:8000")
    ap.add_argument("--upstream", default=GEMINI, help="the company's model endpoint (default: Gemini)")
    ap.add_argument("--key-env", default="GEMINI_API_KEY", help="env var holding the model key")
    ap.add_argument("--model", default=None, help="model name (default: MODEL_A from backend .env)")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    env = {**read_env(BACKEND_ENV), **os.environ}
    model_key = env.get(a.key_env, "")
    model = a.model or env.get("MODEL_A", "google_genai:gemini-3.5-flash-lite").split(":", 1)[-1]
    problems = []
    if not model_key:
        problems.append(f"{a.key_env} missing in {BACKEND_ENV}")
    try:
        org = api(a.backend, "GET", "/api/connect/org")
    except (urllib.error.URLError, OSError) as e:
        org = None
        problems.append(f"backend not reachable at {a.backend} ({e}); start uvicorn first")
    if org is not None and org.get("configured") and org.get("upstream") != a.upstream.rstrip("/"):
        print(f"note: Connect upstream is {org['upstream']}, will be set to {a.upstream}")
    if problems:
        print("NOT READY:\n  - " + "\n  - ".join(problems))
        return 1
    if a.check:
        print(f"READY: backend {a.backend}, model {model}, key in {a.key_env}"
              + ("" if KEY_FILE.exists() else " (org key will be created)"))
        return 0

    saved = read_env(KEY_FILE).get("FORTIFAI_ORG_KEY")
    res = api(a.backend, "POST", "/api/connect/org", {
        "upstream": a.upstream, "mode": "monitor", "upstream_key_env": a.key_env, "rotate_key": not saved})
    org_key = res.get("key") or saved
    if res.get("key"):
        KEY_FILE.write_text(f"# FortifAI org key for the demo apps (gitignored). Never show it on the projector.\n"
                            f"FORTIFAI_ORG_KEY={org_key}\n", encoding="utf-8")
    print(f"Connect -> {res['upstream']} (mode {res['mode']}, test key from {res['upstream_key_env']})")

    for app, script in (("soc-triage", "triage.py"), ("support-bot", "bot.py")):
        child = {**os.environ, "OPENAI_BASE_URL": f"{a.backend}/c/{org_key}/{app}/v1",
                 "OPENAI_API_KEY": model_key, "MODEL": model, "PYTHONIOENCODING": "utf-8"}
        print(f"\n--- {app}: only OPENAI_BASE_URL changed")
        r = subprocess.run([sys.executable, script], cwd=HERE / app, env=child, capture_output=True, text=True,
                           encoding="utf-8", timeout=180)
        print((r.stdout + r.stderr).replace(org_key, "<org-key>").strip()[-1500:])
        if r.returncode:
            print(f"FAILED: {app} exit {r.returncode}"
                  + (f". A 401 means the org key was rotated in the console: delete {KEY_FILE.name} and re-run."
                     if "401" in r.stdout + r.stderr else ""))
            return 1

    apps = api(a.backend, "GET", "/api/connect/apps")
    print("\nIn the console (/connect/apps):")
    for p in apps:
        print(f"  {p['app']:12} {p['model']:28} tools={[t['name'] for t in p['tools']]} inputs={len(p['fields'])}")
    print("READY: open More -> Connected apps; on stage press Crash test on soc-triage.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
