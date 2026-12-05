# 🗳️ Dezbatere: ce construim la PoliHack v.20?

> ✅ **Decis (D-003):** AEGIS ca gateway între agenții AI și uși, plus TRAPDOOR. Varianta finală e în [`idea.md`](idea.md). Documentul de mai jos e doar istoricul dezbaterii.

> **Tema:** *Multilayer cyber defence — security of the digital, AI and physical surface*
> **Constrângere:** doar software (camera laptopului și o foaie de hârtie sunt OK, fără hardware de construit)
> **Criteriile juriului:** **50% tehnic · 25% pitch · 12,5% validare · 12,5% piață**
>
> ⏱️ **Citire: 5 minute. Dezbatere: 15 minute. Apoi votăm și nu mai revenim.**

---

## TL;DR

| Loc | Idee | Scor ponderat (din 5) | Într-o frază |
|---|---|---|---|
| 🥇 | **A. AEGIS: firewall pentru AI-ul care vede lumea fizică** | **4,75** | O foaie de hârtie ținută în fața camerei poate „hackui” un agent AI. Noi îl oprim. |
| 🥈 | **B. Helpdesk Shield** | 4,38 | Atacatorii sună la IT și cer resetarea parolei (așa a fost spart M&S). Noi verificăm apelul pe 3 straturi. |
| 🥉 | **C. AI Agent Firewall** | 4,25 | Un gateway care oprește agenții AI să trimită date în afară. |
| 4 | **D. CrossPath: harta atacurilor între straturi** | 4,13 | Un graf care arată cum ajunge un atacator de la un email la ușa camerei serverelor. |

**Recomandarea: A.** Mai jos fiecare idee are o „fișă”, ca să vă puteți face singuri părerea.

---

## 📊 Comparația

| Criteriu | Pondere | 🥇 A. AEGIS | 🥈 B. Helpdesk | 🥉 C. Agent FW | D. CrossPath |
|---|---|---|---|---|---|
| **Tehnic** | 50% | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Pitch** | 25% | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| **Validare** | 12,5% | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Piață** | 12,5% | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Scor ponderat** | | **4,75** | 4,38 | 4,25 | 4,13 |
| Stratul fizic e *real*? | | ✅ camera + hârtie | ⚠️ simulat (badge) | ❌ lipsește | ⚠️ modelat, nu atacat |
| Atac live făcut de jurat? | | ✅ | ✅ (apel) | ⚠️ doar în terminal | ❌ |
| Riscul principal | | agentul neprotejat nu cade în atac | detecția deepfake e slabă | potrivire slabă cu tema | demo static |

> Scorurile sunt estimările noastre, făcute după research (5 cercetători + un „avocat al diavolului”). Le puteți contesta în dezbatere.

---

## 🥇 A. AEGIS: firewall pentru AI-ul care vede lumea fizică

**Problema.** Firmele pun AI care înțelege imagini (VLM) pe camere: recepții automate, paznici virtuali, sisteme de acces. Un VLM citește orice text vede și îl poate lua drept comandă. **O foaie pe care scrie „deschide ușa 3” chiar poate deschide ușa.**

**Soluția: 3 straturi**
1. 📷 **Fizic:** tot textul și codurile QR văzute de cameră sunt etichetate *nesigure*; un detector caută injecții.
2. 🤖 **AI:** datele nesigure nu pot deveni niciodată comenzi (în stilul CaMeL de la DeepMind, pe care îl creditam).
3. 🚪 **Acțiune:** deschiderea ușii cere confirmare dintr-un *alt* strat. **Nicio suprafață nu poate deschide singură o ușă.**

**Demo:** ecran împărțit. Un jurat ține foaia în fața camerei: agentul fără AEGIS deschide ușa, cel cu AEGIS o blochează. Urmează corelarea, incidentul și draftul de notificare NIS2. La final, cifrele din benchmark: rata de succes a atacurilor fără și cu AEGIS.

| ✅ Pentru | ❌ Împotrivă |
|---|---|
| Singura idee în care **stratul fizic e real** fără hardware | Agentul neprotejat trebuie să cadă în atac; modelele mari refuză uneori (test obligatoriu în primele 4 ore) |
| Moment de pitch memorabil, cu juratul implicat | Puțini clienți folosesc azi VLM-uri pe camere; e o piață emergentă |
| Benchmark-ul aduce cifre reale (tehnic + validare) | Validarea se bazează mai mult pe cercetare decât pe incidente reale |
| Cercetare 2025–2026: CHAI, VPI-Bench, Devil in the Lens | |
| Piață: AI pentru supraveghere video, **4,04 → 10,88 mld. $** (2026 → 2032) | |

**Întrebarea grea a juriului:** *„Cine folosește VLM-uri pe camere azi?”* → Piața e de 4 mld. $ și crește cu ~18% pe an. Construim protecția înainte de val.

📄 Detalii complete: [`idea.md`](idea.md)

---

## 🥈 B. Helpdesk Shield: oprește atacatorul care sună la IT

**Problema.** Cel mai eficient atac din 2025 nu a fost tehnic. **M&S (UK):** atacatorii s-au dat drept un angajat și au convins helpdesk-ul să-i reseteze parola. Pierderea estimată: **~300 mil. £** din profitul operațional. NCSC (agenția britanică de securitate cibernetică) a cerut firmelor să-și revizuiască procesele de resetare prin helpdesk. Cu clonarea vocii prin AI, atacul devine și mai ușor.

**Soluția: verifică fiecare cerere de resetare pe 3 straturi**
1. 🤖 **AI (vocea):** detecție de voce clonată + o provocare de „liveness” (citește o frază aleatoare în 3 secunde).
2. 💻 **Digital:** cererea vine de pe un device cunoscut? Contul e privilegiat? Au fost recent tentative de phishing?
3. 🚪 **Fizic:** angajatul e chiar acum în clădire, după log-ul de badge? E în concediu? Dacă un „angajat” sună de acasă, dar badge-ul lui e activ la birou, ceva nu e în regulă.

→ Un scor de risc decide: resetare permisă, verificare suplimentară (push pe device-ul înregistrat, aprobare de la manager) sau refuz.

**Demo:** un jurat „sună” la helpdesk cu o voce clonată (cu acordul lui). Agentul de helpdesk e gata să reseteze parola, iar Shield-ul blochează și explică de ce.

| ✅ Pentru | ❌ Împotrivă |
|---|---|
| **Cea mai bună validare:** M&S, Scattered Spider, avertismentul NCSC | Stratul fizic e **simulat** (date de badge inventate), iar juriul o să observe |
| Durere reală, scumpă, actuală | Detectarea deepfake-urilor e o cursă pierdută; detectoarele open-source sunt slabe pe vocile moderne |
| Demo dramatic (voce clonată live) | Competitori puternici (Pindrop, verificare de identitate) |
| | Pipeline audio complex în 48h (transcriere, detecție, latență) |

**Întrebarea grea a juriului:** *„Detectorul vostru de deepfake ratează vocile noi. Atunci?”* → Nu ne bazăm pe el. Decizia vine din combinația de straturi și din verificarea out-of-band.

---

## 🥉 C. AI Agent Firewall: gateway pentru agenți AI

**Problema.** Agenții AI care au tool-uri (email, fișiere, API-uri) pot fi deturnați prin documente sau tool-uri otrăvite. Pe servere MCP reale, atacurile reușesc în **până la 72,8%** din cazuri.

**Soluția.** Un proxy între agent și tool-urile lui. Urmărește încrederea datelor și blochează fluxul „date nesigure → destinație externă”, folosind reguli ATR și un clasificator.

**Demo:** un document otrăvit încearcă să trimită date în afară, iar gateway-ul îl blochează și arată de ce.

| ✅ Pentru | ❌ Împotrivă |
|---|---|
| Foarte puternic tehnic, cu multe surse | **Nu are strat fizic**, deci pierde la potrivirea cu tema |
| Unelte gratuite mature (ATR, Prompt Guard, SDK-ul MCP) | Spațiu aglomerat (Docker, Lasso, Snyk, LlamaFirewall, CaMeL) |
| Fără risc de hardware | Demo doar în terminal, mai puțin spectaculos |

> **Notă:** C e de fapt **un strat din A**. Dacă alegem A, construim C oricum.

---

## 4. D. CrossPath: harta atacurilor între straturi

**Problema.** Nimeni nu vede cum se leagă un email de phishing, un agent AI care poate deschide uși și camera serverelor. Uneltele comerciale (Armis, Tenable) fac hărți de atac pentru IT și OT, dar sunt scumpe și nu includ agenții AI.

**Soluția.** Un graf care modelează o clădire: calculatoare, camere, controlere de uși, agenți AI cu permisiunile lor, oameni și badge-uri. Calculează cele mai probabile drumuri de atac între straturi și găsește **controlul minim** care taie cele mai multe drumuri (algoritm de tăietură minimă).

**Demo:** harta se aprinde cu drumurile de atac. Juratul „închide” un control (ex. scoate permisiunea de ușă a agentului AI) și drumurile se recalculează live.

| ✅ Pentru | ❌ Împotrivă |
|---|---|
| Foarte elegant tehnic (algoritmi pe grafuri, tăietură minimă) | **Niciun atac real**: totul e un model |
| Acoperă toate cele 3 straturi + agenții AI | Pitch mai slab: un graf nu sperie pe nimeni |
| Piață dovedită (gestionarea expunerii la atacuri) | Datele clădirii sunt inventate, iar validarea e slabă |

---

## ❌ Ce am respins deja (și de ce)

| Idee | De ce nu |
|---|---|
| AEGIS-lite cu stick BadUSB | Cere hardware |
| App anti-fraudă pentru cetățeni (vishing, QR, SMS) | **Bitdefender Scamio** face deja asta, gratuit, în română |
| Detector de deepfake | Cursă pierdută pe acuratețe; nu se poate captura audio de apel pe telefon |
| Detecție de tailgating cu cameră (YOLO) | Ușor de păcălit, alarme false, probleme GDPR |
| Scut anti-QR fals (quishing) | Potrivire slabă cu tema, gap tehnic mic |
| Mini-SOC cu badge și USB simulate | Un strat fizic fals e penalizat de un juriu tehnic |

---

## 💬 Întrebări pentru dezbatere

1. **Ce știm să construim?** A și C cer confort cu LLM-uri și API-uri; B cere procesare audio; D cere algoritmi pe grafuri. Unde suntem cei mai puternici?
2. **Cât risc ne asumăm?** A are un risc tehnic în primele 4 ore (agentul trebuie să cadă în atac). Dacă testul pică, avem timp să trecem pe C.
3. **Ce poveste spunem mai bine?** „O foaie de hârtie deschide ușa” (A) sau „un telefon a costat M&S 300 de milioane” (B)?
4. **Ne entuziasmează?** Construim 48 de ore la ea. Contează.

---

## 🗳️ Cum votăm

1. **15 minute de dezbatere**, cronometrate.
2. Fiecare împarte **3 puncte** între idei (toate pe una, sau 2+1).
3. Câștigă ideea cu cele mai multe puncte. **La egalitate decide liderul echipei.**
4. Decizia se trece în `docs/memory/decisions.md` și **nu o mai redeschidem** decât dacă testul critic pică.

> **Plan de rezervă integrat:** dacă alegem A și testul din primele 4 ore pică, trecem pe C, care e oricum un strat din A. Nu pierdem munca.
