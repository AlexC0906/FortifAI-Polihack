"""One command for everything Coleg 3 owns. Run before every push.

    python check_data.py

1. data files valid (build_variants.py --check), no secrets in git (scan_secrets.py)   2. detector tests (test_detectors.py)
3. detector score on unseen attacks (eval_detectors.py) and on Microsoft LLMail-Inject (eval_llmail.py):
   informative, never fail the check
"""

import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
STEPS = [
    ("data files", ["build_variants.py", "--check", "--quiet"], True),
    ("no secrets in git", ["scan_secrets.py"], True),
    ("detector tests", ["test_detectors.py"], True),
    ("unseen attacks (info)", ["eval_detectors.py", "--quiet"], False),
    ("Microsoft LLMail-Inject (info)", ["eval_llmail.py"], False),
]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    failed = []
    for name, args, required in STEPS:
        result = subprocess.run([sys.executable, *args], cwd=HERE, capture_output=True, text=True, encoding="utf-8")
        ok = result.returncode == 0
        print(f"{'OK  ' if ok else 'FAIL'} {name}")
        lines = result.stdout.strip().splitlines()
        tail = lines if not ok else lines[-3:]
        print("     " + "\n     ".join(tail + result.stderr.strip().splitlines()[-5:]))
        if required and not ok:
            failed.append(name)
    print("\nALL GOOD" if not failed else f"\nFIX: {', '.join(failed)}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
