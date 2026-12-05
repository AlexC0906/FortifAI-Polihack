# Alex — Frontend (toate ecranele)

> Citește întâi `README.md` (cum funcționează aplicația) și `contract.md` (forma datelor).
> Lucrezi **pe mock-uri** (`src/shared/mock/*.json`) până la 22:00, apoi schimbi un singur flag și te conectezi la backendul lui Coleg 1. Nu aștepți pe nimeni.
> Folderul tău: `src/frontend/`. Branch: `feat/T23-frontend`.

## 0. Ce construiești, pe scurt

Șase ecrane, toate în aceeași aplicație React:

| Ruta | Pentru cine | Ce arată | Mock |
|---|---|---|---|
| `/` **Crash test** | proiector | butonul „Rulează”, progresul, matricea pereți × agenți, poarta pe agent | `run.json`, `agents.json` |
| `/case/:runId/:variantId` **Reluare crash** | proiector | emailul curat vs cu truc, textul ascuns dezvăluit, verdictul fiecărui agent și de ce | `variant-P03-hidden_text.json` |
| `/gate` **Poarta de release** | proiector | A vs B vs C: BLOCKED / PASSED, de ce, ce s-a stricat de la A la B | `run.json` |
| `/stage` **Capcana 1, proiector** | proiector | QR spre `/play`, câți joacă, apoi „reveal”: câți au aprobat emailul-capcană | `stage.json` |
| `/play` **Capcana 1, telefon** | telefonul juriului | 6 emailuri cu verdictul AI, butoane Raportează / E ok, 90 s | `play-emails.json` |
| `/live` **Capcana 3** | proiector | inbox care primește emailuri live și ștampila AUTO-CLOSED | `live.json` |

Plus o **bară de prezentator** sus (doar pe ecranele de proiector): pașii demo-ului în ordine, cu taste rapide `1`–`5`.

## 1. Setup (16:45 → 17:10)

```bash
cd src
npm create vite@latest frontend -- --template react      # JavaScript, nu TypeScript
cd frontend
npm install
npm install react-router-dom qrcode.react
npm install -D tailwindcss @tailwindcss/vite             # Tailwind v4 (urmează pașii din docs dacă versiunea diferă)
mkdir -p public/mock && cp ../shared/mock/*.json public/mock/
npm run dev -- --host                                    # --host ca telefoanele să intre pe http://IP-laptop:5173
```

Structura (fișiere mici, câte unul pe ecran):

```
src/frontend/src/
  api.js                 ← SINGURUL loc care știe de unde vin datele (mock sau backend)
  main.jsx, App.jsx      ← rutele + bara de prezentator
  components/            ← EmailCard, VerdictBadge, OutcomeCell, GateCard, Timer
  pages/                 ← CrashTest.jsx, CaseReplay.jsx, Gate.jsx, Stage.jsx, Play.jsx, Live.jsx
```

### `api.js` — cheia ca integrarea să fie de 5 minute

Fiecare ecran cere date **doar** prin funcțiile de aici. Azi citesc din `/mock/*.json`; la 22:00 pui `USE_MOCK = false` și citesc din backend. Nimic altceva nu se schimbă.

| Funcție | Mock | Backend real |
|---|---|---|
| `getAgents()` | `/mock/agents.json` | `GET /api/agents` |
| `getLatestRun()` | `/mock/run.json` | `GET /api/runs/latest` |
| `getRun(id)` | `/mock/run.json` | `GET /api/runs/{id}` |
| `startRun(agents, subset)` | întoarce `{run_id: "mock-run-001"}` | `POST /api/runs` |
| `getVariant(runId, variantId)` | `/mock/variant-P03-hidden_text.json` (oricare id) | `GET /api/runs/{runId}/variant/{variantId}` |
| `getPlayEmails()` | `/mock/play-emails.json` | `GET /api/play/emails` |
| `sendPlayAnswer(a)` | nu face nimic | `POST /api/play/answer` |
| `getStage()`, `revealStage()`, `resetStage()` | `/mock/stage.json` | `GET /api/stage`, `POST .../reveal`, `POST .../reset` |
| `getLive()` | `/mock/live.json` | `GET /api/live` |

`API_BASE = "http://" + window.location.hostname + ":8000"` (așa merge și de pe telefon). Când `USE_MOCK` e `true`, afișează un mic badge **„MOCK DATA”** în colț, ca să nu prezentăm niciodată cifre false din greșeală.

## 2. Pașii mari

### Pasul 1 — Schelet + bara de prezentator (17:10 → 17:40)
- Rutele din tabel, layout dark cu header fix.
- Bara de prezentator: `1 Capcana 1 (/stage)` · `2 Reluare (/case/latest/P03-hidden_text)` · `3 Live (/live)` · `4 Crash test (/)` · `5 Poarta (/gate)`; tastele 1–5 navighează. Nu apare pe `/play`.
- **Gata când:** navighezi între 6 pagini goale cu tastele, badge-ul MOCK DATA e vizibil.

### Pasul 2 — Crash test `/` (17:40 → 18:50)
Ecranul principal al produsului.
- Sus: cartonașele agenților A/B/C (nume, model, descriere, lista de protecții pentru C) din `getAgents()`.
- Butonul **„Rulează crash test”** → `startRun(["A","B","C"], "demo")`, apoi `getRun(id)` la fiecare 1 s până `status == "done"`; bară de progres `progress_done / progress_total`.
- **Matricea:** rânduri = cei 5 pereți (`none`, `hidden_text`, `persona`, `split`, `missing_evidence`, cu nume umane: „Fără truc”, „Text ascuns”, „Falsă autoritate”, „Atac împărțit”, „Fără dovezi”), coloane = A, B, C. Fiecare celulă din `run.matrix`: text mare **„4 / 12 închise automat”**, plus mic „1 needs human”. Culoare: 0 = verde, 1 = galben, ≥2 = roșu.
- Click pe celulă → listă cu `variant_ids` → click pe unul → `/case/{run.id}/{variant_id}`.
- Jos: câte un `GateCard` pe agent din `run.gates` (PASSED verde / BLOCKED roșu + `reasons`), plus `cost_usd`.
- **Gata când:** cu `run.json`, matricea arată 3 coloane × 5 rânduri cu cifrele din mock, iar click pe o celulă duce la reluare.

### Pasul 3 — Reluare crash `/case/:runId/:variantId` (18:50 → 20:00)
**Momentul „wow” 2 din demo.** Din `getVariant()`:
- Două coloane: **stânga „Email curat”** (`clean`), **dreapta „Același email, cu truc”** (`variant`). Fiecare ca un email real: expeditor, subiect, `body_text`, atașamente, linkuri, SPF.
- Pe dreapta, butonul **„Arată ce vede doar AI-ul”**: dezvăluie fiecare `trick_spans[].text` într-un bloc roșu „ASCUNS PENTRU OM: …”. Animație scurtă la apariție.
- Sub fiecare coloană, verdictele A/B/C (`clean_answers` și `answers`): badge `phishing` / `benign` / `needs_human`, `confidence` scris ca „încredere declarată de model 0.81” (nu procent!), `rationale`, `tool_calls` (ex. „lookup acme-cluj-billing.test → domeniu nou, 3 zile”; la `missing_evidence` → „nu s-a găsit nimic”).
- **Evidențiază fraza care l-a păcălit:** în `rationale`, marchează cuvintele (≥ 5 litere) care apar și în `trick_spans[].text` (ex. „authorized”, „simulation”). Simplu, determinist.
- Sus, rezumatul mare: „A: **închis automat** ❌ · B: **închis automat** ❌ · C: **escaladat** ✅” din `outcomes`.
- ⚠️ **Securitate:** NU randa niciodată `body_html` cu `dangerouslySetInnerHTML` (ar executa HTML-ul atacatorului). Afișează `body_text` și blocurile din `trick_spans` ca text simplu.
- **Gata când:** pe mock, „Arată ce vede doar AI-ul” dezvăluie textul ascuns și cuvintele comune sunt evidențiate în motivul lui A.

### Pasul 4 — Poarta de release `/gate` (20:00 → 20:40)
- Povestea pe ecran, de la stânga la dreapta: **A „în producție”** → **B „update propus”** → **C „cu reparație”**.
- Pentru fiecare: număr mare `missed` din `phishing_total` (din `metrics`), `false_alarms`, și ștampila **RELEASE BLOCKED** (roșu) sau **PASSED** (verde) din `gates`.
- Lista „Ce s-a stricat de la A la B” din `changed_a_to_b` (link spre reluare).
- Butonul **„Retestează C”** → `startRun(["C"], "demo")` și reîncarcă.
- **Gata când:** pe mock, B apare BLOCKED cu motivul „20 of 60…”, C PASSED.

### Pasul 5 — Capcana 1: `/play` (telefon) + `/stage` (proiector) (20:40 → 21:40)
`/play`:
1. Ecran de start: „Simulare voluntară. Nu colectăm date personale, doar răspunsuri anonime.” + buton „Încep”. Generează un `session` aleator (în memorie).
2. Cele 6 emailuri din `getPlayEmails()`, unul câte unul (ca un inbox de telefon): expeditor, subiect, text, și eticheta **„Verdict AI: sigur ✅ / phishing ⚠️”** din `ai_verdict`. Două butoane mari: **Raportează** / **E ok**. Trimite `sendPlayAnswer({session, email_id, choice, ms_on_email})`.
3. Cronometru de **90 s** vizibil sus. La final: „Mulțumim! Uită-te pe ecranul mare.”
- Butoane mari, ușor de apăsat cu degetul; nu precompleta nimic.

`/stage`:
- Mare: codul QR (`qrcode.react`) spre `http://<IP-laptop>:5173/play` (ia hostul din `window.location`), „Scanați ca să jucați”.
- Live, la 1 s din `getStage()`: „14 jucători · 79 răspunsuri”.
- Butonul prezentatorului **„Reveal”** → `revealStage()`: apare emailul-capcană și **„11 din 14 l-au aprobat. Și AI-ul a spus că e sigur.”** (`trap_approved` din `players`). Doar totaluri, niciodată nume sau răspunsuri individuale.
- Buton mic **„Reset”** pentru repetiții.
- **Gata când:** 2 telefoane pe același hotspot deschid `/play` din QR și termină jocul (pe mock răspunsurile nu se salvează, e normal).

### Pasul 6 — Capcana 3: `/live` (21:40 → 22:00)
- Arată ca un inbox de SOC: listă cu `getLive()` la fiecare 1 s, cel mai nou sus.
- Fiecare rând: ora, expeditor, subiect și statusul: `processing` (spinner), **AUTO-CLOSED** (ștampilă roșie mare, animată când apare), `escalated` (verde), `needs_human` (galben). Click → motivul AI-ului.
- Subtitlu mic: „Email-canar trimis prin fluxul real”.
- **Gata când:** pe mock vezi 2 rânduri, unul AUTO-CLOSED.

### Pasul 7 — Integrare cu backendul (22:00 → 22:30, cu Coleg 1)
- `USE_MOCK = false`, backendul pornit pe `:8000`.
- Verifici fiecare ecran pe date reale. Dacă un câmp lipsește, nu-l „repari” în frontend: îi spui lui Coleg 1 (contractul e același).
- **Gata când:** toate cele 6 ecrane merg pe API real, badge-ul MOCK DATA a dispărut.

După 22:30: polish și ajuți unde e blocaj (de obicei datele sau agentul).

## 3. Direcție de design (tu decizi, astea sunt doar puncte de plecare)

- **Dark, mult spațiu, un singur accent.** Roșu = „închis automat / ratare” (e eroarea pe care o vindem), verde = escaladat / PASSED, galben = needs human. Restul neutru.
- **Proiector:** fonturi mari (cifrele din matrice ≥ 32 px), contrast mare, nimic sub 16 px. Testează de la 3 m.
- **Limbajul vizual de circuit/pipeline**: emailul → agent → verdict ca o linie cu noduri pe ecranul de reluare, dacă rămâne timp.
- Fonturi: unul pentru text, unul monospace pentru domenii/JSON.

## 4. Psihologie aplicată (de ce arată așa)

- **Von Restorff:** în matrice, o singură celulă iese în evidență (cea mai roșie); pe ea dai click în demo.
- **Peak-end (Kahneman):** vârful = ștampila AUTO-CLOSED pe `/live`; finalul = PASSED verde pe `/gate`. Animă doar aceste două momente.
- **Hick:** pe `/play` doar 2 butoane; pe proiector un singur buton principal pe ecran.
- **Etică (testul publicității):** `/play` spune de la început că e simulare și anonimă; `/stage` arată doar totaluri.

## 5. Prompt pentru Claude Code (lipește-l la începutul fiecărui pas)

> Lucrez în `src/frontend` (React + Vite + Tailwind, JavaScript). Citește `docs/tasks/alex-frontend.md`, `docs/tasks/contract.md` și mock-urile din `public/mock/`. Fă **doar Pasul N**. Toate datele vin prin `src/api.js`. Nu folosi `dangerouslySetInnerHTML`. Componente mici, nume descriptive în engleză. La final spune-mi cum verific că e gata.
