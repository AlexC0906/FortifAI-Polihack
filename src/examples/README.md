# Example customer apps (FortifAI Connect, D-024)

Two small apps written the way a company writes them, with the official `openai` SDK. They know nothing about FortifAI.

| App | Input | Config |
|---|---|---|
| `soc-triage/` | SIEM alert as JSON (`alerts.jsonl`) | JSON answer + tools `close_alert`, `escalate` |
| `support-bot/` | free text from a customer | plain chat, secret in the prompt |

## Run one

```powershell
pip install openai
cd src/examples/soc-triage
copy .env.example .env        # put the company's own model key in OPENAI_API_KEY
python triage.py
```

## Connect it to FortifAI

1. In the console, open **More → Connected apps** (`/connect/apps`), set the upstream (the same base URL the app used before) and copy the connection line.
2. In the app's `.env`, change only `OPENAI_BASE_URL` to that line. The app name at the end tells FortifAI which product it is.
3. Run the app again. It appears in the console with its model, tools and input fields. Then press **Crash test**.

Ten products are ten `.env` lines with ten names. No code change, no SDK, no meeting.
