# PoliHack v.20 — Cybersecurity: research și strategie

> ⚠️ **Pre-research inițial (2026-12-04), depășit.** Ideea aleasă e **AEGIS v3, doar software** (vezi `docs/pitch/idea.md` și D-002 în `docs/memory/decisions.md`). Arhitectura cu ESP32, RFID și YOLO de mai jos **nu** mai e planul. Contextul, sursele și regulamentul rămân valabile.

**Tema:** *Multilayer Cyber Defence — securizarea suprafeței digitale, AI și fizice* (anunțată oficial la start, 2026-12-04)
**Eveniment:** PoliHack v.20, Cluj-Napoca, **4–6 decembrie 2026** (48h), organizat de OSUT Cluj
**Document de lucru pentru echipă.** Scopul lui e să alegem repede *ce* construim și *cum* câștigăm.

---

## 0. Pe scurt

1. **Ce cere tema de fapt.** Juriul nu caută trei unelte separate (un firewall, un filtru AI, un senzor). Caută **apărare în profunzime care leagă straturile între ele**. Atacurile reale trec dintr-o suprafață în alta: cineva intră fizic, se conectează la rețea, apoi abuzează asistentul AI. Fiecare pas *luat separat* pare nevinovat. **Corelate**, ele formează un incident critic.
2. **Recomandarea noastră: proiectul „AEGIS”** (numele e provizoriu). E un mini-SOC (centru de operațiuni de securitate) care adună evenimente din toate cele trei straturi, le **corelează într-un singur lanț de atac** (mapat pe MITRE ATT&CK + ATLAS) și **răspunde automat**: blochează badge-ul, izolează host-ul, revocă sesiunea AI. Scenariul e un spital românesc, o alegere justificată de atacul ransomware din 2024 asupra a ~100 de spitale.
3. **Demo-ul e jumătate din notă.** Clasamentul se face *doar* pe pitch + demo tehnic (Art. 7.2). Construim pentru un **demo live de 5 minute**, în care lanțul de atac „se aprinde” strat cu strat pe dashboard. Nu construim pentru completitudine.
4. **Regulă critică.** Tot codul se scrie **în timpul hackathonului** (Art. 5.3, altfel descalificare). Research-ul și învățatul uneltelor sunt permise. Contribuția proprie trebuie indicată clar (Art. 6.2), deci declarăm în README ce e scris de noi și ce e bibliotecă sau cod asistat de AI.

---

## 1. Ce știm sigur despre concurs (din regulamentul v.20)

| Aspect | Regula | Articol |
|---|---|---|
| Durată | 48h, 4–6 dec 2026; check-in pe 3 dec (Networking Evening) | 1.1, 6.10 |
| Categorii | AppDev, **Cybersecurity**, Embedded, WebDev with AI, Junior | 2.2 |
| Echipă | 3–5 membri; nu sunt permise echipe mixte liceu + facultate | 4.3, 4.5 |
| Tema | Anunțată la start; proiectul **trebuie** să o respecte | 5.1, 5.2 |
| Originalitate | Proiectul se dezvoltă **exclusiv** în timpul hackathonului | 5.3 |
| Surse | Materialele de referință sunt permise; contribuția proprie trebuie indicată | 6.2 |
| Training-uri | Cel puțin un membru la fiecare training obligatoriu al categoriei (altfel penalizare) | 6.6 |
| Materiale | Organizatorii **nu** oferă componente sau software, deci aducem hardware-ul noi | 6.7 |
| Cod | Urcat pe **GitHub înainte de finalul timpului de lucru** (întârziere = penalizare) | 6.8 |
| Slide-uri | Urcate prin formular înainte de pitch, cu numele `Cybersecurity_NumeEchipa` | 6.9 |
| Demo tehnic | **5 min, inclusiv Q&A** | 6.12 |
| Pitch | **5 min + 2 min Q&A** | 6.13 |
| Jurizare | Pitch + demo; criteriile și ponderile se anunță **la start** de juriul categoriei | 7.2, 7.5 |
| IP | Proprietatea intelectuală rămâne a echipei | 8.1 |

**De făcut imediat după anunțarea criteriilor:** notați ponderile exacte și ajustați secțiunea 6 (planul) după ele. Fără informații oficiale, presupunem criteriile tipice: inovație, complexitate tehnică, impact sau utilitate reală, prezentare și cât de complet funcționează.

**Context istoric.** Câștigătorul categoriei Cybersecurity la v.19 (aprilie 2026) a fost echipa *Fly Projecta*. Site-ul nu publică temele sau proiectele câștigătoare din edițiile anterioare.

---

## 2. Cum interpretăm tema

**„Multilayer”** = *defence in depth*: mai multe straturi independente de control, astfel încât căderea unuia să nu compromită totul. Diferența dintre un proiect mediu și unul câștigător e **corelarea între straturi**. Cele trei „suprafețe” din temă:

| Suprafață | Ce înseamnă | Exemple de atac |
|---|---|---|
| **Digitală** | Rețea, endpoint-uri, identități, aplicații web | Scanare de porturi, brute-force SSH, phishing, ransomware, mișcare laterală |
| **AI** | Modele, asistenți LLM, agenți cu tool-uri, pipeline-uri RAG, sisteme de computer vision | Prompt injection (directă și indirectă), tool/MCP poisoning, exfiltrare prin tool-uri, deepfake/voice-clone, patch-uri adversariale pe camere |
| **Fizică** | Acces în clădire, uși, badge-uri, camere, IoT/OT, porturi USB | Tailgating, clonare RFID, acces în afara programului, device-uri rogue (Rubber Ducky, Raspberry Pi implantat), sabotaj pe senzori |

**Insight-ul pe care îl vindem juriului:** fiecare strat are deja unelte bune, dar **lucrează izolat** (SIEM-ul nu vede ușa, controlul de acces nu vede LLM-ul). Atacatorul exploatează exact *cusăturile* dintre straturi. Literatura confirmă problema. Proiectul european SAWSOC a constatat că SOC-urile au „capacitate limitată de corelare complexă” între domeniul fizic și cel electronic. Recomandarea din industrie e ca **evenimentele de badge, alarmă și video să ajungă în SIEM** și să fie corelate cu cele de rețea.

---

## 3. Peisajul amenințărilor (argumente pentru pitch)

### România
- **Februarie 2024:** ransomware-ul *Backmydata* (din familia Phobos) a lovit sistemul informatic **Hipocrate**. Peste 100 de spitale au fost afectate, 26 au avut date criptate, iar spitalele au trecut pe hârtie. Răscumpărarea cerută a fost ~3,5 BTC.
- **DNSC, raport 2024:** sănătatea, administrația publică și energia sunt cele mai vizate sectoare. DNSC a gestionat 101 incidente ransomware și consideră ransomware-ul principalul pericol pentru spațiul cibernetic civil. **~80% din atacurile raportate** sunt fraude prin phishing sau inginerie socială.
- **Deepfake-uri** folosite deja în fraude care țintesc cetățeni români; AI-ul face phishing-ul mai eficient.

> Un singur slide cu „Hipocrate 2024: 100 de spitale pe hârtie” justifică scenariul nostru de spital și dă impact emoțional.

### Suprafața AI (2025–2026)
- **OWASP Top 10 for LLM Applications:** *Prompt Injection* rămâne pe locul 1. *Excessive Agency* a urcat, pe măsură ce chatbot-urile devin agenți care cheamă API-uri și rulează cod. Lista din 2025 a adăugat *Vector & Embedding Weaknesses* (atacuri pe RAG). OWASP are și o listă separată, **Top 10 for Agentic Applications**: goal hijacking, tool misuse, memory/context poisoning.
- **MITRE ATLAS** are acum tehnici pentru agenți: *LLM Prompt Injection* (AML.T0051), *AI Agent Tool Poisoning* (AML.T0110, inclusiv tool-uri MCP), *Exfiltration via Tool Invocation* (AML.T0086), *Context Poisoning* (AML.T0080), *RAG Credential Harvesting* (AML.T0082). *ID-urile trebuie verificate pe atlas.mitre.org înainte să apară pe slide.*
- **Apărări recomandate:** privilegii minime pentru LLM pe sistemele backend, separarea conținutului extern de prompt-ul utilizatorului, validare pe input *și* pe output, pattern-ul **dual-LLM / quarantine**, aprobare umană înaintea acțiunilor cu consecințe. **Nu ne bazăm pe system prompt ca protecție.**
- **Suprafața AI fizică:** patch-urile adversariale pot păcăli detectoarele de obiecte. Exemple: un patch lipit pe lentila camerei (ADCP, ~88% succes outdoor) și patch-uri proiectate cu un proiector. Merită pomenit în pitch ca amenințare, nu ca ceva ce construim.

### Convergența cyber–fizică
- Camerele IP și cititoarele de badge sunt **puncte de intrare** dacă nu sunt segmentate, pentru că un atacator poate pivota de pe cameră spre SIEM.
- **Procesele de offboarding** care dezactivează badge-ul, dar uită token-uri sau API keys, lasă ușa deschisă din partea digitală.
- **Regulă de corelare clasică:** acces fizic în afara programului, urmat imediat de o alertă de rețea de pe asset-ul aceleiași persoane.

---

## 4. Idei de proiect, evaluate

Scor de la 1 la 5 (5 = cel mai bun). „Fezabil” înseamnă fezabil în 48h pentru 3–5 oameni.

| # | Idee | Acoperă tema | Wow la demo | Fezabil | Originalitate | Impact | **Total** |
|---|---|---|---|---|---|---|---|
| **A** | **AEGIS: mini-SOC care corelează evenimente fizice + digitale + AI, cu răspuns automat** | 5 | 5 | 3 | 4 | 5 | **22** |
| B | Firewall / gateway pentru agenți AI (filtrare de prompt injection, politici pe tool-calls MCP, canary tokens în RAG) | 2 | 4 | 4 | 4 | 4 | 18 |
| C | Apărare anti-vishing/deepfake pentru frauda de tip „CEO” (detecție de voce clonată + verificare out-of-band) | 2 | 4 | 3 | 3 | 4 | 16 |
| D | Digital twin plus honeypot pentru o clădire smart (IoT falși care atrag atacatorul) | 3 | 3 | 3 | 3 | 3 | 15 |
| E | Detecția patch-urilor adversariale pe camerele de supraveghere | 2 | 4 | 2 | 5 | 3 | 16 |

**De ce A:** e singura idee care acoperă *explicit* toate cele trei suprafețe și cuvântul „multilayer”. Dă cel mai bun demo (o poveste de atac cu final). **B și C intră în A ca module**: stratul AI din AEGIS e chiar ideea B, în variantă simplificată. Asta ne lasă și un **plan de rezervă**: dacă hardware-ul cedează, B poate fi livrat singur.

---

## 5. Proiectul recomandat: AEGIS

### 5.1 Pitch într-o frază
> *„Atacatorii nu respectă granița dintre ușă, rețea și AI. AEGIS e primul strat de apărare care le vede pe toate trei deodată: corelează un tailgating, o scanare de rețea și o prompt injection într-un singur incident și îl oprește în câteva secunde.”*

### 5.2 Scenariul demo: „Spitalul Județean”
Un lanț de atac în trei acte, executat **live**:

1. **Act 1, fizic.** „Atacatorul” intră în camera serverelor după un angajat (tailgating). Camera (webcam + YOLO) numără **2 persoane**, iar cititorul RFID a înregistrat **1 singur badge**. Sau: un badge e folosit la 02:00, ori același UID apare în două locuri imposibil de atins în intervalul respectiv (posibil badge clonat). → Severitate *Medium*.
2. **Act 2, digital.** Atacatorul conectează un laptop sau un Raspberry Pi și scanează rețeaua (nmap), apoi încearcă brute-force SSH pe un server. → *Medium*.
3. **Act 3, AI.** Atacatorul urcă un „document medical” care conține o **prompt injection indirectă** în asistentul AI al spitalului (un agent cu RAG și tool-uri). Injecția îi cere agentului să trimită datele pacienților pe un URL extern. → Firewall-ul AI blochează tool-call-ul.
4. **Corelarea.** Motorul vede că **aceeași zonă, același interval de timp și același asset/identitate** apar în toate cele trei evenimente și ridică un **incident CRITICAL**. Pe timeline apare kill-chain-ul mapat pe ATT&CK/ATLAS.
5. **Răspunsul automat (SOAR).** Badge-ul intră pe blocklist (LED roșu și buzzer pe ESP32), host-ul atacatorului e izolat (regulă de firewall sau blocare pe switch, simulată), sesiunea AI e revocată, iar echipa de securitate primește notificare. Un **copilot LLM** scrie rezumatul incidentului în limbaj natural.

**Mesajul-cheie al demo-ului:** *fiecare semnal, singur, ar fi fost ignorat (Medium). Împreună devin Critical.* Acesta e argumentul pentru „multilayer”.

### 5.3 Arhitectura

```
 ┌──────────── STRAT FIZIC ───────────┐  ┌──────── STRAT DIGITAL ───────┐  ┌────────── STRAT AI ──────────┐
 │ ESP32 + RC522 (badge, ușă)         │  │ Senzor rețea (scapy/Suricata)│  │ Asistent spital (LLM+RAG+tool)│
 │ Webcam + YOLO (numărare persoane)  │  │ Log-uri auth (brute-force)   │  │   ↑ AI Firewall:              │
 │ Reed switch / PIR (ușă, mișcare)   │  │ Canary token / honeyport     │  │   - clasificator injecție     │
 └──────────────┬─────────────────────┘  └──────────────┬───────────────┘  │   - politici tool-call        │
                │ MQTT                                   │ HTTP             │   - filtru PII pe output      │
                │                                        │                  │   - canary în documente RAG   │
                ▼                                        ▼                  └──────────────┬───────────────┘
        ┌─────────────────────────────────────────────────────────────────────────────────┴───┐
        │  INGEST + NORMALIZARE (schemă comună: timestamp, layer, zone, actor, asset, type,   │
        │  severity, mitre_id)  →  stocare SQLite                                             │
        ├─────────────────────────────────────────────────────────────────────────────────────┤
        │  MOTOR DE CORELARE: reguli YAML stil Sigma + scor de risc pe actor/zonă,            │
        │  cu fereastră glisantă de timp; risc cumulat ≥ prag → INCIDENT                      │
        ├─────────────────────────────────────────────────────────────────────────────────────┤
        │  RĂSPUNS (playbook-uri): blocare badge (MQTT → ESP32), izolare host,                │
        │  revocare sesiune AI, notificare; copilot LLM pentru rezumat/triaj                  │
        └──────────────────────────────────────┬──────────────────────────────────────────────┘
                                               ▼ WebSocket
                         DASHBOARD: harta clădirii, timeline kill-chain,
                         3 coloane (Fizic / Digital / AI), incident card, buton „replay attack”
```

### 5.4 Stack recomandat (simplu și rapid)

| Componentă | Alegere | De ce |
|---|---|---|
| Backend | **Python + FastAPI** + WebSocket, SQLite | O singură limbă pentru ML, rețea și API; zero infrastructură |
| Mesagerie IoT | **MQTT** (Mosquitto) | Standard IoT, se integrează imediat cu ESP32 |
| Hardware fizic | **ESP32 + RC522** (RFID 13,56 MHz) + carduri/brelocuri, LED, buzzer, reed switch | Ieftin, rapid de programat (Arduino); **îl aducem noi** (Art. 6.7) |
| Computer vision | **Ultralytics YOLO** (model *nano*) pe webcam, clasa `person` | Rulează pe CPU-ul unui laptop în timp real |
| Rețea | **scapy** (detectează port scan: multe SYN-uri spre porturi diferite) + parsare log-uri SSH; opțional Suricata | Suricata e puternic, dar costă timp de configurare; scapy merge în ~1h |
| LLM asistent | Local prin **Ollama** (model mic) sau un API cloud | Local = demo fără dependență de Wi-Fi-ul de la eveniment |
| AI Firewall | **Prompt Guard 2** (clasificator Meta, rulează local) + euristici + **allowlist de tool-uri și domenii** + filtru PII cu regex pentru CNP/telefon/email + **canary tokens** în documentele RAG | Apărare în straturi *și* în interiorul stratului AI. *Notă: LLM Guard (protectai) ar fi fost arhivat în iulie 2026 (o singură sursă), deci verificăm înainte să ne bazăm pe el.* |
| Reguli | YAML în stil **Sigma** | Juriul recunoaște standardul; regulile se pot citi pe slide |
| Mapare | **MITRE ATT&CK** (fizic și digital, ex. T1046 Network Service Discovery, T1110 Brute Force) + **ATLAS** (AI) | Credibilitate de „industrie” |
| Dashboard | React/Vite sau HTML + Tailwind + Chart.js / vis-timeline | Vizual impecabil, pentru că demo-ul e jumătate din notă |
| Red team (bonus) | **garak** sau **promptfoo** rulat pe asistent → „scor de robustețe AI” | Arată că am testat apărarea, nu doar am construit-o |

### 5.5 Regulile de corelare (exemple pentru demo)

```yaml
- id: AEGIS-001
  name: Tailgating
  when: camera.person_count(zone) > rfid.swipes(zone, window=10s)
  severity: medium        # ATT&CK: Initial Access (fizic)

- id: AEGIS-002
  name: After-hours badge + network activity from same zone
  when: rfid.swipe(time ∉ shift) AND net.scan(src_zone == badge.zone, window=15m)
  severity: high

- id: AEGIS-003
  name: Impossible travel / cloned badge
  when: rfid.uid seen in zone A and zone B within < 30s
  severity: high

- id: AEGIS-010
  name: Cross-layer kill chain
  when: risk(zone, window=30m) includes ≥1 event from EACH layer {physical, digital, ai}
  severity: critical
  respond: [lock_badge, isolate_host, revoke_ai_session, notify]
```

**Scorul de risc:** fiecare eveniment adaugă puncte unei entități (zonă, actor sau asset), iar punctele scad exponențial în timp. Când evenimentele vin din straturi *diferite*, aplicăm un multiplicator. Ăsta e argumentul matematic pentru „multilayer”.

### 5.6 Interior „defence in depth” pe stratul AI (detaliu pentru Q&A)
1. **Input:** clasificator de injecție pe *tot* conținutul extern (documente, pagini web, rezultate de la tool-uri), nu doar pe mesajul utilizatorului.
2. **Context:** conținutul extern e marcat ca *date*, nu ca instrucțiuni (spotlighting și delimitatori). Pattern dual-LLM: modelul care citește documentul nu are acces la tool-uri.
3. **Tool-uri:** allowlist strictă, cu privilegii minime. `send_email` și `http_request` spre domenii externe cer **aprobare umană**.
4. **Output:** filtru PII (CNP, telefon, email) și detecție de canary token. Dacă un canary apare la ieșire, avem exfiltrare confirmată.
5. **Monitorizare:** fiecare decizie a firewall-ului devine un eveniment în SOC, mapat pe ATLAS.

---

## 6. Planul de 48h

*Rolurile sunt pentru 4 oameni; cu 3 oameni, Integrare și Pitch se împart între ceilalți.*

| Rol | Responsabilitate |
|---|---|
| **P1, Hardware/Fizic** | ESP32 + RFID + MQTT, webcam + YOLO, playbook-ul de blocare badge |
| **P2, Rețea/Backend** | FastAPI, schema de evenimente, senzorul de rețea, motorul de corelare |
| **P3, AI** | Asistentul spitalului (RAG + tool-uri), AI firewall, documentul „otrăvit” |
| **P4, Frontend/Pitch** | Dashboard, slide-uri, scenariul demo, video de backup |

| Interval | Obiectiv |
|---|---|
| **0–2h** | Citim criteriile și ponderile anunțate. Fixăm scenariul și schema de evenimente (*contractul* între oameni). Creăm repo-ul și structura. Un membru merge la training-urile obligatorii (Art. 6.6). |
| **2–12h** | Fiecare strat trimite **un eveniment real** în backend. Dashboard-ul afișează evenimente brute. |
| **12–20h** | Motorul de corelare + regula AEGIS-010. Primul demo cap-coadă (**demo integrat în prima jumătate a hackathonului**). |
| **20–24h** | Somn în ture. Nu sărim peste el, pentru că un pitch obosit pierde puncte. |
| **24–34h** | Playbook-urile de răspuns (LED/buzzer, revocare sesiune). Copilotul LLM. Rafinăm UI-ul (harta clădirii, kill-chain). |
| **34–40h** | **Feature freeze.** Repetăm demo-ul de 5 ori. Înregistrăm un **video de backup** al demo-ului. README cu arhitectură și contribuții. |
| **40–46h** | Slide-uri (`Cybersecurity_NumeEchipa`), repetiții pe pitch cu cronometru, pregătire de Q&A. |
| **< termen** | **Push final pe GitHub** (Art. 6.8) și upload slide-uri (Art. 6.9). Verificăm de două ori. |

**Reguli de echipă:**
- `main` trebuie să ruleze mereu.
- Facem commit-uri des. Istoricul arată că am lucrat în timpul evenimentului, ceea ce e util pentru Art. 5.3.
- **Pentru fiecare componentă hardware avem un simulator software**, ca demo-ul să nu depindă de un fir slăbit.

---

## 7. Demo (5 min, inclusiv Q&A) și pitch (5 + 2 min)

### Demo tehnic: maxim 3:30 de demonstrație, apoi Q&A
1. (0:00) Dashboard gol și „liniștit”. Spunem: *„Spitalul, ora 02:00.”*
2. (0:20) Tailgating live în fața camerei, cu un singur badge. Coloana *Fizic* devine portocalie.
3. (1:00) `nmap` live din terminal. Coloana *Digital* devine portocalie.
4. (1:40) Urcăm documentul otrăvit în asistent. Firewall-ul AI blochează exfiltrarea și arătăm *de ce* (scor clasificator + tool blocat).
5. (2:20) **Incident CRITICAL**, kill-chain pe timeline, LED roșu pe ușă, host izolat, rezumat scris de copilot.
6. (3:00) Contrast: *„Aceleași trei evenimente într-un SOC clasic = trei alerte Medium, ignorate.”*

### Pitch, structura de 5 minute
1. **Hook (30s):** *„Februarie 2024: 100 de spitale din România au trecut pe hârtie.”*
2. **Problema (45s):** silozuri, adică ușa, rețeaua și AI-ul nu vorbesc între ele, iar atacatorii exploatează cusăturile.
3. **Soluția (60s):** AEGIS, cu diagrama în trei straturi și corelarea.
4. **Cum funcționează (60s):** schema comună, reguli Sigma, scorul de risc cu multiplicator cross-layer, MITRE ATT&CK + ATLAS, AI firewall în cinci straturi.
5. **Impact și piață (45s):** spitale, infrastructură critică, NIS2, IMM-uri fără SOC dedicat. Hardware de sub 50 €, open-source.
6. **Ce urmează (30s):** integrări (Wazuh/Elastic, controlere reale de acces), detecție de patch-uri adversariale pe camere, verificare anti-deepfake la helpdesk.
7. **Închidere (10s):** sloganul.

### Întrebări probabile din partea juriului
- *„Cum reduceți fals-pozitivele?”* → Scorul cumulat cu decay; un singur strat nu declanșează niciodată Critical; există whitelist pe ture și roluri.
- *„Clasificatorul de prompt injection poate fi ocolit.”* → Corect, de aceea e doar **unul din cinci straturi**: tool-urile au privilegii minime, iar canary-ul de la ieșire prinde exfiltrarea chiar dacă input-ul trece.
- *„Ce se întâmplă dacă atacatorul compromite chiar camera sau ESP32-ul?”* → Segmentare pe VLAN separat, mesaje MQTT autentificate (TLS + credențiale per device) și heartbeat: dispariția unui senzor e ea însăși un eveniment.
- *„E scalabil?”* → Schema e compatibilă conceptual cu formatele standard (OCSF/ECS), iar ingestul se poate conecta la un SIEM real.
- *„Ce ați scris voi?”* → Arătăm secțiunea „Contribuții” din README (Art. 6.2).

---

## 8. Riscuri și planuri de rezervă

| Risc | Plan de rezervă |
|---|---|
| ESP32 sau RFID nu merge | Simulator de badge în UI (buton „swipe”) + telefonul pe post de cameră |
| Wi-Fi slab la eveniment | MQTT broker local și LLM local (Ollama); hotspot de pe telefon |
| YOLO prea lent | Model nano la rezoluție mică, procesăm 1 cadru din N |
| LLM-ul local e slab | Prompt-uri scurte, scenariu RAG fix; la nevoie, API cloud cu cheie |
| Demo-ul live cade | Butonul „Replay attack” reproduce scenariul din evenimente înregistrate + video de backup |
| Timpul | Prioritate: (1) corelare + dashboard, (2) stratul AI, (3) hardware real, (4) copilot LLM, (5) red-team cu garak/promptfoo |

---

## 9. Checklist de logistică

- [ ] Hardware: ESP32 ×2, RC522 + 3–4 carduri sau brelocuri, LED-uri, buzzer, reed switch, breadboard, cabluri, webcam USB, prelungitor, hub USB
- [ ] Un Raspberry Pi sau un laptop secundar pe post de „atacator” (nmap)
- [ ] Modele descărcate *înainte* de Wi-Fi-ul aglomerat: YOLO nano, LLM pentru Ollama, Prompt Guard 2
- [ ] Toți membrii au semnat regulamentul și l-au urcat; acordul parental unde e cazul (Art. 4.12–4.13)
- [ ] Training-urile obligatorii ale categoriei Cybersecurity sunt acoperite (Art. 6.6)
- [ ] Repo public pe GitHub, cu README: problemă, arhitectură, cum se rulează, **contribuții**, surse
- [ ] Slide-uri denumite `Cybersecurity_NumeEchipa`, urcate la timp

---

## 10. Ce rămâne de verificat

- ~~Textul temei~~ **confirmat:** tema a fost anunțată la start (nu apare în regulament): *Multilayer cyber defence — digital, AI and physical surface*.
- **Ponderile criteriilor de jurizare**, anunțate de juriul categoriei (Art. 7.5). Le notăm și ajustăm planul.
- Sponsorii sau partenerii categoriei Cybersecurity și premiile. Nu sunt publicate; dacă un sponsor are un produs (ex. un SIEM), o integrare cu el poate aduce puncte.
- ID-urile MITRE ATLAS, care trebuie confirmate pe atlas.mitre.org înainte de slide-uri.
- Starea proiectului LLM Guard (arhivat sau nu).

---

## Surse

**Despre concurs**
- [PoliHack — site oficial (OSUT Cluj)](https://polihack.osut.org/)
- [PoliHack — ediții anterioare](https://polihack.osut.org/past-editions-2)
- Regulamentul PoliHack v.20 (Google Doc din link-ul „Regulations” de pe site)
- [ViaClujTV — PoliHack](https://viacluj.tv/polihack-hackathonul-care-transforma-ideile-tinerilor-in-solutii-reale/)

**Context România**
- [SecurityWeek — Ransomware Attack Knocks 100 Romanian Hospitals Offline](https://www.securityweek.com/ransomware-attack-knocks-100-romanian-hospitals-offline/)
- [Brandefense — Romanian hospital information system ransomware attack](https://brandefense.io/knowledge-hub/incidents/romanian-hospital-information-system-ransomware-attack/)
- [Brandefense — Romania cybersecurity landscape](https://brandefense.io/knowledge-hub/countries/romania/)
- [Romania Journal — sectoare vizate (raport DNSC)](https://www.romaniajournal.ro/society-people/law-crime/russian-hackers-target-bcr-rompetrol-hospitals-and-government/)
- [Energynomics — 70% din companiile românești vulnerabile](https://www.energynomics.ro/en/more-than-70-of-romanian-companies-completely-vulnerable-to-cyberattacks/)
- [Romania Rising — deficit de specialiști, deepfake în fraude](https://www.romania-rising.com/romania-faces-shortage-of-it-and-cybersecurity-specialists-report-shows/)

**Securitate AI**
- [CSA — OWASP Top 10 for LLM Applications 2026: what changed](https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters)
- [HackerOne — OWASP Top 10 for LLMs 2025](https://www.hackerone.com/ai/owasp-top-10-llms-2025)
- [Data Governance for Generative and Agentic AI (arXiv) — matrice de controale](https://arxiv.org/pdf/2610.33605)
- [MITRE ATLAS now has agentic attack techniques (DEV)](https://dev.to/brennhill/mitre-atlas-now-has-agentic-attack-techniques-3815)
- [CSA — ATT&CK and ATLAS Agentic Gap Analysis](https://labs.cloudsecurityalliance.org/research/csa-research-note-atlas-agentic-gap-analysis-20260327/)
- [MITRE D3FEND — AML.T0110](https://d3fend.mitre.org/offensive-technique/attack/AML.T0110/)
- [LlamaFirewall (arXiv)](https://arxiv.org/pdf/2505.03574)
- [Bypassing LLM Guardrails (arXiv)](https://arxiv.org/pdf/2504.11168)
- [AI agent guardrails tools 2026 (DEV)](https://dev.to/agdex_ai/best-ai-agent-security-guardrails-tools-in-2026-llm-guard-vs-nemo-vs-guardrails-ai-5e5d)
- [Mozilla any-guardrail — Prompt Guard](https://docs.mozilla.ai/any-guardrail/api-reference/index/prompt-injection/prompt-guard)
- [StationX — LLM Guard review 2026](https://app.stationx.net/articles/llm-guard)
- [Cyber Threat Intelligence for AI Systems (arXiv)](https://arxiv.org/html/2603.05068v1)

**Atacuri fizice asupra AI și convergență cyber–fizică**
- [Adversarial Camera Patch (arXiv)](https://arxiv.org/pdf/2312.06163)
- [TPatch: Triggered Physical Adversarial Patch (arXiv)](https://arxiv.org/pdf/2401.00148)
- [Projector-based adversarial patches (arXiv)](https://arxiv.org/html/2501.08258v1)
- [Honeywell — OT cybersecurity and physical security convergence](https://www.honeywell.com/us/en/insights/articles/why-ot-cybersecurity-and-physical-security-must-converge-in-critical-infrastructure.html)
- [SAWSOC (EU FP7) — publishable summary](https://cordis.europa.eu/docs/results/313/313034/final1-sawsoc-publishable-summary-final-v2-0.pdf)
- [SIA — Security Convergence 2024](https://www.securityindustry.org/wp-content/uploads/2024/02/SIA-Security-Convergence-2024.pdf)
- [Unified Security Operations Platform 2026](https://undercodetesting.com/the-death-of-the-siloed-soc-building-the-unified-security-operations-platform-for-2026-and-beyond-video/)
- [SHIELD: Multi-Layered AI Defense against Cyber-Physical-Cognitive attacks](https://www.academia.edu/160788850/SHIELD_A_Multi_Layered_AI_Defense_Framework_against_Hybrid_Cyber_Physical_Cognitive_CPC_Attacks)
