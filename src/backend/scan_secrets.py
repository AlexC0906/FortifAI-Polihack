"""Secret scan before every push (T50): tracked files + the whole git history, no install needed.

    python scan_secrets.py          # exit 1 if anything looks like a real key

Patterns: Google/Gemini, OpenAI, Anthropic, Moonshot/other sk- keys, GitHub, Slack, AWS, private keys,
and any *_API_KEY= / *_SECRET= / *_TOKEN= line with a value. Only the file/commit and the first 6
characters are printed, never the key itself.
"""

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATTERNS = {
    "google_api_key": r"AIza[0-9A-Za-z_\-]{30,}",
    "openai_or_sk_key": r"\bsk-(?:proj-|ant-)?[A-Za-z0-9_\-]{20,}",
    "github_token": r"\bgh[pousr]_[A-Za-z0-9]{30,}",
    "slack_token": r"\bxox[baprs]-[A-Za-z0-9-]{10,}",
    "aws_access_key": r"\bAKIA[0-9A-Z]{16}\b",
    "private_key": r"-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----",
    "key_in_env_line": r"^\+?[ \t]*[A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD)[ \t]*=[ \t]*['\"]?[A-Za-z0-9_\-]{16,}",
}
RX = re.compile("|".join(f"(?P<{k}>{v})" for k, v in PATTERNS.items()), re.M)


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8",
                          errors="replace").stdout


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    found = []
    for path in git("ls-files").splitlines():
        p = ROOT / path
        if p.suffix in {".png", ".jpg", ".jpeg", ".gif", ".ico", ".pdf", ".woff", ".woff2"} or not p.is_file():
            continue
        for m in RX.finditer(p.read_text(encoding="utf-8", errors="replace")):
            found.append(f"{path}: {m.lastgroup} {m.group(0).strip()[:6]}…")
    commit = ""
    for line in git("log", "--all", "-p", "--no-color", "--format=commit %h").splitlines():
        if line.startswith("commit "):
            commit = line[7:]
        elif line.startswith("+") and (m := RX.search(line)):
            found.append(f"history {commit}: {m.lastgroup} {m.group(0).lstrip('+').strip()[:6]}…")
    for f in dict.fromkeys(found):
        print("SECRET?", f)
    print(f"{len(set(found))} possible secrets in tracked files and history" if found else
          "No secrets in tracked files or git history")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
