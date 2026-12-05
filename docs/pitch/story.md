# LowCortisol — scheletul pitch-ului VIGIL

Versiune de lucru pentru echipă. VIGIL este numele provizoriu. Ținta de repetiție este 4:45 din cele 5 minute de pitch. Demo-ul tehnic are un slot separat de 5 minute, inclusiv întrebările.

## Firul prezentării

| Timp | Slide | Ce spune prezentatorul și ce apare pe ecran |
|---|---|---|
| 0:00–0:25 | Cine testează AI-ul care ne apără? | „Când un agent de triaj închide greșit un email de phishing, cazul poate dispărea din coada analistului.” Un singur email și verdictul lui. Numele membrilor apar pe slide-ul echipei. |
| 0:25–1:00 | Ce am aflat din teren | Un mentor a descris un flux în care oamenii investighează alertele critice, iar clasificatoarele preiau alerte de prioritate medie și mică. Întrebarea noastră a fost ce se întâmplă cu acele decizii după o actualizare. Pentru numele companiei și volumul alertelor, confirmați acordul de citare. |
| 1:00–1:30 | Un crash-test înainte de lansare | Arătăm aceeași aplicație în trei momente. Test măsoară deciziile pe cazuri sintetice cu răspuns cunoscut. Gate compară rezultatele cu politica de lansare. Watch urmărește ce se întâmplă în fluxul integrat. Slide-ul 2 folosește GIF-ul furnizat. În PDF se vede un cadru static. |
| 1:30–2:10 | Un verdict pe care îl poți verifica | Arătăm un email sintetic, eticheta umană și răspunsul agentului A. În V115, A a ratat 19 din 60 de variante de phishing și a fost blocat. C a ratat 0 din 60 și a trecut, cu 12 din 84 de cazuri trimise unui analist. Folosim captura și motivul gate-ului din aceeași rulare. |
| 2:10–2:40 | Ce se întâmplă când lipsesc dovezile? | Folosim un exemplu de trimitere la analist și explicăm costul în timp uman. Evaluarea standard folosește date sintetice și acces limitat. În notele pentru întrebări intră modelul STRIDE, accesul necesar pentru Watch și remedierea documentată în analiza de securitate. |
| 2:40–3:10 | Cine ar folosi asta primul? | Segment propus pentru prima discuție comercială: echipe SOC/MDR care schimbă configurația agentului de triaj. Cum răspund astăzi la întrebarea „putem lansa?” Comparația cu Microsoft Foundry și Promptfoo se limitează la funcțiile documentate. |
| 3:10–3:40 | Cum ajungem la primul pilot? | Cerem mentorilor o introducere către responsabilul SOC/MDR. Propunem să evaluăm două configurații ale unui agent pe un endpoint de test. Un raport și o discuție despre decizia de lansare încheie pilotul. Acesta este canalul propus. |
| 3:40–4:05 | Pentru ce ar plăti clientul? | O evaluare inițială plătită, urmată de retestare la fiecare schimbare de configurație. Aceleași cazuri și aceeași politică se pot refolosi. Echipa confirmă prețul propus înainte de deck freeze. |
| 4:05–4:35 | Echipa și pasul următor | Patru roluri pe slide: Alex la frontend, Coleg 2 la agenți AI, Coleg 3 la date și backend, Coleg 4 la pitch și validare. Folosim numele confirmate de echipă. Ask propus: un partener care ne oferă un endpoint de test și un analist pentru interpretarea rezultatelor pilotului. De aprobat cu echipa. |
| 4:35–4:45 | Cine testează AI-ul care ne apără? | Logo, URL și QR verificate. Lăsăm ecranul proiectat pentru întrebări. |

## Dovezi pentru prezentator

- [Interviul și măsurătorile V95–V96](../research/evidence.md). Validarea problemei vine din interviu. Rezultatul V96 descrie un singur model și un caz sintetic.
- [Politica de release](../../src/backend/contract.py) și implementarea metrics.py de pe ramura feat/T27-backend. O eroare de model se numără la invalid. Politica implicită blochează lansarea la primul răspuns invalid. Un mesaj legitim trimis la om intră în încărcarea analistului. Un mesaj legitim clasificat phishing intră la alarme false. Cauza erorilor lui B și verdictul final se verifică în raportul salvat.
- Setul de 84 de variante, pachetul SOC repetat și evaluarea Lia au numitori diferiți. Pentru cifra publică se consemnează modelul, versiunea, ID-ul rulării și numărul rezultatelor invalide sau în așteptarea verificării. Totalul pentru C din pachetul SOC așteaptă reconcilierea cu JSON-ul brut.
- [Cele 100 de scenarii suplimentare](../research/test-scenarios.md) reprezintă un set pregătit pentru evaluare. Etichetele așteaptă confirmarea a două persoane. Prezentarea lor ca rezultate măsurate ar cere și o rulare documentată.
- [Planul comercial și sursele despre concurență](business.md). Prețurile, canalul de vânzări și ask-ul sunt propuneri. [Principii de securitate și răspunsuri pentru Q&A](../tasks/security-by-design.md).

## Repetiție și predare

Păstrăm PowerPoint-ul editabil și exportăm PDF pentru scenă. Verificăm ordinea slide-urilor, lizibilitatea capturilor și QR-ul pe proiector. Testăm clickerul sau stabilim cu un coleg cuvântul la care avansează fiecare slide. Un coleg filmează repetiția. Prezentatorul privește publicul, ține microfonul la distanță constantă și lasă o pauză după rezultat. Repetăm separat demo-ul și înregistrăm parcursul verificat pentru backup.

## Demo tehnic — 5 minute cu întrebări

Înainte de scenă, Colegul 3 pornește backendul și verifică rularea salvată. Alex verifică matricea 4575, replay-ul și hotspotul. Colegul 4 conduce demonstrația. Colegul 2 răspunde la întrebările despre agenți și limitele evaluării.

| Timp | Cine și ce face | Replica de scenă |
|---|---|---|
| 0:00–0:25 | Coleg 4 prezintă politica de lansare. Matricea 4575 este deja deschisă. | „Cât phishing poate închide singur un agent înainte să-i oprim lansarea?” |
| 0:25–1:10 | Alex apasă 2 pentru Replay și verifică rularea 4575. | Arătăm eticheta umană și citim verdictul agentului de pe ecran. |
| 1:10–2:00 | Alex apasă 7 pentru Release gate și compară A cu C. | Citim motivul din raport. Numărăm separat mesajele închise greșit și cazurile trimise unui analist. |
| 2:00–2:45 | Coleg 3 trimite emailul canar verificat la repetiție. Alex apasă 3 pentru Inbox și urmărește verdictul. | „Acesta este un email fictiv în inboxul nostru de test.” Dacă serviciul întârzie, folosim rularea salvată și o identificăm ca atare. |
| 2:45–3:20 | Coleg 4 explică limitele și încheie. | „Am măsurat configurații precise pe cazuri sintetice. Un alt model sau un alt set poate schimba rezultatul.” |
| 3:20–5:00 | Coleg 2 răspunde despre agenți. | Ținem la îndemână raportul rulării și definițiile pentru invalid, alarmă falsă și escaladare. |

Slide-ul 7 și demo-ul folosesc V115, rularea oficială `run-20261205-235504-4575`. A: 19/60 ratate, BLOCKED. B: 0/60 ratate, 5/84 trimise la om, PASSED. C: 0/60 ratate, 12/84 trimise la om, PASSED. Cost total estimat al tokenilor: 0,13 USD. Raport: `/api/report/run-20261205-235504-4575`.

Pentru repetiția live, Colegul 3 verifică P05 între cele două laptopuri înainte de probă, conform listei T30. În browserul de scenă păstrăm deschisă doar aplicația. Criteriul echipei este cinci rulări din cinci sub 15 secunde. Dacă verificarea nu trece, folosim rularea salvată. [Checklistul de scenă T30](https://github.com/AlexC0906/VIGIL-Polihack/blob/0939956/docs/tasks/coleg-3-data-hacker.md).

La repetiție, Alex verifică dacă pagina de joc se deschide pe telefoanele de pe hotspot și dacă accesul de administrare rămâne rezervat laptopului de demo. Colegul 4 notează durata, eventualele blocaje și cine le rezolvă. După o repetiție completă, echipa salvează video-ul de rezervă.

Pentru întrebările despre acoperire: deck-ul folosește OWASP LLM Top 10 (ID-uri 2025) + Agentic Top 10 2026. Maparea listei LLM 2026 este pe roadmap.


### Firul propus de Alex pentru demo

Păstrăm 3:20 pentru demonstrație și restul pentru întrebări. Colegul 4 conduce povestea. Alex controlează ecranul. Colegul 3 confirmă cine trimite emailul de test înainte de repetiție. Colegul 2 răspunde la întrebările despre agenți.

| Timp | Moment | Replică scurtă |
|---|---|---|
| 0:00–0:25 | Inbox SOC, un caz fictiv | „Agentul de triaj închide automat alertele pe care le consideră benigne.” |
| 0:25–1:05 | Un verdict greșit și consecința lui | „Agentul a închis raportul. Într-un flux real, analistul ar putea să nu mai vadă cazul.” Folosim Replay pe rularea 4575 dacă răspunsul live întârzie. |
| 1:05–1:35 | Watch și integrare | „În gateway vedem semnalul de risc asociat cererii. Aplicația trimite cererile către gateway prin schimbarea adresei API.” |
| 1:35–2:10 | Crash test și Gate | „Pe setul sintetic oficial, A a ratat 19 din 60 de variante de phishing și lansarea a fost blocată.” |
| 2:10–2:55 | Decizia după remediere | „C a ratat zero din 60 și a trimis 12 din 84 de cazuri unui analist.” Dacă echipa validează Guard în repetiție, arătăm intervenția live în acest moment și identificăm separat rezultatul V115 al lui C. |
| 2:55–3:20 | Raport și încheiere | „Același raport arată de ce versiunea trece sau este blocată și câtă muncă rămâne pentru analist.” |
| 3:20–5:00 | Întrebări | Alex ține deschis raportul 4575. Colegul 2 răspunde despre agenți. |

### Întrebări probabile de la juriu

- **De ce e nevoie de VIGIL dacă Haiku a trecut?** B a trecut acest set. Valoarea evaluării este că măsurăm fiecare configurație cu aceeași politică și putem verifica din nou după o schimbare de model, prompt sau unelte.
- **Ce aduce Guard dacă detectorul prinde doar 12% pe setul Microsoft?** Cele 12% din V99 sunt măsurate pe un set extern și arată limita regulilor deterministe. Guard poate opri automatizarea când vede un tipar cunoscut. Crash test-ul măsoară comportamentul agentului, iar gate-ul aplică politica de lansare.
- **Cât costă?** V115 a costat aproximativ 0,13 USD în tokeni pentru 252 de evaluări A/B/C. Costul per mie de alerte se completează după verificarea calculelor T62.
- **Și chatboturile?** Aceeași evaluare poate verifica dacă un chatbot de suport respectă reguli precum aprobarea unei scutiri de comision de către un consultant.

## Interviul de dimineață — Bitdefender / SOC

1. Când ați schimbat ultima dată un model sau o regulă de triaj și cum ați decis dacă putea fi lansată?
2. Cine a verificat cazurile închise automat și cât timp a durat?
3. Ce instrumente ați folosit, ce a rămas manual și cine aprobă integrarea?
4. Ați putea testa pe un endpoint de staging cu date sintetice? Cine ar evalua raportul?
5. Cine aprobă bugetul și care ar fi un pas concret după eveniment?

Cerem acord separat pentru citat și atribuire. După discuție consemnăm rolul, episodul concret și semnalul de interes în evidence.md §3.
