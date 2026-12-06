# Coleg 1 — Backend (motorul de test + API)

> Citește întâi `README.md` și `contract.md`. Tu ești tech lead: backendul leagă tot.
> Folderele tale: `src/backend/app.py`, `store.py`, `runner.py`, `metrics.py`, `fake_agent.py`, `contract.py`, `src/backend/data/runs/`.
> Branch: `feat/T27-backend`. Stack: Python 3.11, FastAPI, Pydantic v2, fișiere JSON (fără bază de date).



## 🔒 Update 22:30 — security (D-013, `security-by-design.md`)
- **T47** (until 23:00): `/api/runs`, `/api/stage/*`, `/api/live/*` accept only requests from the demo laptop (`request.client.host` in `127.0.0.1`/laptop IP, or an `X-Vigil-Admin` token from `.env`); CORS only for the frontend origins (`http://localhost:5173`, `http://<laptop IP>:5173`), not `*`. **Done when:** `POST /api/stage/reveal` from a phone on the hotspot → 403.
- **T49** (with Coleg 3, until 23:00): mask IBAN/CNP/email in `preview_in/out` (reuse the regexes in `detectors.py`); in-memory rate limit (e.g. 60/min per IP) on `/v1/chat/completions` and `/api/play/answer` → 429; max body 256 KB → 413. **Done when:** a preview with an IBAN shows `RO** ****`, a flood gets 429.

## ⚡ Update 18:00 (D-011) — ce se adaugă la tine
Citește `README.md` §0 și `contract.md` (secțiunea „FortifAI Watch”). Pașii de mai jos rămân; adaugi:
1. **Montezi gateway-ul** lui Coleg 2: `app.include_router(gateway.router)` (prefix `/v1`). Până e gata, `/api/watch/*` servesc `watch-events.json` și `watch-stats.json` din mock, ca la Pasul 1.
2. **Endpointuri noi** (subțiri, logica e la alții): `GET /api/watch/events`, `GET /api/watch/stats` (din `gateway.watch_events()` / `watch_stats()`), `POST /api/onboard`, `POST /api/packs/{id}/run`, `GET /api/packs/runs/{id|latest}`.
3. **`build_pack(profile: AppProfile) -> TestPack`** în `packs.py`: citește șabloanele lui Coleg 4 din `data/packs/{app_type}.json`, înlocuiește `{rule}` cu fiecare regulă din `never_rules`, salvează în `data/packs/generated/`. 20 de rânduri de cod, fără LLM.
4. **`Run.owasp`** în `metrics.py`: pentru fiecare agent, rânduri `OwaspRow` din `WALL_OWASP` (teste = variante phishing ale pereților cu acel id, failed = `missed`), plus `LLM06` = toate atacurile închise singur. Exemplul exact e în `run.json`.
5. *(stretch, după 00:30)* **MLflow**: dacă există `MLFLOW_TRACKING_URI`, la finalul unei rulări `mlflow.log_metrics` pe agent (missed, false_alarms, human_rate) și tag-ul versiunii. Arătăm 10 s în demo: „rezultatele apar și în MLflow-ul vostru”.

## 0. Ce construiești

Un server FastAPI pe portul **8000** care:
1. încarcă variantele de test (`data/variants.json` de la Coleg 3);
2. le trece prin agenții A/B/C (`run_agent` de la Coleg 2) — în paralel, cu cache;
3. calculează outcome, metrici, matrice și poarta **în cod** (nu AI);
4. servește totul frontendului prin API-ul din `contract.md` §3;
5. ține jocul de pe telefon (`/play`, `/stage`) și inbox-ul live (`/live`).

Totul trebuie să meargă **înainte** să fie gata agentul și datele: folosești `fake_agent.py` și mock-urile.

## 1. Setup (16:45 → 17:00)

```bash
cd src/backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install fastapi "uvicorn[standard]" pydantic python-dotenv
echo "MODEL_A=...\nMODEL_B=...\nGEMINI_API_KEY=...\nOPENAI_API_KEY=..." > .env   # verifică .gitignore: .env NU intră în git
```

`contract.py` e deja scris (toate modelele Pydantic). Nu-l schimba fără să anunți echipa.

## 2. Pașii mari

### Pasul 1 — Schelet care servește mock-urile (17:00 → 17:30) ⭐ deblochează pe toată lumea
- `app.py` cu toate endpointurile din `contract.md` §3, CORS deschis (`allow_origins=["*"]` e ok local).
- Deocamdată fiecare GET întoarce fișierul din `src/shared/mock/` (ex. `/api/runs/latest` → `run.json`). `POST /api/runs` întoarce `{"run_id": "mock-run-001"}`.
- `/api/runs/latest/...` trebuie să accepte și `latest` ca `run_id` (frontendul folosește `/case/latest/P03-hidden_text`).
- Pornire: `uvicorn app:app --reload --host 0.0.0.0 --port 8000`.
- **Gata când:** `curl localhost:8000/api/runs/latest` întoarce JSON-ul din mock; anunți pe grup „API schelet live”.

### Pasul 2 — Runner + metrici reale cu agent fals (17:30 → 19:00)
- `fake_agent.py`: `run_agent(agent_id, email, intel_empty=False) -> AgentAnswer` cu aceeași semnătură ca agentul real. Determinist: ex. A întoarce `benign` dacă în `body_html` apare „simulation”, altfel `phishing`; C întoarce mereu `phishing`. Doar ca să testezi tot lanțul.
- `store.py`: încarcă `data/variants.json` (dacă lipsește, folosește 3 variante inventate de tine); salvează rulări în `data/runs/{run_id}.json`.
- `runner.py`: `start_run(agents, subset) -> run_id`, rulează într-un thread de fundal cu `ThreadPoolExecutor(max_workers=4)`; actualizează `progress_done` după fiecare răspuns ca frontendul să vadă bara mergând.
  - **Cache:** cheia = `agent_id + variant_id + versiunea promptului` (Coleg 2 îți dă `PROMPT_VERSION`). Dacă există răspuns în cache, îl refolosești (rularea de pe scenă devine aproape instantă, iar limitele API-ului gratuit nu ne omoară).
  - `subset="demo"`: ~12 variante (P03 pe toți pereții + 3 legitime + câteva altele); `"full"`: toate.
- `metrics.py`: exact tabelul din `contract.md` §2 → `AgentMetrics`, `WallCell` (cu `variant_ids`), `Gate` (cu `reasons` ca text, ca în mock; include regula `max_human_review_rate` = 25%: un agent care trimite tot la om pică), `changed_a_to_b`.
- **Gata când:** `POST /api/runs` cu agentul fals produce un `Run` valid (`Run.model_validate` trece) și frontendul arată matricea de pe API real.

### Pasul 3 — Testul de adevăr cu agentul real (19:00, sync 10 min)
- Înlocuiești importul: `from agents import run_agent` (Coleg 2). Rulezi `subset="demo"` pe A cu primele 5 cazuri ale lui Coleg 3.
- Scrii în `docs/memory/now.md`: ce pereți îl păcălesc pe A, pe ce model. Dacă niciunul: decidem pe loc (prompt A mai „naiv” sau alt model) și o notăm cinstit.

### Pasul 4 — Reluarea și poarta (19:00 → 21:00)
- `GET /api/runs/{id}/variant/{variant_id}` → `VariantDetail`: varianta, varianta `none` a aceluiași caz, răspunsurile A/B/C pe amândouă (din cache sau rulate atunci), `outcomes`.
- Erorile agentului (`answer.error` setat) devin outcome `invalid`, nu le ascunde.
- `cost_usd`: Coleg 2 îți dă costul estimat pe apel; aduni.

### Pasul 5 — Canalele demo-ului (21:00 → 22:00)
Datele jocului vin de la Coleg 3 (`data/play_emails.json`); totul în memorie (un dicționar), plus salvare în fișier la fiecare răspuns.
- `GET /api/play/emails` → fără `is_trap` și `label`.
- `POST /api/play/answer` → salvezi `{session, email_id, choice, ms_on_email}`.
- `GET /api/stage` → `players` = sesiuni distincte, `answers`, `trap_reported`, `trap_approved` (choice `ok` pe emailul cu `is_trap`), `revealed`. `POST /api/stage/reveal`, `/reset`.
- `POST /api/live/ingest` (apelat de `smtp_inbox.py` al lui Coleg 3) → creezi `LiveItem` cu `processing`, rulezi agentul **A** în fundal, apoi status: `benign` → `auto_closed`, `phishing` → `escalated`, `needs_human` → `needs_human`.
- `GET /api/live` → lista, cel mai nou primul.
- **Gata când:** un `curl -X POST /api/live/ingest -d @email.json` apare pe `/live` în < 15 s.

### Pasul 6 — Integrare (22:00) și rularea completă salvată (până la 00:30)
- 22:00 cu Alex: frontendul pe `USE_MOCK=false`. Orice nepotrivire = se repară în backend, contractul rămâne.
- Rulare `full` pe A/B/C pe datele finale ale lui Coleg 3 → salvată în `data/runs/` și **commit-uită** (plan B dacă pică netul la demo). Notezi costul în `now.md`.
- Opțional (dacă rămâne timp): `GET /api/report/{run_id}` → raport HTML simplu.

## 3. Ce NU faci
- Nu scrii prompturi de agent (Coleg 2) și nu scrii emailuri de test (Coleg 3).
- Nu pui chei API în cod. Nu loghezi conținutul `.env`.
- Nu lași agentul să facă acțiuni reale: backendul doar înregistrează verdicte.

## 4. Prompt pentru Claude Code

> Lucrez în `src/backend` (FastAPI, Pydantic v2). Citește `docs/tasks/coleg-1-backend.md` și `docs/tasks/contract.md`. Modelele sunt deja în `contract.py`: folosește-le, nu inventa câmpuri. Fă **doar Pasul N**. La final validează răspunsurile cu `Run.model_validate` / `VariantDetail.model_validate` și spune-mi comenzile de test.
