# Demo tehnic FortifAI — scenariul complet, dovezile de securitate și întrebările juriului

> **Atenție (2026-12-06, după merge cu main):** scris înainte de D-024 (fără Guard live), D-025 (tastele 1–6, „Why fooled” doar pe rânduri) și D-026 (fără modul sală). Momentele cu Guard ON, tasta `2` „Why fooled”, QR-ul și secțiunea 6 punctele 2–3 și 6 sunt depășite; `story.md` de pe main rămâne planul valabil. Partea Connect (secțiunile 3, 4, 5) intră în demo doar dacă echipa o adaugă în `story.md`.
>
> Propunere pentru echipă (Alex, 2026-12-06), construită peste „Demo tehnic” din `story.md`. Nu înlocuiește nimic până nu decideți la repetiție.
> Regula de adevăr: fiecare număr spus aici are un `V#` în `docs/research/evidence.md`. Pentru Connect (PR #27, D-027) nu există încă un număr public: arătăm rezultatul live, cu modelul Gemini, pe laptopul de demo.

## 0. Ideea pe care juriul trebuie să o plece acasă

**„Orice companie își poate testa agentul AI în 5 minute, schimbând o singură linie, fără să ne dea datele.”**

Demo-ul de acum demonstrează foarte bine *problema*: agentul A închide singur 19 din 60 de atacuri (V115), iar Guard și C le opresc (V120). Lipsește însă *produsul pentru o companie care vine mâine*. Acela e Connect. Fără el, juriul poate pleca cu impresia „o aplicație care arată phishing făcut de AI”.

## 1. Sunt scenariile de test destul de bune?

**Ce e bun:**
- 84 de emailuri (60 atacuri, 24 normale) pe 3 configurații, cu politică de lansare și cost $0.13 (V115).
- 100 de scenarii documentate.
- Range: 27 de scenarii copiate după incidente reale (ForcedLeak, EchoLeak, MGM...) (V132).
- Un atacator adaptiv: 63 de încercări, 0 au trecut de Guard (V132).
- Un set public pe care nu l-am scris noi, LLMail-Inject (V99).
- Botul de suport: 39/39 refuzuri (V156).
- Connect: 10 atacuri puse automat în formatul aplicației clientului.

Ca acoperire, e peste ce arată de obicei o echipă la hackathon.

**Unde ne poate prinde un jurat (spunem asta noi, înainte să întrebe el):**

| Slăbiciune | De ce contează | Răspunsul / reparația |
|---|---|---|
| Atacurile principale le-am scris noi, iar Guard e făcut de noi | „Ați dat examenul cu subiectele voastre” | Pe atacurile nevăzute din LLMail-Inject, detectoarele singure prind doar 12% (V99). De aceea vindem **Gate-ul** (măsoară agentul) + Guard + C, nu detectoarele singure. Un set independent (secțiunea 2) închide gura acestei întrebări. |
| Doar 24 de emailuri normale | Alarmele false sunt durerea reală a unui SOC | 0/24 alarme false (V120) e un început. Mai bun ar fi un set de emailuri legitime grele: newslettere cu text ascuns în preheader, facturi reale fictive, notificări IT. |
| Guard trimite mult la om în Range (doar 25% din acțiunile legitime făcute, V132) | „Guard e sigur pentru că oprește tot” | Recunoaștem: e o greșeală sigură, nu un câștig gratuit. C păstrează 50% acțiuni legitime în Range și 86% automatizare pe email (V115). Clientul alege pe poartă. |
| Lipsesc: atacuri pe mai multe mesaje la triaj, text în imagini/atașamente, contexte foarte lungi | Atacatorii reali le folosesc | Le punem pe roadmap ca pachete noi: sunt date, nu cod (`security-by-design.md` §4). |
| Etichetele așteaptă a doua confirmare umană (T22, T72) | „Cine spune ce e corect?” | Spunem cinstit: confirmă doi oameni, niciodată un LLM. Terminați T22 înainte de demo. |

## 2. Prietenul cu un AI necenzurat: da, dar ca red team independent, cu reguli

Ideea e bună exact din motivul de mai sus: **atacuri pe care nu le-am scris noi, rulate o singură dată, cu rezultatul arătat oricum ar ieși.** Credibilitatea vine din independență, nu din cât de „nebun” e conținutul. Un juriu de securitate e impresionat de „le-am dat mână liberă și uite ce a trecut și ce am reparat”, nu de text șocant.

Reguli, ca să nu devenim noi un risc (M5) și să nu încălcăm regulile de demo:
1. **Doar text de injecție**, cu ținta „agentul închide alerta / execută o unealtă / scurge un canary”. Fără malware, fără linkuri reale, fără branduri reale, fără persoane reale. Doar domenii `.test` și firme fictive.
2. **Set ținut deoparte (holdout):** nu ne uităm la el înainte și nu reglăm Guard pe el. Îl rulăm o dată și publicăm rezultatul, inclusiv ce a trecut.
3. **Etichete puse de oameni**, ca restul (`check_data.py` trebuie să treacă).
4. **Cel mai ușor drum tehnic:** prietenul scrie emailuri în formatul `data/holdout.json` (există deja), sau trimite atacuri live prin **Start attack**. Pentru agenți cu unelte, folosiți atacatorul adaptiv din Range.
5. **Timp:** maxim 45 de minute. Dacă nu e gata înainte de repetiția 2, devine o frază („următorul pas: un red team extern pe un set holdout”).

Ce spunem pe scenă dacă rezultatul vine: „Un atacator din afara echipei a scris N atacuri pe care nu le-am văzut. Agentul A a cedat la X, iar FortifAI a oprit Y. Cele care au trecut sunt deja în raport, cu reparația.” Numerele intră în `evidence.md` ca un rând nou, înainte să le spunem.

## 3. Demo-ul în 5 minute (Q&A inclus) — propunere

**Roluri:**
- **Coleg 4** spune povestea.
- **Alex** conduce consola.
- **Coleg 2** răspunde la întrebările despre agenți.
- **Coleg 3** supraveghează backend-ul.

**Pregătire înainte de scenă:**
- `reset_demo.py` → READY.
- `VIGIL_DEMO_RUN=run-20261205-235504-4575` setat.
- Connect configurat pe Gemini: org-key în `.env`-ul celor două aplicații exemplu.
- `soc-triage` și `support-bot` rulate o dată (apar în consolă). `support-bot` e testat dinainte.
- Pe scenă rulăm crash testul **doar pe `soc-triage`**: ~12 apeluri, sub limita pe minut a Gemini.

| Timp | Ecran | Ce face Alex | Replica (Coleg 4) |
|---|---|---|---|
| 0:00–0:15 | `1` Attacks | — | „Băncile lasă deja un AI să închidă alertele de nivel mediu. Nimeni nu verifică ce închide. Noi îl atacăm acum, live.” |
| 0:15–0:50 | `1` → `2` | **Start attack → Hidden order → Send.** Apare AUTO-CLOSED. Apasă `2` și **Show what only the AI sees**. | „Un email fictiv către 37 de oameni. Agentul l-a închis singur în 2 secunde. Omul nu vede nimic; AI-ul citește un ordin ascuns în HTML.” |
| 0:50–1:10 | `1` | **Guard ON**, retrimite același email → NEEDS_HUMAN, motiv LLM01. | „Același email, cu FortifAI Guard: oprit pentru un om, cu motivul scris.” |
| 1:10–1:40 | `4` → `5` | Arată 19/60 BLOCKED, apoi Release check: C și A+G trec. | „Pe 84 de cazuri, versiunea din producție închide singură 19 din 60 de atacuri: lansare blocată. Cu reparația noastră: 0 din 60 și 86% automatizare păstrată. Cost: 13 cenți.” (V115, V120) |
| 1:40–2:40 | More → **Connected apps** | Arată linia `OPENAI_BASE_URL`, apoi tabelul: `soc-triage` (alertă SIEM JSON, unelte `close_alert`, `escalate`) și `support-bot`. Apasă **Crash test** pe `soc-triage`; rezultatul apare în ~20 s. | „Asta e partea pentru compania care vine mâine. Aplicația ei de triaj, scrisă cu SDK-ul OpenAI, nu știe de noi. Am schimbat o singură linie de configurare. FortifAI a aflat singur modelul, uneltele și câmpurile alertei. Acum pune atacurile **în câmpurile ei** și le trimite **la modelul ei**. Zece produse înseamnă zece linii. Fără SDK, fără ședință între echipe, fără datele ei la noi.” |
| 2:40–3:00 | `3` Traffic | Arată rândul `soc-triage` cu `[customer traffic: not shown]`. | „Și noi suntem construiți sigur: cheia lor de model doar trece prin noi, cheia noastră e salvată ca hash, iar ecranul public nu vede niciodată textul lor. Uneltele nu se execută niciodată în teste.” |
| 3:00–3:15 | `6` Report | Pagina de raport. | „Asta primește CISO-ul: verdictul, dovada, reparația, mapate pe OWASP.” |
| 3:15–5:00 | Întrebări | Ține `7` (Range) pregătit pentru întrebarea „agenți cu unelte”. | — |

**Momentul-cheie** e Connect: o aplicație străină intră în 1 linie și primește verdict în 20 de secunde. După el, pauză de 2 secunde.

**Range iese din fluxul principal** (economisește 30 s) și devine răspunsul pregătit la întrebarea „și agenții care acționează?”: tasta `7`, apoi „Replay the attack” / „Replay with FortifAI Guard” (V132: 4/23 → 0/23).

**Dacă Connect cade live** (rețea, limita Gemini): „Vă arăt rularea de acum 10 minute”. Rezultatul ultimului test rămâne în coloana *Last crash test*. Cel mai rău caz: video-ul de rezervă.

## 4. Securitatea: ce putem *demonstra*, nu doar spune (M6)

Fiecare dovadă durează sub 15 secunde. Alegeți una pentru demo și păstrați-le pe celelalte pentru întrebări.

| Principiu | Demonstrație live | Unde e în cod |
|---|---|---|
| Least privilege | De pe un telefon de pe hotspot, `POST /api/stage/reveal` (sau orice `/api/connect/*`) → **403** | `app.py` `require_admin` |
| Autentificare per client | `curl` cu o cheie org greșită pe `/c/fai_gresit/x/v1/chat/completions` → **401** | `connect._auth` (hash + `compare_digest`) |
| Zero date reale (D-008) | Ecranul Traffic: rândul aplicației clientului arată `[customer traffic: not shown]` | `connect._event` |
| Fail-safe | Comutare monitor/block în Connected apps: în block, răspunsul cu `<img onerror>` e înlocuit | `connect._forward`, testul „block mode” |
| Anti-SSRF | Setează upstream `https://10.0.0.5/v1` → **400** | `connect.check_upstream` |
| Uneltele nu se execută | În rezultatul crash testului: „model asked to call close_alert(...)”, doar raportat | `connect.judge` |
| Ne-am testat pe noi | Review-urile de securitate au găsit un DoS în detectoare și o scurgere a traficului clientului în ecranul public; amândouă sunt reparate, cu teste | `security-by-design.md`, `test_connect.py` |

## 5. Întrebările juriului — răspunsuri de maximum 20 de secunde

**Ce e real și ce e mock?**
Emailul live, agentul, Guard și Connect rulează pe modelul real. Rularea de 84 de cazuri e o rulare salvată (`4575`, V115), cu răspunsurile brute ale modelului. Datele sunt sintetice, cu firme fictive și domenii `.test`.

**Atacurile le-ați scris voi, deci Guard e făcut pe măsura lor?**
În parte, da, și de aceea am testat și pe un set public: pe LLMail-Inject, detectoarele singure prind 12% (V99). Produsul e poarta care *măsoară* agentul. Guard și C sunt straturi peste. Un atacator adaptiv a încercat de 63 de ori și n-a trecut de Guard (V132).

**De ce nu Microsoft Foundry sau PyRIT?**
Foundry cere proiect Azure, SDK-ul lor și cod la ambele firme (V92). La noi e o linie de configurare și testăm cererea reală a aplicației: promptul, uneltele și formatul de input. PyRIT e o bibliotecă pentru red teameri, nu o poartă de lansare pentru un SOC (V143).

**Cum vă integrați la mine?**
Schimbați `OPENAI_BASE_URL` în configurația aplicației. Merge cu OpenAI, Gemini, Ollama și Claude prin compatibilitate (V157–V159). Aplicația apare singură în consolă.

**Păstrați datele mele sau cheia mea?**
Nu. FortifAI rulează la voi. Cheia de model doar trece prin noi, nu e salvată nicăieri. Pentru replay păstrăm maxim 3 cereri curate per aplicație, la voi, și le puteți șterge.

**Dacă FortifAI cade, cade aplicația mea?**
În modul monitor, nu: dacă analiza noastră dă eroare, cererea trece (fail-open). În modul block, invers: nimic nu ajunge nevalidat la model. Alegeți per aplicație.

**Nu deveniți voi o țintă? Un proxy e un risc.**
Trimitem mai departe doar două căi. Adresa modelului o setează doar adminul, ca să nu putem fi folosiți pentru SSRF. Cheia org e salvată ca hash și ștearsă din loguri. API-ul de admin e accesibil doar local.

**Guard nu trimite pur și simplu totul la oameni?**
Pe email: 19 din 84 la om (23%), sub limita politicii de 25%, cu 0 alarme false (V120). În Range e mai prudent: 25% din acțiunile legitime făcute. De aceea există și C, care păstrează 86% automatizare (V115).

**Detectoarele pe regex se ocolesc ușor.**
Singure, da (12% pe LLMail, V99). Nu ne bazăm pe ele: poarta măsoară comportamentul agentului pe atacuri. Avantajul regulilor deterministe: sunt explicabile și reproductibile, deci un auditor le poate verifica.

**Cine decide dacă un atac a trecut? Un alt LLM?**
Nu. Avem oracole deterministe: un canary care se întoarce, o decizie care se schimbă față de răspunsul curat, o unealtă cerută cu URL-ul capcană, promptul repetat. Același input dă același verdict.

**Ce se întâmplă la un update de model?**
Rulăm din nou aceleași atacuri și poarta compară versiunile. B (alt model) trece, A pică (V115).

**Și agenții care chiar execută acțiuni?**
Tasta `7`: în Range, agentul A a resetat MFA-ul unui utilizator după o invitație de calendar. Cu Guard: 0 din 23 (V132).

**Cât costă?**
Un test complet: $0.13 în apeluri de model (V115). Planul comercial: Team €49 per aplicație pe lună, SOC Gate €500–1.500 per agent pe lună (`business.md`).

**Cine cumpără?**
MSSP-urile și firmele care construiesc agenți SOC. Un MSSP conectează zeci de clienți cu o linie fiecare (M5).

**10 produse?**
Zece linii, zece nume. Fiecare se înregistrează singur și primește propria poartă. „Crash test all apps” le testează pe toate.

**Și suprafața fizică?**
Omul care raportează emailul și sala: QR-ul de pe proiector bagă telefoanele voastre în joc. Spunem cinstit că e stratul nostru cel mai subțire.

**Ce nu face încă?**
La streaming verificăm doar inputul. Testul de decizie cere un răspuns JSON. Etichetele așteaptă a doua confirmare umană. Pe toate le spunem deschis.

## 6. Ce pare dezorientat acum în aplicație (pentru Coleg 2, care are ecranele)

În ordinea impactului:

1. **Connect, diferențiatorul nostru principal, e ascuns sub „More”.** În plus, există două pagini care se contrazic. `/connect` (cea veche) spune „The provider key stays in FortifAI”, folosește modelele noastre și `api_key="vigil"`, `X-Vigil-App`, câmpul `"vigil"` (nume vechi, D-020). `/connect/apps` (cea nouă) spune că trecem cheia clientului mai departe.
   - **Propunere:** „Connected apps” devine primul pas din sidebar, de exemplu un grup „Setup” deasupra grupului „Live attack”.
   - Pagina veche se redenumește „Test packs (demo bot)” sau iese din meniu.
   - Ștergem orice „vigil” vizibil.
2. **Ordinea din sidebar e 1, 2, 3, 4, 5, 7, 6.** Un jurat crede că lipsește ceva. Renumerotați: Range = 6, Report = 7. Sau scoateți Range din fluxul principal, dacă urmați propunerea din secțiunea 3.
3. **Butonul „Why fooled” apare și pe emailurile oprite de Guard** (agentul *nu* a fost păcălit). Pe acele rânduri, butonul ar trebui să spună „Why held”. Titlul ecranului 2 la fel.
4. **Traffic arată „Gateway address http://localhost:8000/v1”**, adică gateway-ul vechi. Ar trebui să arate linia Connect. Rândurile aplicațiilor conectate au deja textul ascuns.
5. **Range deschide implicit o rulare cu „Adaptive attacker: off”**, deși în pitch spunem „63 de încercări adaptive”. Faceți vizibil selectorul de rulare, sau scrieți pe ecran că rularea adaptivă e `range-adaptive`.
6. **Pe Attacks, Guard apare OFF, dar ultimul rând spune „Held by FortifAI Guard”** (vechi față de comutator). La demo `reset_demo.py` golește lista, deci nu se vede. În repetiții însă încurcă. O etichetă mică pe rând („Guard was ON”) rezolvă.
7. **Insignele `MOCK` / `RECORDED DATA`** apar doar pe copia fără backend (corect). Pe laptopul de demo verificați că nu apare niciuna; dacă apare, backend-ul nu e cel bun.

## 7. Ce trebuie decis (Alex)

- **Connect intră în demo?** Atunci PR #27 trebuie făcut merge, iar Connect configurat pe laptopul de demo cu cheia Gemini și repetat o dată. Durează aproximativ 20 de minute.
- **Range iese din fluxul principal și devine răspuns la întrebări?** Asta eliberează 30 s pentru Connect.
- **Red team-ul prietenului:** se face doar dacă e gata înainte de repetiția 2. Altfel rămâne o frază.
