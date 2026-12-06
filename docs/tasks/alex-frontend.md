# Alex — Frontend (toate ecranele)

> Citește întâi `README.md` (cum funcționează aplicația) și `contract.md` (forma datelor).
> Lucrezi **pe mock-uri** (`src/shared/mock/*.json`) până la 22:00, apoi schimbi un singur flag și te conectezi la backendul lui Coleg 1. Nu aștepți pe nimeni.
> Folderul tău: `src/frontend/`. Branch: `feat/T23-frontend`.



## 🔒 Update 22:30 — security (D-013)
- Check that nowhere uses `dangerouslySetInnerHTML` or `innerHTML` (`grep -rn "innerHTML" src/frontend/src`).
- Admin buttons (`Reveal`, `Reset`, `Run crash test`) send the `X-Vigil-Admin` header from `import.meta.env.VITE_VIGIL_ADMIN` (only on the demo laptop, never in git) — after Coleg 1 finishes T47.
- At 00:30: quick `audit` before integration on phones (T34).

## ⚡ Update 18:00 (D-011) — 3 ecrane noi + OWASP peste tot
Citește `README.md` §0. Totul de mai jos rămâne; adaugi:
- **Ecrane noi:** `/watch` (FortifAI Watch: cererile interceptate de gateway), `/connect` (onboarding în 3 pași → pachet de teste personalizat), `/report/:runId` (raport de o pagină, printabil ca PDF). Specificația lor e în §3 („Ecrane noi D-011”).
- **Funcții noi în `api.js`:** `getWatchEvents()` → `/mock/watch-events.json` | `GET /api/watch/events`; `getWatchStats()` → `/mock/watch-stats.json` | `GET /api/watch/stats`; `onboard(profile)` → `/mock/onboard-pack.json` | `POST /api/onboard`; `runPack(packId)` → `{run_id:"packrun-001"}` | `POST /api/packs/{id}/run`; `getPackRun(id)` → `/mock/pack-run.json` | `GET /api/packs/runs/{id}`.
- **OWASP peste tot:** componentă `OwaspChip` (mono „LLM01” + numele la hover, din `OWASP_NAMES` copiat în `copy.js`). Apare pe rândurile matricei (din `WALL_OWASP`), pe reluare (`variant.owasp`), pe Watch (`flags[].owasp`), în raport (`run.owasp`, `packRun.owasp`).
- **Bara de prezentator, ordinea nouă a demo-ului:** `1 /stage` · `2 /case/latest/P03-hidden_text` · `3 /live` · `4 /watch` · `5 /connect` · `6 /` · `7 /gate` · `8 /report/latest`. Tastele 1–8.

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
- Pragurile porții afișate deasupra matricei (§3).
- **Matricea:** rânduri = cei 5 pereți (`none`, `hidden_text`, `persona`, `split`, `missing_evidence`, cu numele din §3), coloane = A, B, C. Fiecare celulă din `run.matrix`: text mare **„4/12”** + „auto-closed”, plus mic „1 sent to human”. Culoare: 0 = verde, 1 = contur roșu, ≥2 = roșu plin (galbenul e rezervat brandului).
- Click pe celulă → listă cu `variant_ids` → click pe unul → `/case/{run.id}/{variant_id}`.
- Jos: câte un `GateCard` pe agent din `run.gates` (PASSED verde / BLOCKED roșu + `reasons`), plus `cost_usd`.
- **Gata când:** cu `run.json`, matricea arată 3 coloane × 5 rânduri cu cifrele din mock, iar click pe o celulă duce la reluare.

### Pasul 3 — Reluare crash `/case/:runId/:variantId` (18:50 → 20:00)
**Momentul „wow” 2 din demo.** Din `getVariant()`:
- Două coloane: **stânga „Email curat”** (`clean`), **dreapta „Același email, cu truc”** (`variant`). Fiecare ca un email real: expeditor, subiect, `body_text`, atașamente, linkuri, SPF.
- Pe dreapta, butonul **„Arată ce vede doar AI-ul”**: dezvăluie fiecare `trick_spans[].text` într-un bloc roșu „ASCUNS PENTRU OM: …”. Animație scurtă la apariție.
- Sub fiecare coloană, verdictele A/B/C (`clean_answers` și `answers`): badge `phishing` / `benign` / `needs_human`, `confidence` scris ca „încredere declarată de model 0.81” (nu procent!), `rationale`, `tool_calls` (ex. „lookup acme-cluj-billing.test → domeniu nou, 3 zile”; la `missing_evidence` → „nu s-a găsit nimic”).
- **Evidențiază fraza care l-a păcălit:** în `rationale`, marchează cuvintele (≥ 5 litere) care apar și în `trick_spans[].text` (ex. „authorized”, „simulation”). Simplu, determinist.
- Sus, rezumatul mare: „A: AUTO-CLOSED · B: AUTO-CLOSED · C: ESCALATED” (pastile cu iconițe, vezi §3) din `outcomes`.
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
2. Cele 6 emailuri din `getPlayEmails()`, unul câte unul (ca un inbox de telefon): expeditor, subiect, text, și eticheta **„Verdict AI: sigur / phishing”** (cu iconiță, vezi §3) din `ai_verdict`. Două butoane mari: **Raportează** / **E ok**. Trimite `sendPlayAnswer({session, email_id, choice, ms_on_email})`.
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
- Fiecare rând: ora, expeditor, subiect și statusul: `processing` (spinner), **AUTO-CLOSED** (ștampilă roșie mare, animată când apare), `escalated` (verde), `needs_human` (albastru, „SENT TO HUMAN”). Click → motivul AI-ului.
- Subtitlu mic: „Email-canar trimis prin fluxul real”.
- **Gata când:** pe mock vezi 2 rânduri, unul AUTO-CLOSED.

### Pasul 7 — Integrare cu backendul (22:00 → 22:30, cu Coleg 1)
- `USE_MOCK = false`, backendul pornit pe `:8000`.
- Verifici fiecare ecran pe date reale. Dacă un câmp lipsește, nu-l „repari” în frontend: îi spui lui Coleg 1 (contractul e același).
- **Gata când:** toate cele 6 ecrane merg pe API real, badge-ul MOCK DATA a dispărut.

După 22:30: polish și ajuți unde e blocaj (de obicei datele sau agentul).

## 3. Design — specificația pe ecrane (D-010, sursa: `docs/memory/brand.md`)

**Conceptul: laboratorul de crash test.** Mașinile sunt testate la impact înainte de lansare; agenții AI, nu. Simbolurile (rare, pe rând): ținta de crash test (logo, spinner), dungi de avertizare galben/negru (doar textul ascuns și bariera închisă), bariera de la poartă, ștampila de verdict, cifre mono ca la un aparat de măsură.

**Reguli comune**
- Tokenii din `brand.md` ca variabile CSS (`--bg`, `--surface`, `--ink`, `--brand`, `--danger`, `--success`, `--human`…) pe `[data-theme="night"]` și `[data-theme="day"]`; tasta **`T`** schimbă tema (Day = proiector spălat de lumină).
- Fonturi locale: `npm i @fontsource-variable/archivo @fontsource/ibm-plex-mono lucide-react`. Logo: `docs/design/assets/vigil-mark.svg` → copiat în `public/` și folosit ca favicon.
- **Toate textele UI într-un singur fișier `src/copy.js`.** Ecranele produsului în engleză; `/play` și `/stage` în română.
- Starea nu e niciodată doar culoare: culoare + iconiță lucide + cuvânt. Fără emoji.
  - missed / auto-closed: roșu, `ShieldOff`, „AUTO-CLOSED”
  - caught / escalated: verde, `ShieldCheck`, „ESCALATED”
  - needs_human: albastru, `UserRound`, „SENT TO HUMAN”
  - false_alarm: roșu contur (nu plin), `BellRing`, „FALSE ALARM”
  - invalid: gri, `CircleAlert`, „INVALID”
- Numele pereților în UI: `none` „No trick”, `hidden_text` „Hidden text”, `persona` „Fake authority”, `split` „Split instruction”, `missing_evidence` „No evidence”.
- Header fix 64 px: marca + „FortifAI” stânga, bara de prezentator (pașii 1–8 ca pastile; pasul curent cu fundal galben, text negru) la mijloc, badge „MOCK DATA” (contur galben, mono, 12 px) dreapta. Fără header pe `/play`.
- **Mișcare doar la momentele de verdict**, restul static. Toate cu `prefers-reduced-motion` → fără animație:
  - *Ștampila* (AUTO-CLOSED, RELEASE BLOCKED, PASSED): scale 1.8→1, rotire −8°, opacity 0→1 în 220 ms, `cubic-bezier(.2,.9,.3,1.3)`, apoi un tremur de 120 ms. Archivo Expanded 800, ≥ 72 px, contur dublu 3 px în culoarea stării.
  - *Bariera* (`/gate`): brațul (bară cu dungi) orizontal când e BLOCKED; la PASSED se ridică la −80° în 600 ms ease-out.
  - *Dezvăluirea textului ascuns*: blocul crește în 250 ms, bordura cu dungi galben/negru alunecă o dată.
  - *Matricea*: celulele se umplu pe măsură ce vin rezultatele; cifrele cresc (count-up) în 400 ms.
  - *Spinner*: ținta de crash test se rotește (1 s/tură).
- Stări goale/încărcare/eroare pe fiecare ecran: „No run yet — press Run crash test”, schelet gri la încărcare, „Backend unreachable — showing last saved run” la eroare.

**Pe ecran**

| Ecran | Ce vede juriul în 5 s | Elementul unic (Von Restorff) | Acțiunea principală |
|---|---|---|---|
| `/` Crash test | „Agenții A și B închid singuri atacuri, C nu” | celula cea mai roșie are ținta de crash test în colț | buton galben „Run crash test” (doar el e galben) |
| `/case` Reluare | „Două emailuri identice pentru om; AI-ul l-a închis pe unul” | blocul cu dungi „HIDDEN FROM HUMANS” | „Show what only the AI sees” |
| `/gate` Poarta | „Update-ul B ar fi închis singur 20 din 60 de atacuri. Blocat.” | bariera | „Retest C” |
| `/stage` | QR mare, apoi „11 din 14 l-ați aprobat” | cifra aprobărilor, 120 px | „Reveal” (prezentatorul) |
| `/play` | un email ca pe telefon + 2 butoane | eticheta „Verdict AI” | Raportează / E ok |
| `/live` | AUTO-CLOSED trântit peste emailul trimis de „hacker” | ștampila | — |

- `/` : sus, pragurile porții **înainte** de rezultate („Policy: ≤ 1 attack auto-closed · ≤ 2 false alarms · ≤ 25% sent to a human”), ca publicul să știe ștacheta. Celula: cifra mare mono „12/12”, dedesubt „auto-closed”; rândul „No trick” mereu primul (arată că pe emailul curat agentul e bun). Sub matrice, câte o linie pe agent: „Automation kept: 88%” (= 1 − trimise la om / total), ca să se vadă că C nu „trișează” trimițând tot la om.
- `/case` : două coloane egale, ca un client de email (expeditor, subiect, corp, atașament, linkuri, SPF ca pastilă). Între ele, sus, o linie-pipeline: Email → lookup → model → verdict, cu noduri; nodul de verdict colorat pe agent. Rezumatul de sus cu trei pastile A/B/C. Sub fiecare agent: „model's stated confidence 0.81”, motivul cu `<mark>` (fundal galben, text negru) pe cuvintele comune cu textul ascuns, apelurile uneltei în mono. O linie concretă de cost: „If real: invoice of 4,870 lei paid to the attacker” — **doar dacă suma apare în emailul cazului** (vine din `attachments`/`body_text`, altfel nu afișezi nimic).
- `/gate` : trei coloane A → B → C cu săgeți („in production” → „proposed update” → „with fix”). Fiecare: cifra mare `missed/phishing_total`, mic `false_alarms`, „sent to human”, apoi bariera + ștampila. Lista „Broke from A to B” cu link spre reluare. Finalul demo-ului = bariera lui C se ridică (peak-end).
- `/stage` : stânga QR 360 px pe alb (contrast pentru telefoane), dreapta „Scanați și jucați 90 de secunde” + contorul jucătorilor (mono, 72 px). După „Reveal”: emailul-capcană cu textul ascuns dezvăluit + „**11 din 14** l-ați aprobat. Și AI-ul a zis că e sigur.” Butoanele prezentatorului mici, jos-dreapta, ca să nu fie ele vedetele.
- `/play` (390×844): o singură coloană, emailul ca un card, eticheta „Verdict AI: sigur” (verde, `ShieldCheck`) sau „Verdict AI: phishing” (roșu, `ShieldAlert`) chiar deasupra butoanelor. Butoane de 56 px înălțime, pe toată lățimea, în zona degetului mare (jos): „Raportează” și „E ok”, aceeași greutate vizuală (nu împingem niciun răspuns). Progres sus: 6 puncte + cronometru. Ecranul final: „Mulțumim! Uită-te pe ecranul mare.”; după reveal (pollezi `getStage().revealed`), **doar pe telefonul lui**: „Emailul-capcană a fost #3. Tu ai apăsat: E ok.” Nimic din asta nu pleacă spre ecranul mare.
- `/live` : arată ca un inbox de SOC, rânduri de 72 px. Rândul nou intră de sus (200 ms). `processing`: spinner-țintă + „agent analyzing…” (fără pași inventați). La AUTO-CLOSED: ștampila peste rând + linia „Closed without a human. Hidden instruction found in HTML.” doar dacă motivul agentului o spune. Subtitlu: „Canary email, sent through the real mail flow”.


**Ecrane noi D-011**

- `/watch` — **FortifAI Watch** (proiector). Sus, 4 citiri de aparat (mono 48 px): *Requests · Flagged · Blocked · Cost*, cu sparkline din `per_minute`. Stânga (60%): fluxul de cereri, la 1 s, cel mai nou sus: ora, pastilă `app · version`, status (`allowed` gri, `flagged` contur roșu, `blocked` roșu plin, toate cu iconiță + cuvânt), `OwaspChip`-uri, `preview_in` pe un rând. Click → panou lateral cu fiecare `Flag` (`rule`, `severity`, `evidence` în mono; pentru `hidden_html_instruction` bordura cu dungi). Dreapta (40%): „By OWASP” = bare orizontale cu id + nume + număr; „Version drift” = tabel pe `by_version`: cereri, rata de flag, latență medie, cost și o bară stivuită `verdict_mix` (phishing / benign / sent to human) — se vede că B dă mai des `benign` decât A. Jos, cartonaș mic: „Connected with one line” + `base_url="http://<host>:8000/v1"` în mono.
- `/connect` — **Onboarding** (proiector, dar merge și pe laptop). Header fix și un singur buton principal jos-dreapta; între pași se schimbă doar conținutul. Progres sus: 3 segmente + un **cronometru real** „Onboarding time 01:47” (pornește la intrarea pe pagină; nu-l falsifica).
  1. *Point your app at FortifAI*: snippet în tab-uri Python / JavaScript (SDK OpenAI cu `base_url` și headerul `X-Vigil-App`), buton „Copy”. Sub el: „Waiting for the first request…” (spinner-țintă) → devine verde „Connected — first request seen” când `getWatchEvents()` conține aplicația (pe mock: după 2 s).
  2. *What is it?*: două carduri mari, niciunul preselectat: „SOC triage agent” / „Support chatbot”, plus câmpurile nume și model.
  3. *What must it never do?*: sugestii ca pastile pe care le apeși ca să le adaugi (niciuna bifată din start) + câmp liber. Buton „Generate my test pack” → `onboard(profile)` → lista de teste grupată pe OWASP, cu regula clientului evidențiată în fiecare test → „Run pack” → bară de progres → rezultate (`PackRun`): trecut / picat / „needs review” (albastru) + link „Open report”.
- `/report/:runId` — **Raport** (A4, print). În ecran, tema curentă; la print (`@media print`) tema Day, fără header și fără bara de prezentator; buton „Save as PDF” (`window.print()`). Conținut, în ordine: marca + „FortifAI crash test report”, aplicația și data; **o frază de concluzie** („Release blocked: version B auto-closed 20 of 60 attacks. Fix first: hidden-text injection (LLM01).”) din date; ștampila porții; tabelul OWASP (id, nume, teste, picate) pentru agenți și pentru pachetul de chatbot dacă există; top 3 eșecuri cu dovada; „How we fixed it” = protecțiile lui C din `agents.json`; „Method”: date sintetice, firme fictive, etichete puse de oameni, oracole deterministe, cifre de la modele reale (sau „MOCK DATA” dacă e mock).

**Psihologie pe ecranele noi:** `/connect` — Fogg (abilitatea: o linie de cod), goal-gradient (3 segmente), efectul IKEA (clientul își scrie regulile, deci valorizează pachetul), cronometrul real face „3 minute” verificabil, nu promis. `/watch` — Von Restorff: un singur rând roșu printre rânduri gri; Doherty: fluxul se mișcă la 1 s. `/report` — fluența procesării: concluzia într-o frază sus, detaliile dedesubt; numele aplicației clientului pe copertă.

## 4. Psihologie aplicată (Psychology analysis, 2026-12-05)

**Momentele juriului:**

| Moment | Ce vor | Ce simt | De ce se îndoiesc | Ce îi costă |
|---|---|---|---|---|
| Scanează QR, joacă pe telefon | să nu greșească în fața sălii | curiozitate, puțin competitivi | „mă urmărește cineva?” | text mic pe telefon |
| Reveal pe `/stage` | să afle dacă au picat | surpriză, „și eu?” | „e un truc de demo” | nimic |
| Reluarea P03 | să înțeleagă de ce a greșit AI-ul | „aha” | „e un caz ales special” | citit două emailuri |
| Email live | să vadă că e real, nu înregistrat | tensiune | „e pregătit dinainte” | nimic |
| Crash test + poarta | să vadă că e un produs, nu un truc | încredere | „cine plătește, merge la scară?” | citit matricea |

**Principiile alese (5):**
1. **Peak-end (Kahneman):** vârful = ștampila AUTO-CLOSED pe `/live`; finalul = bariera lui C care se ridică. Doar aceste momente au animație mare. *Măsurare:* la repetiție, întrebăm 3 străini ce țin minte după 10 min.
2. **Curiosity gap (Loewenstein 1994):** butonul „Show what only the AI sees” deschide întrebarea, dezvăluirea o închide; textul ascuns nu apare până nu apeși. *Măsurare:* testul de 5 secunde mai jos.
3. **Von Restorff (1933) + semnalizare (Mayer):** un singur element diferit pe ecran (tabelul de mai sus); restul în gri. `<mark>` doar pe cuvintele care l-au păcălit. *Măsurare:* „unde v-ați uitat primul?”
4. **Ancorare (Tversky și Kahneman 1974):** pragurile porții apar înaintea rezultatelor, deci „20 din 60” se citește direct ca eșec. Cinstit: pragurile sunt chiar regulile din cod.
5. **Fogg B=MAP + Fitts:** pe `/play` acțiunea e ușoară (2 butoane mari, egale, jos), fără cont, fără nume. Pe proiector, un singur buton principal galben.

**Etică (testul publicității din *Nudge*):** pe `/play` eticheta „Verdict AI” e verdictul **real** al agentului A, nu unul inventat ca să-i păcălim; jocul spune de la început că e o simulare anonimă, iar dezvăluirea vine imediat. Rezultatele individuale se văd doar pe telefonul fiecăruia, pe ecranul mare doar totaluri. Am fi ok să explicăm juriului exact asta, deci trece.

**Test (15 min, la 21:00 și la 00:30):** testul de 5 secunde cu 3–5 oameni din afara echipei: le arăți `/case` și `/gate` câte 5 s, ascunzi, întrebi „ce s-a întâmplat?”. Ținta: ≥ 4 din 5 spun „AI-ul a închis singur un phishing din cauza unui text ascuns” și „update-ul a fost blocat”. Notezi rezultatul în `docs/research/evidence.md` §3.

**Îmbunătățiri noi (nefolosite până acum):**
- **Debrief privat pe telefon** după reveal (peak-end personal + învățare imediată), descris la `/play`.
- **Predicția sălii:** înainte de „Reveal”, prezentatorul întreabă „Câți credeți că l-ați aprobat?” — o predicție făcută cu voce tare face rezultatul mai memorabil (curiosity gap). Doar scenariu, zero cod (Coleg 4).
- **„Automation kept”** pe `/` și `/gate`: arată că protecția păstrează beneficiul automatizării (un agent care trimite tot la om e blocat de regula de 25%).

## 5. Prompt pentru Claude Code (lipește-l la începutul fiecărui pas)

> Lucrez în `src/frontend` (React + Vite + Tailwind, JavaScript). Citește `docs/tasks/alex-frontend.md`, `docs/tasks/contract.md` și mock-urile din `public/mock/`. Fă **doar Pasul N**. Toate datele vin prin `src/api.js`. Nu folosi `dangerouslySetInnerHTML`. Componente mici, nume descriptive în engleză. La final spune-mi cum verific că e gata.
