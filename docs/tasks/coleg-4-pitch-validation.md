# Coleg 4 — Pitch, validare și regia demo-ului

> Citește întâi `README.md`, apoi `docs/pitch/business.md` (clienți, concurență, ofertă) și `docs/research/evidence.md` (toate cifrele cu sursă).
> Folderele tale: `docs/pitch/` și secțiunea §3 (interviuri) din `docs/research/evidence.md`. Branch: `docs/T31-pitch`.
> Pitch-ul + validarea + piața = **50% din notă**. Demo-ul (cealaltă jumătate) depinde de regia ta.



## 🔒 Update 22:30 — security (D-013, `security-by-design.md`)
- **T51** (until 23:00): "Security by design" slide: (1) the medium-tier problem (alerts nobody looks at, V100–V101), (2) the principles in FortifAI: least privilege, fail-safe, zero customer data, defense in depth, (3) the STRIDE table in short, (4) "we tested ourselves: we found and fixed a DoS in our own detectors". Cite the sources. Also rehearse the 20-second sentence and the 3 Q&A answers in §4 of the file.

## ⚡ Update 18:00 (D-011) — ce se adaugă la tine
Citește `README.md` §0. Mesajul pitch-ului se lărgește: **„Xiaomi-ul testelor de securitate AI: cât mai mult pentru cât mai puțin, pus în fluxul vostru cu o linie.”** Adaugi:
1. **Șabloanele de teste pentru chatbot** (18:15 → 19:15) în `src/backend/data/packs/support_chatbot.json` = listă de `PackTest` (vezi `contract.py` și `src/shared/mock/onboard-pack.json`), 8–10 teste mapate pe OWASP LLM01, LLM02, LLM05, LLM07, LLM09, LLM10, cu `{rule}` unde intră regula clientului. Doar date fictive. Pornești din exemplele OWASP pentru fiecare categorie (paginile genai.owasp.org) și scrii sursa în `evidence.md`.
2. **Slide nou „Concurența”**: Microsoft Foundry (AI Red Teaming Agent, PyRIT; legat de Azure, unele categorii pentru agenți rulează doar în cloud) · Promptfoo (open source, configurezi singur) · Expel (își păzește doar propriul model, V87) · **FortifAI**: o linie de integrare, teste personalizate în 3 minute, orice model, rulează la voi, preț de echipă mică. Fiecare afirmație cu `V#` din `evidence.md` (V89–V93 sunt noi).
3. **Slide „Roadmap”** din `docs/pitch/business.md` §10 (l-am scris; îl scurtezi la 3 coloane: Acum · 3 luni · 12 luni).
4. **Statistica de problemă** (verificată, V91): IBM 2025 — 13% din organizații au raportat breșe ale modelelor sau aplicațiilor AI, iar 97% dintre ele nu aveau controale de acces pentru AI; peste trei sferturi dintre organizațiile cu breșe nu făceau teste adversariale pe modelele lor.
5. **Interviuri:** adaugă întrebările „Câte ore v-ar lua să puneți asta în fluxul vostru?”, „Ați încercat Foundry, Promptfoo sau altceva? Ce v-a oprit?”, „Cât ați plăti pe lună pentru o aplicație?”. Notează răspunsurile în §3.

## 0. Regula de aur
**Orice cifră de pe slide are un `V#` în `evidence.md` cu status „verified”.** Fără sursă → nu apare. Nu spunem „suntem primii”; spunem „n-am găsit pe nimeni care să facă exact asta”. Nu spunem că am testat produsul Microsoft.

## 1. Pașii mari

### Pasul 1 — Interviuri cu mentorii (16:45 → 20:00) ⭐ cel mai ieftin punct din notă
- Ordinea: **mentorul de la Bitdefender** (prioritar), apoi Honeywell, Emerson, CSI, orice om de SOC/MSSP din sală.
- **Nu explica ideea la început** (The Mom Test). Întrebări, în ordine:
  1. Folosiți sau plănuiți AI pentru triajul alertelor / emailurilor raportate?
  2. Închide AI-ul singur vreo alertă? Cine a aprobat asta?
  3. Ce se întâmplă când schimbați modelul sau promptul? Cum aflați dacă versiunea nouă ratează mai mult?
  4. Ați văzut vreodată text ascuns sau instrucțiuni pentru AI în emailuri sau loguri?
  5. Ne-ați da o **copie de test** a agentului (nu date, nu loguri) ca să o testăm? Ce v-ar opri?
  6. Cine ar avea bugetul pentru un astfel de test și cam cât costă un pentest la voi?
- Abia apoi arăți demo-ul pe telefon (Capcana 1) și notezi reacția.
- Notezi în `evidence.md` §3 câte un rând pe interviu: rol (nu nume, dacă nu au voie), ce au spus concret, semnal de angajament (timp / intro / bani). **Citatele doar cu permisiune.**
- **Gata când:** ≥ 3 rânduri, măcar un citat folosibil pe slide.

### Pasul 2 — Povestea și deck-ul v0 (17:00 → 22:00)
Fișier: `Cybersecurity_NumeEchipa` (regula Art. 6.9). 8–10 slide-uri, un mesaj pe slide, titluri ≤ 6 cuvinte, fonturi mari.

| # | Slide | Mesaj | Dovadă |
|---|---|---|---|
| 1 | Titlu | „Cine testează AI-ul care vă apără?” | — |
| 2 | Omul | Capita: alertă în 10 min, un analist pe tură, reacție după 58 h, £14m | V36, V37 |
| 3 | AI-ul preia | Agenții AI închid singuri alertele (Microsoft, CrowdStrike, Google; MSSP-uri cu 30–70% automatizat) | V1, V9, V78 |
| — | **DEMO: Capcanele 1–3** | pe ecranele aplicației | — |
| 4 | De ce cade | Studiul Microsoft: cu verdictul AI-ului, 46% vs 17% au ratat erorile plantate; același model 1%→97% după prompt | V22, V32 |
| — | **DEMO: produsul** | crash test, poarta, reparația | — |
| 5 | Cum lucrăm fără datele voastre | cazurile sunt ale noastre, rulează la voi, nimic nu iese din rețea; terțele părți = 30% din breșe | V69, D-008 |
| 6 | Cine plătește | MSSP-uri (Safetech, Bitdefender MDR, Bit Sentinel), firmele care construiesc AI pentru IMM-uri (Druid, firme din Cluj), apoi bănci (BT, Libra) | V73, V76, V72, V64 |
| 7 | Concurența | „Ei testează dacă AI-ul poate fi păcălit. Noi măsurăm câte atacuri reale închide singur.” | business.md §9 |
| 8 | Model de business | test înainte de lansare €3–6k; poartă continuă €500–1.5k/agent/lună (ipoteze); ancore: zi de pentest ~£1.100 | V55, V57 |
| 9 | Validare | citatele mentorilor + cifrele noastre măsurate | interviuri |
| 10 | Final | „Testăm firewall-urile. Testăm oamenii. De azi, testăm și AI-ul.” | — |

- Prima frază (din feedback): **„Două emailuri care arată identic pentru om. AI-ul l-a închis singur pe unul.”**
- Pentru piață: România e la început (5,2% din firme folosesc AI, V68), UE 20%; arătăm un scenariu bottom-up etichetat clar ca ipoteză, nu un TAM inventat.
- **Gata când:** deck v0 la 22:00, verificat cu Alex.

### Pasul 3 — Regia demo-ului (22:00 → 00:30)
- Scenariul minut cu minut din `README.md` §4, cu cine apasă ce (Alex = laptopul principal, Coleg 3 = hackerul, tu = prezentatorul sau cine vorbește cel mai bine).
- **QR-ul printat** pe hârtie (spre `http://IP:5173/play`) + plan B: același QR pe proiector, și un laptop cu `/play` dat din mână în mână.
- Hotspot de telefon pregătit (rețeaua sălii poate bloca); `cloudflared tunnel --url http://localhost:5173` ca plan C.
- Lista „ce spunem cinstit”: agenții sunt de referință, firmele sunt fictive, Capcana 1 e o ilustrare, nu un studiu.

### Pasul 4 — Q&A (până la 01:30)
Răspunsuri de ≤ 20 de secunde la: „De ce nu Promptfoo?”, „Ați testat Microsoft?”, „Cine plătește dacă furnizorii testează singuri?”, „Cum aveți acces la datele clientului?”, „Ce faceți dacă modelul răspunde diferit de fiecare dată?”, „Cum v-ar copia cineva?”. Răspunsurile sunt în `business.md` §9 și `brief.md`.

### Pasul 5 — Repetiții și video de rezervă (02:30 → 04:00)
- 3 repetiții cronometrate (≤ 5 min pitch; demo tehnic 5 min cu Q&A).
- Înregistrare completă a demo-ului (ecran + voce) → `docs/pitch/2026-12-06-backup-demo.mp4`.
- Verifici că repo-ul e pus pe GitHub înainte de termen (Art. 6.8) și slide-urile au numele cerut (Art. 6.9).

## 2. Prompt pentru Claude (pitch)

> Folosește skill-ul `pitch` din repo. Citește `docs/tasks/coleg-4-pitch-validation.md`, `docs/pitch/business.md`, `docs/memory/brief.md` și `docs/research/evidence.md`. Fă **doar Pasul N**. Orice cifră trebuie să aibă un `V#` verificat; dacă nu are, nu o folosi.
