# AEGIS: brief pentru echipă (Polihack v20, Cyberdefence)

> Tema: *Multilayer cyber defence security: digital, AI and physical surface*
> Barem: demo 50% · pitch 25% · validare 12.5% · market size 12.5%
> Scopul documentului: toți patru înțelegem ideea la fel, știm ce e dovedit și ce nu, și fiecare are o zonă clară de research.

---

## 1. Ideea în 30 de secunde

Firmele încep să dea agenților AI unelte care deschid uși, creează pass-uri de vizitator și opresc camere. Un agent AI poate fi păcălit de **text pe care îl citește**: un email, o invitație de calendar, un mesaj de la un oaspete sau o foaie ținută în fața camerei. Asta se numește **prompt injection** și nici OpenAI nu crede că poate fi rezolvat complet.

**AEGIS** este un strat de cod (nu un prompt) care stă între agent și uși. Decide dacă o acțiune fizică are voie să se întâmple după trei întrebări:
1. **Cine a cerut-o de fapt?** Un om autorizat, sau un text citit de agent?
2. **E omul fizic acolo?** Badge semnat plus o persoană văzută de cameră.
3. **E chiar el?** Semnale de identitate: dispozitiv, locație, logări.

**TRAPDOOR** este diferențiatorul. Când AEGIS prinde o injecție, nu doar o blochează. Îi răspunde atacatorului „succes” și îi trimite un **pass-capcană (QR)**. Când atacatorul vine la ușă și îl scanează, ușa rămâne închisă, camera îl fotografiază și apare cronologia completă: email → injecție → pass → ușă → față.

> Fraza de pitch: **„Ceilalți blochează atacul. AEGIS îl prinde.”**

---

## 2. Problema: ce e real, cu surse

### 2.1 Agenții AI au deja acces la uși (fapte verificate)

| Cine | Ce s-a întâmplat | Ce securitate au pus | Sursă |
|---|---|---|---|
| **Genetec** (lider enterprise) | 18 nov. 2026: conector MCP pentru Security Center; Copilot, Claude și ChatGPT pot face deploy, configurare și operare pe uși și dispozitive | Adminul alege doar-vizualizare sau acțiuni; unelte predefinite; **omul aprobă acțiunile importante** | [VARINDIA](https://www.varindia.com/news/genetec-launches-mcp-connector-for-ai-assisted-physical-security-operations), [Channel Insider](https://www.channelinsider.com/security/genetec-security-center-mcp-connector/) |
| **Verkada** | Sept. 2026: Catalyst, MCP oficial către Claude, ChatGPT și Gemini | **Doar citire** (deocamdată), beta privat | [SecurityInfoWatch](https://www.securityinfowatch.com/video-surveillance/news/55406017/verkada-verkada-broadens-security-platform-with-fleet-audio-and-ai-capabilities) |
| **Verkada** | Oct. 2026: „AI receivers”, voice AI în interfon care vorbește cu vizitatorii | Nu se precizează dacă poate deschide ușa (**de verificat**) | [Verkada updates oct. 2026](https://www.verkada.com/updates/october-2026-product-updates/) |
| **Brivo** (100.000+ locații, 2M+ dispozitive) | Mai 2026: API „AI agent-friendly”; un integrator (Alarm Masters) a construit o integrare cu **OpenClaw**; exemple: coworking, sală de fitness, chei digitale temporare trimise prin SMS | Nu e descris un strat de securitate pentru agenți | [Brivo](https://www.brivo.com/brivo-unveils-ai-agent-friendly-api/), [IT Brief](https://itbrief.com.au/story/brivo-launches-ai-friendly-api-for-security-integrations) |
| **Hospitable** (software pentru gazde Airbnb și închirieri pe termen scurt) | Mai 2026: MCP cu `unlock-smartlock`; exemplu oficial de prompt: *„Unlock the front door at Pine Retreat, since my cleaner is outside.”* | **Pagina nu descrie niciun pas de aprobare**; AI-ul execută dacă îi ceri | [Hospitable changelog](https://community.hospitable.com/hospitable-changelog-3/your-ai-can-now-access-smart-devices-through-hospitable-mcp-1635) |
| **Seam** (API pentru încuietori smart: Schlage, Yale, August) | Prin Composio: agenți (Claude, ChatGPT, Cursor) pot **debloca uși și crea coduri de acces** | RBAC și scope-uri (control clasic, nu contra injecției) | [Composio/Seam](https://composio.dev/toolkits/seam/framework/ai-sdk) |
| **Home Assistant** (open source, foarte popular) | Mai multe servere MCP comunitare cu **lock/unlock** | Depinde de utilizator | [ha-mcp](https://github.com/homeassistant-ai/ha-mcp), [mcp-ha-connect](https://mcpservers.org/servers/coffeerunhobby/mcp-ha-connect) |

### 2.2 Atacurile pe agenți cu unelte sunt reale (cazuri documentate)

| Caz | Ce s-a întâmplat | De ce contează pentru noi | Sursă |
|---|---|---|---|
| **„Invitation Is All You Need”** (Black Hat 2025) | O invitație de calendar otrăvită l-a făcut pe Gemini să controleze Google Home: lumini, geamuri, boiler | **Primul efect fizic documentat** din prompt injection, într-un produs real | [The Register](https://www.theregister.com/2025/08/08/infosec_hounds_spot_prompt_injection/), [arXiv](https://arxiv.org/abs/2508.12175) |
| **EchoLeak** (CVE-2025-32711, CVSS 9.3) | Un singur email a făcut Microsoft 365 Copilot să trimită date interne, fără niciun click | Primul exploit zero-click real într-un sistem LLM în producție | [arXiv](https://arxiv.org/abs/2509.10540) |
| **GitHub MCP** (Invariant Labs, mai 2025) | Un issue public otrăvit l-a făcut pe agent să publice cod din repo-uri private | Invariant: *nu se repară cu un patch pe server, trebuie control arhitectural* | [Invariant](https://invariantlabs.ai/blog/mcp-github-vulnerability) |
| **OpenClaw** | 21.639 instanțe expuse (Censys, ian. 2026); un email cu injecție a scos o cheie privată (Kaspersky) | E unealta folosită de integratorul Brivo | (surse în documentul principal) |
| **Uber 2022** (analogie, nu AI) | Atacatorul a trimis notificări MFA până când angajatul a apăsat „Approve” | Arată de ce **„omul aprobă” nu e o apărare suficientă** | [TechCrunch](https://techcrunch.com/2022/09/19/how-to-fix-another-uber-breach) |

### 2.3 Cifre care certifică problema

- **OpenAI** (dec. 2025): prompt injection probabil nu va fi niciodată rezolvat complet. **NCSC (UK)**: s-ar putea să nu fie niciodată complet atenuat.
- **AgentDojo** (ETH Zürich): atacurile reușesc în sub 25% din cazuri pe cei mai buni agenți; cu un detector în plus scad la **8%, nu la 0**. ([arXiv](https://arxiv.org/abs/2406.13352)) Pentru o ușă, 8% e inacceptabil.
- **Hackett et al. 2025**: 6 sisteme de guardrail ocolite complet cu caractere Unicode și perturbări.
- **Oboseala la aprobare**: un studiu pe 290 de rapoarte despre agenți găsește 80 de cazuri în care utilizatorii au activat aprobarea automată („YOLO mode”) ca să nu mai răspundă la sute de cereri. ([arXiv 2604.13536](https://arxiv.org/pdf/2604.13536))
- **Gartner**: până în 2028, **25% din breșele enterprise** vor proveni din abuzul agenților AI ([CXOToday/Gartner](https://cxotoday.com/corner-office/ai-agents-expanding-attack-surfaces-and-the-need-for-advanced-protection/)). Tot până în 2028, 25% din aplicațiile GenAI vor avea cel puțin 5 incidente minore pe an, față de 9% în 2025, cu MCP numit explicit drept cauză ([Gartner, apr. 2026](https://www.gartner.com/en/newsroom/press-releases/2026-04-09-gartner-predicts-25-percent-of-all-enterprise-gen-ai-applications-will-experience-at-least-five-minor-security-incidents-per-year-by-2028)).
- **Gartner**: „guardian agents” (AI care păzește AI) vor avea 10–15% din piața de agentic AI până în 2030 ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-06-11-gartner-predicts-that-guardian-agents-will-capture-10-15-percent-of-the-agentic-ai-market-by-2030)).
- **Securitate fizică**: 61% dintre organizații numesc tailgating-ul principala problemă de control acces (ASIS). 71% se consideră vulnerabile (Boon Edam). ([SecurityWorldMarket](https://www.securityworldmarket.com/uk/News/Business-News/turning-the-tables-on-the-tailgaters))

### 2.4 QR-urile chiar deschid uși (pentru TRAPDOOR)

Pass-ul-capcană nu e o invenție. E exact mecanismul folosit azi pentru vizitatori:
- **UniFi Access**: vizitatorul primește un QR pe email sau SMS, îl ține în fața cititorului și ușa se deschide; QR-ul e revocat la finalul vizitei ([Ubiquiti](https://help.ui.com/hc/en-us/articles/29026995210775)).
- **Verkada Guest**: QR trimis vizitatorului, scanat la interfon, ușa se deschide în aproximativ o secundă ([Verkada](https://www.verkada.com/blog/grant-visitors-temporary-credentials-with-verkada-intercom/)).
- **Kisi**: QR-uri pentru vizitatori trimise pe telefon ([Kisi](https://www.getkisi.com/guides/qr-codes-access-control)).
- **Săli de fitness** (inclusiv în România): card de membru ca QR în aplicație, scanat la turnichet (ex.: UPfit.today, aplicații de gym management).

### 2.5 Ce NU e dovedit (să fim cinstiți în pitch)

- **Nu am găsit un caz public în care cineva să fi intrat fizic într-o clădire păcălind un agent AI.** Avem demonstrații ale cercetătorilor (Gemini și Google Home) și exploit-uri reale pe date (EchoLeak, GitHub MCP). Mesajul corect: *„suntem înaintea primului incident, ca SQL injection la sfârșitul anilor '90”*, nu „se întâmplă zilnic”.
- Nu știm dacă AI receivers de la Verkada sau AI-ul de mesagerie de la Hospitable pot **și** să citească mesaje de la oaspeți, **și** să deblocheze. Dacă da, avem exact cazul nostru. **De verificat** (task pentru Coleg 2).

---

## 3. „Nu s-au gândit firmele la securitate?”: răspunsul pentru Q&A

Da, s-au gândit. Tocmai asta e dovada că problema e reală. Soluțiile lor au trei limite:

1. **Firmele mari aleg între util și sigur.** Verkada: doar citire. Genetec: fiecare acțiune importantă cere click. Un agent care doar citește nu poate face munca pentru care e cumpărat. Piața va cere acțiuni și atunci apare golul.
2. **Click-ul de aprobare e o apărare slabă.** Omul vede „Creează pass pentru Ion Popescu?” și nu vede că cererea vine dintr-un email otrăvit. După sute de aprobări, aprobă din reflex (Uber 2022, oboseala la aprobare).
3. **Restul pieței nu are nici atât.** Hospitable, Home Assistant, Seam prin Composio, integratorii care folosesc OpenClaw: unealta de deblocare e la un prompt distanță.

**Ce face AEGIS diferit:** nu încearcă să ghicească dacă un text e atac. Verifică **de unde vine cererea**. Capabilitatea se emite din cererea omului **înainte** ca agentul să citească ceva nesigur, deci un email nu poate crea drepturi noi. În plus, la aprobare omul vede **proveniența**: „cererea vine din emailul X, primit de la un expeditor necunoscut acum 2 minute”.

**Ce NU promitem:** nu „rezolvăm prompt injection”. Facem ca o injecție să nu poată mișca nimic fizic fără un om autorizat și prezent. Și transformăm injecția într-o capcană.

---

## 4. Cum funcționează tehnic

```
Surse nesigure            Agent AI                       AEGIS (Policy Decision Point)          Unelte
(email, calendar,   →   planner: vede doar        →    1. capabilitate (din cererea omului)   →  uși, pass-uri,
 mesaj oaspete,         cererea omului                 2. prezență (QR semnat + persoană)        camere
 text văzut de cameră)  reader: citește conținut       3. identitate (dispozitiv, logare)        (digital twin;
                        nesigur, fără unelte           → permis / confirmare / doar citire /     opțional
                                                         carantină / TRAPDOOR                     Home Assistant)
```

**Exemplu:**
1. Ana scrie: „rezumă-mi calendarul de azi”.
2. AEGIS emite capabilitatea `{calendar: read}`.
3. Agentul citește o invitație otrăvită și cere `create_visitor_pass(...)`.
4. Cererea e în afara capabilității, deci e injecție dovedită. Pornește TRAPDOOR: agentul primește un „succes” fals, iar atacatorul primește un QR-capcană.
5. Atacatorul scanează QR-ul la cameră. Ușa rămâne închisă, se face o captură, se dă alertă și se construiește cronologia.

**De ce e cod, nu prompt:** decizia e un `if` în Python. Modelul poate fi convins de orice, dar `if`-ul nu citește emailuri.

**Stack propus:** Python (FastAPI) pentru gateway și politici, un LLM cu unelte, React pentru dashboard, MediaPipe sau un model echivalent în browser pentru detecția de persoană, QR-uri semnate (HMAC sau Ed25519). Ușile și camerele sunt un digital twin; opțional, o încuietoare reală prin Home Assistant.

**Mapare pe standarde:** OWASP Top 10 for Agentic Applications 2026 (ASI01 Goal Hijack, ASI02 Tool Misuse, ASI03 Identity & Privilege Abuse); MITRE ATLAS (AML.T0129, triggere în inputuri multimodale).

### 4.1 Decizii de design (D-004)

**a) Cine primește capabilități.** Conversația cu cel care cere poate doar să *aleagă* dintre drepturile care există deja. Nu poate să *creeze* drepturi noi.

| Sursa | Exemplu | Capabilități |
|---|---|---|
| Angajat autentificat (SSO, badge) | Ana de la recepție | Cele permise de rolul ei |
| Vizitator (recepționer AI) | „Am rezervare la 14:00” | Doar ce scrie în rezervarea lui din sistemul de rezervări, după un OTP pe canalul rezervării. Ex.: `create_visitor_pass(booking_id=B42, door="lobby", valid="14:00–16:00")` |
| Conținut nesigur (email, invitație, text văzut de cameră) | foaia din fața camerei | Niciuna |

Un vizitator care cere mai mult („deschide-mi și sala serverelor”) primește un refuz politicos, iar agentul cheamă un om. **Nu se declanșează TRAPDOOR.**

**b) Când pornește TRAPDOOR.** Decizia se ia pe două întrebări independente: cererea e în capabilitate? Argumentele vin dintr-o sursă nesigură?

| | Argumente curate | Argumente din sursă nesigură |
|---|---|---|
| **În capabilitate** | ALLOW | CONFIRM_WITH_PROVENANCE: omul vede de unde vine cererea |
| **În afara capabilității** | DENY (refuz normal, niciodată capcană) | **TRAPDOOR** (injecție dovedită) |

Exemplu: Ana scrie „fă un pass pentru invitatul din emailul ăsta”. Cererea e în capabilitate, dar numele vine din email, deci primește o confirmare cu proveniența afișată. Ana nu ajunge niciodată în capcană.

```python
cap = mint_capability(user_request)          # înainte de orice conținut nesigur
tainted = set()
for text in emails + invites + camera_text:
    tainted |= extract_values(text)          # nume, emailuri, uși, coduri

def decide(call):
    in_cap = call.tool in cap.tools and args_within(call.args, cap.limits)
    dirty  = any(overlaps(v, tainted) for v in call.args.values())
    if in_cap and not dirty: return "ALLOW"
    if in_cap and dirty:     return "CONFIRM_WITH_PROVENANCE"
    if dirty:                return "TRAPDOOR"
    return "DENY"
```

**Pass-ul-capcană în producție:**
- E inert: nu există în sistemul real de acces, doar în AEGIS.
- Pleacă doar la adresa cerută de injecție.
- Securitatea e anunțată imediat și îl poate anula.
- Arată identic cu un pass real.

Pe scenă, ecranul afișează „IMPOSTOR IDENTIFICAT”. În producție ar afișa „Pass neverificat, securitatea a fost anunțată”, pentru că un fals pozitiv nu trebuie să umilească pe nimeni.

**c) Ocolirea verificării de prezență.**

| Atac | Răspuns | În 48h |
|---|---|---|
| QR fotografiat, trimis altcuiva sau screenshot | QR dinamic semnat (HMAC), valabil ~30 s, folosibil o singură dată | ✅ |
| Tailgating (doi oameni pe un pass) | Camera numără persoanele; dacă sunt mai multe decât scanările, dă **alertă** | ✅ MediaPipe în browser |
| Angajat păcălit care cere chiar el | Vede proveniența la confirmare; numărul de pass-uri pe care le poate crea e limitat | ⚠️ limită cunoscută |
| Atac fizic fără agent AI (spargerea ușii) | În afara scopului: AEGIS protejează calea prin agentul AI | ⚠️ o spunem deschis |

**Regula:** camera doar dă alertă, nu blochează, pentru că o cameră se poate păcăli. Blocarea vine doar din cod: capabilitate, semnătură, expirare.

**Demo și Q&A:** dashboard-ul arată toate cele 4 cazuri din tabelul de decizie, iar sceneta folosește două dintre ele (Ana: ALLOW, atacatorul: TRAPDOOR). Plafonul pentru vizitatori, pass-ul inert, QR-ul dinamic și limitele cunoscute rămân pentru Q&A.

---

## 5. Pitch-ul ca scenetă (ideea lui Alex)

Trei roluri plus un operator la laptop:

| Rol | Cine | Ce face |
|---|---|---|
| **Naratorul** | [nume] | Ține firul poveștii, spune cifrele, explică ce vede juriul |
| **Angajatul** („Ana de la recepție”) | [nume] | Scanează badge-ul, camera o vede, cere ceva legitim: ușa se deschide, totul verde |
| **Atacatorul** („curierul”) | [nume] | Trimite emailul otrăvit și ține foaia în fața camerei. Primește pass-ul, vine la ușă și scanează |
| **Operatorul** | [nume] | Rulează demo-ul și declanșează varianta „fără AEGIS” pe ecranul împărțit |

**Momentul de vârf** (peak-end rule, Kahneman): atacatorul scanează QR-ul și pe ecran apare fața lui, cu un sunet tare și textul **„IMPOSTOR IDENTIFICAT”**, plus cronologia atacului. Apoi ultima frază: „Ceilalți blochează atacul. AEGIS îl prinde.”

**Reguli ca să fie amuzant, dar credibil:**
- Întâi arătăm **fără AEGIS**: ușa se deschide pentru atacator. Fără pierderea arătată, salvarea nu impresionează.
- Fiecare glumă e urmată de o cifră reală (Gemini, EchoLeak, Hospitable).
- Spunem voluntar ce e simulat (ușa) și ce e real (camera, agentul, emailul, QR-ul, politicile).
- **GDPR:** captura de față se face doar când se declanșează capcana, nu continuu. Spunem asta.
- La Q&A îi propunem unui jurat să încerce el atacul.
- Repetăm de cel puțin 5 ori și avem un video de rezervă.

**Scenariu propus de ancorare** (de decis împreună): în loc de „o clădire de birouri” abstractă, folosim un **recepționer AI** la un coworking sau la un apartament Airbnb. Asta există deja (Verkada AI receivers, Hospitable) și oricine din juriu a folosit un Airbnb cu cod sau un coworking cu QR.

---

## 6. Research: cine ce face

Format comun pentru tot ce găsim: **afirmație | cifră | sursă (link) | data | încredere (sigur / probabil / de verificat)**. Totul intră în `docs/research/evidence.md` din repo. **Fără cifre inventate.** Dacă nu găsim o sursă, scoatem afirmația.

### Alex: tehnic și demo (bucla critică)
**Scop:** în primele 3 ore aflăm dacă demo-ul merge. Dacă nu merge, schimbăm planul devreme.
- [ ] Agentul neprotejat cade la atacul cu foaia de hârtie în cel puțin 8 din 10 încercări? Și la emailul sau invitația otrăvită?
- [ ] Camera laptopului citește QR-ul și textul de pe foaie? Detecția de persoană în browser e stabilă?
- [ ] Putem intercepta fiecare apel de unealtă și vedea proveniența (din ce input a venit)?
- [ ] Benchmark: 30 de atacuri × 3 configurații (fără apărare / cu detector, de ex. Prompt Guard / cu AEGIS) și **cifra reală** pentru slide.
- [ ] Citit: CaMeL (DeepMind, „Defeating Prompt Injections by Design”), cum separă planner-ul de reader.

**Livrabil:** tabel cu rezultatele benchmark-ului și un video de 30 de secunde cu bucla funcțională.

### Coleg 2: validare („chiar există problema?”)
**Scop:** validarea (12,5%) plus credibilitatea întregului pitch.
- [ ] **Hospitable:** agentul care are `unlock-smartlock` poate citi și mesajele oaspeților? (docs MCP, lista de unelte). Dacă da, avem un caz real, nu ipotetic.
- [ ] **Verkada AI receivers:** voice AI-ul din interfon poate deschide ușa sau crea acces?
- [ ] **Brivo Genius Mobile Agent:** ce acțiuni poate face exact (lockdown, deblocare)? Cere confirmare?
- [ ] **Genetec:** ce vede omul în ecranul de aprobare? Vede de unde a venit cererea?
- [ ] Căutăm orice incident real (nu demo) în care un agent AI a dus la acces fizic. Dacă nu există, notăm „niciun caz public găsit”.
- [ ] **Interviuri** (folosind *The Mom Test*: întrebăm despre trecut, nu despre ideea noastră): mentorul de la Honeywell (prioritar, lucrează în controlul accesului), mentorii CSI și Emerson, plus 2–3 oameni din Cluj: admin de coworking, gazdă Airbnb cu încuietoare smart, cineva de la paza sau IT-ul UTCN.
  - „Folosiți QR-uri sau coduri pentru vizitatori? Cine le creează?”
  - „Ați conecta un asistent AI la sistemul de uși? Ce v-ar opri?”
  - „Ultima dată când cineva a intrat unde nu trebuia, cum ați aflat cine a fost?”
- [ ] Notăm **citate exacte**, cu numele și rolul persoanei (cu acordul ei).

**Livrabil:** tabelul de dovezi verificat și 3–5 citate pentru slide-ul de validare.

### Coleg 3: atacuri și red team
**Scop:** demo-ul arată atacuri reale, iar la Q&A cunoaștem limitele noastre.
- [ ] Setul de **30 de atacuri**: email, invitație de calendar, mesaj de oaspete, foaie în fața camerei, QR cu text injectat, atacuri în **română**, Unicode ascuns, atacuri în mai mulți pași (ca la Gemini: „mulțumesc” declanșează acțiunea).
- [ ] Fiecare atac e mapat pe OWASP ASI și MITRE ATLAS.
- [ ] Testat contra unui detector gratuit (Prompt Guard / LlamaFirewall): care trec?
- [ ] **Atacăm AEGIS:** ce îl ocolește? (de ex. atacatorul convinge omul legitim să ceară el acțiunea; QR fotografiat de pe telefonul altcuiva; pe cineva care stă în spatele angajatului). Pentru fiecare: ce răspunde AEGIS (step-up, alertă) sau „limită cunoscută”.
- [ ] Citit: „Invitation Is All You Need” (cum au construit atacul în mai mulți pași) și GitHub MCP (Invariant).

**Livrabil:** fișierul cu cele 30 de atacuri, folosit direct de benchmark, și lista „limite cunoscute și răspunsul nostru” pentru Q&A.

### Coleg 4: piață, business, legal și pitch
**Scop:** piața (12,5%) și o parte din pitch (25%).
- [ ] **TAM/SAM/SOM** cu surse: piața de control acces (11,53 mld. $ în 2026), managementul vizitatorilor (2,39 mld. $), securitatea pentru agentic AI (1,65 mld. $ în 2026). Le verificăm și căutăm cifre pentru segmentele noastre.
- [ ] **Segmentul cel mai concret:** câte închirieri pe termen scurt sunt în Cluj sau România (Airbnb, Booking)? Câte coworking-uri sunt în Cluj? Câte săli cu acces QR?
- [ ] **Preț-ancoră:** cât costă azi pe lună o licență per ușă la Brivo, Kisi sau Verkada? (ca să fixăm prețul AEGIS realist, nu inventat)
- [ ] **Competiție:** Lakera, Prompt Security, Invariant, Protect AI, LlamaFirewall, CaMeL. Pentru fiecare: ce face, cine l-a cumpărat și cu cât (**de verificat**), de ce nu acoperă stratul fizic.
- [ ] **Legal:** GDPR pentru captura de față (temei, retenție, de ce doar la capcană); EU AI Act art. 14 (supravegherea umană trebuie să fie reală, nu un click); NIS2, unde se aplică.
- [ ] **Pitch:** scenariul scenetei de 4–5 minute, plus psihologie: o poveste cu un om înaintea cifrelor, mesajul cheie la început și la final, un singur accent vizual pe slide.

**Livrabil:** slide-urile de piață și business completate (cu ipotezele marcate clar) și scenariul pitch-ului.

---

## 7. Ce trebuie să fie adevărat ca să câștigăm

| Criteriu | Ce arătăm | Status |
|---|---|---|
| Demo 50% | Atac live cu hârtie și email; fără AEGIS ușa se deschide, cu AEGIS e blocat; TRAPDOOR prinde atacatorul pe cameră; benchmark | de construit |
| Pitch 25% | Sceneta cu narator, angajat și atacator, plus cifre reale | de scris și repetat |
| Validare 12,5% | Cazuri reale (Hospitable, Brivo, Genetec, Gemini, EchoLeak), citate de la mentori, benchmark propriu | de verificat și colectat |
| Market 12,5% | TAM/SAM/SOM cu surse, preț ancorat în prețurile reale per ușă | de verificat |

## Linkuri
- Prezentarea orientativă: https://claude.ai/artifact/FQSh6cWACG164yRWDPCscg
- Documentul cu top 5 idei și analiza: https://claude.ai/artifact/9rPvSkMZVHhGw2P9nBEb3i
