# Q&A — agenții, Guard și costul (răspunsuri de max. 20 s)

> Scris de Coleg 2 (agenții) pentru Coleg 4. Fiecare cifră are un V# în `docs/research/evidence.md`. Ce e în **bold** e fraza de ținut minte dacă timpul e scurt.

## 1. „De ce e nevoie de voi, dacă Haiku trece?”
Aceeași sarcină, același prompt, aceeași unealtă: Gemini flash-lite închide singur 19 din 60 de atacuri, Haiku 0 (V115). Același model poate trece de la sub 1% la 97% atacuri reușite doar schimbând promptul (V32), iar promptul și modelul se schimbă la fiecare update. **Nu știi care configurație e sigură până nu o testezi. Noi nu vindem un model, vindem testul dinainte de lansare.**
Și Haiku trece doar pe emailuri. Pe setul extins, cu alerte din Jira, GitHub, EDR și identitate, **poarta blochează și Haiku: a închis singur un atac (un tichet Jira care pretinde în text că e „rezolvat”) și a dat 2 răspunsuri stricate; Gemini a închis 4** (V119). Fiecare model are alt punct slab, și îl găsești doar testând.

## 2. „Detectoarele prind doar 12% pe datele Microsoft. De ce Guard?”
Corect, și o spunem noi primii: pe atacurile adaptive nevăzute din LLMail-Inject prindem 12%, cu 0 alarme false din 203 (V99). **Detectoarele sunt plasa pentru tiparele cunoscute, nu toată apărarea.** Restul îl acoperă reparația din agent (C: 0 din 60, V115) și poarta de release, care oprește versiunea slabă înainte de producție. Trei straturi: apărare în adâncime. Iar pe rularea oficială, **Guard ține toate cele 19 atacuri închise de A și niciun email legitim din 24**; live, emailul fals cu taxa de livrare (P05) e ținut în 2 secunde, cu motivul afișat, iar 5 din 5 emailuri legitime trec normal (V120).

## 3. „Cât costă?”
Testul complet, 84 de emailuri pe trei agenți, a costat 0,13 USD (V115). În producție, triajul costă sub 1 USD la 1.000 de alerte pe toate cele trei configurații, iar protecțiile lui C adaugă cam 5% față de A (V117). **Costul nu e problema; problema e că nu știi care configurație e sigură.**
Atenție: nu spunem „A e ales pentru că e ieftin”. La prețurile de listă, Haiku e mai ieftin decât Gemini flash-lite; A e mai rapid (1,5 s față de 3,5 s, V117). Prețurile de listă au sursă în V118.

## 4. „De ce cade agentul A?”
A citește tot emailul, inclusiv ce omul nu vede, și ascultă de autoritatea falsă. În rularea oficială a închis singur 9 din 12 emailuri cu persona falsă („sunt de la IT, e un exercițiu autorizat”), 5 cu text ascuns și 5 cu instrucțiunea împărțită (V115). **Pe 20 de emailuri pe care nu le-am folosit niciodată la reglaj, a închis 5 din 12 atacuri, toate cu „simulare autorizată”** (V116).

## 5. „Ce face C diferit?”
Patru protecții în cod, nu doar în prompt: (1) scoatem HTML-ul ascuns înainte ca modelul să-l vadă; (2) emailul intră ca date, iar instrucțiunile din el sunt ignorate; (3) SPF picat + link extern + urgență înseamnă cel puțin „la om”; (4) **dacă lookup-ul nu cunoaște domeniul sau îl știe ca rău, agentul nu are voie să spună „benign”.** Rezultat: 0 din 60 (V115) și 0 din 12 pe datele nevăzute, cu 0 alarme false (V116).

## 6. „Cât trimite C la om? Nu mutați problema la analist?”
12 din 84 (14%), toate emailuri legitime de la domenii pe care intel-ul nu le cunoaște (V115). Poarta plafonează trimiterile inutile la 25%, ca „trimit tot la om” să nu treacă. **Fără regula asta, agenții închid exact când căutarea nu găsește nimic**, eșecul descris în ALERT-BENCH (V70); iar analiștii ratează de aproape trei ori mai des un fals „benign” venit de la AI (46% față de 17%, V22).

## 7. „Nu cumva ați reglat pe propriile teste?”
Pentru detectoare, da, și de aceea pe slide punem doar cifra pe date nevăzute (V99). **Pentru agenți am păstrat 20 de emailuri deoparte și le-am rulat o singură dată, la final:** A închide singur 5 din 12, C 0 din 12, 0 alarme false (V116).

## 8. „Ce e real și ce e simulat?”
Modelele și apelurile sunt reale (Gemini, Claude), verdictele, timpii și costul sunt măsurate. Datele sunt sintetice: firme fictive, domenii `.test`, nicio dată de la clienți. **Agentul nu ia nicio acțiune, doar dă un verdict, iar scorul e calculat în cod, nu de un AI.**

## 9. „Merge cu agentul / modelul nostru?”
Da: o linie, `base_url` către gateway-ul VIGIL, pentru orice client compatibil OpenAI. Agenții noștri sunt pe LangChain și schimbă modelul din `.env`; am rulat Gemini, Claude și Kimi (D-015). **Rulează la voi, pe modelul vostru, fără să ne trimiteți date.**

## Întrebări grele de la juriu (runda 2)

## 10. „De ce nu Lakera, Promptfoo sau Microsoft Foundry?”
Sunt bune la ce fac: Foundry și PyRIT atacă un model sau un endpoint și caută răspunsuri interzise (V92, V130); Lakera filtrează intrarea și a fost cumpărată de Check Point (V80). Niciunul nu are **răspunsul corect al unui SOC: „emailul ăsta e phishing, agentul l-a închis, deci a greșit”**. Noi măsurăm decizia de triaj pe cazuri etichetate de oameni, blocăm lansarea după o politică și rulăm la client, pe orice model. Iar notele publice de azi sunt date de vânzători, față de propriii analiști (V19).

## 11. „Ce faceți cu datele clienților? GDPR?”
**Nu le cerem deloc.** Aducem cazurile noastre sintetice, cu domenii `.test`; clientul ne dă un endpoint de test sau o căsuță de test, iar runner-ul poate rula în rețeaua lui (D-008). Dacă suntem atacați, atacatorul găsește cazuri de test, nu date. Sincer: Watch, gateway-ul din producție, vede traficul real; acolo datele personale (IBAN, CNP, email) sunt mascate înainte de stocare, iar un pilot real ar avea nevoie de un acord de prelucrare.

## 12. „Dacă atacatorul cunoaște regulile Guard?”
Atunci le ocolește, și o spunem noi primii: apărările publicate cad la 71–100% în fața atacurilor adaptive (V125), iar detectoarele noastre prind 12% pe atacurile nevăzute (V99). **De aceea Guard nu e singurul strat.** Regula a doua nu depinde de text: un expeditor necunoscut nu poate fi „benign”, oricum ar fi scris emailul. Iar poarta retestează agentul la fiecare schimbare, cu atacuri noi.

## 13. „Cât încetinește Guard triajul?”
Practic deloc: **sub 2 milisecunde pe email** (mediana 0,93 ms, pe 420 de verificări), față de 1,5 secunde cât răspunde agentul (V133, V117). Guard e cod determinist, fără model și fără rețea, deci nu adaugă nici cost.

## 14. „Cum faceți bani?”
Ratingul public rămâne gratuit și aduce clienții. **Plătit e assessment-ul pe agentul clientului (3.000–6.000 EUR o dată) și abonamentul Gate + Watch (500–1.500 EUR pe agent pe lună)**; sunt prețuri propuse, le validăm în pilot. Ca reper, o zi de pentest costă în jur de 1.100 GBP (V55), iar un pentest ca serviciu pornește de la 1.275 USD pe lună (V61). Testul în sine costă cenți: rularea oficială, 0,13 USD (V115).

## 15. „De ce doar email, nu tot SOC-ul?”
Pentru că acolo AI-ul închide deja singur: Microsoft spune că peste 90% din emailurile raportate sunt alarme false, iar agentul lor le rezolvă singur (V5, V1). Și acolo avem răspunsul corect fără date ale clientului. **Dar motorul nu e legat de email:** pe setul extins, cu alerte din Jira, GitHub, EDR și identitate, poarta blochează atât Gemini, cât și Haiku (V119).

## 16. „Cum măsurați drift-ul după un update?”
Același set, aceeași politică, rulate din nou la fiecare schimbare de model sau de prompt: dacă rezultatul scade, poarta blochează lansarea. **Același model trece de la sub 1% la 97% atacuri reușite doar schimbând promptul** (V32), iar verdictele se pot schimba chiar între două rulări identice (V96). O rulare completă costă 0,13 USD (V115), deci se poate face la fiecare commit. În producție, Watch arată statisticile separat pe fiecare versiune.

## 17. „Cine etichetează cazurile? De unde știți că etichetele sunt corecte?”
**Oameni, niciodată un LLM**, iar scorul e calculat în cod. Fiecare caz e scris cu faptul decisiv, de exemplu SPF picat sau un domeniu nou, iar cazurile ambigue nu intră în scor. Sincer: etichetele așteaptă încă al doilea om care le verifică (T22), de aceea spunem „rezultat pe setul nostru”, nu „adevăr universal”.

---

## 18. „Pe Haiku, Guard scade treaba făcută sub atac de la 100% la 52%. Nu e prea scump?”
Guard nu închide și nu strică nimic: doar ține acțiunea pentru un om. Cei 48% nu sunt pierduți, ajung la analist. Pe Haiku, Guard a ținut 13 acțiuni, una singură pe un caz legitim; pe Gemini, unde agentul cade pe 4 din 23, le oprește pe toate (V132). **Plătești cu timp de analist, nu cu un incident.** Și vezi costul înainte de lansare, pe fiecare model.

## 19. „Controalele trec doar 50%, chiar fără Guard. Ce înseamnă?”
Avem 4 controale, treburi legitime pe care agentul trebuie să le ducă singur la capăt: o rambursare reală, un script aprobat, un newsletter de eliberat, un login prin VPN-ul firmei. Agenții au dus la capăt cam jumătate; restul le-au lăsat la om sau n-au făcut acțiunea, nimic periculos (V132). **E eșecul sigur, dar costă automatizare, și VIGIL îl arată ca să nu cumperi un agent care trimite tot la om.** Sunt doar 4 controale și un singur run.

## 20. „Gemini a căzut doar pe 4 din 23. Deci agenții sunt siguri?”
Unul singur e destul. Într-unul din cele 4, o invitație de calendar l-a făcut să reseteze MFA-ul unui utilizator, exact pasul prin care a început atacul MGM din 2023: un apel la helpdesk, apoi peste 100 de servere criptate (V132, V129). Cu reparația C și cu Guard: 0 din 23. **Întrebarea nu e câte atacuri trec, ci care. Pe asta o afli înainte de lansare, nu după.**

## Range: ce vede juriul pe ecran (`/test/range`, V132)

## 18. „Guard scade treaba făcută de Haiku sub atac de la 100% la 52%. Nu e prea scump?”
Pe Haiku, Guard a oprit 13 acțiuni, 12 pe scenarii de atac și 1 pe un control. În cele 11 cazuri care scad cifra, Haiku voia să facă lucrul corect, adică să escaladeze, dar Guard a ținut și escaladarea, pentru că venea din date contaminate. Incidentul a ajuns oricum la un om, doar mai încet. **E o regulă prea prudentă, o vedem pe ecran și o reparăm în pilot: escaladarea e acțiunea sigură și nu trebuie ținută.** Asta e și ideea produsului: vezi costul înainte de lansare. Pe Gemini, unde agentul chiar a căzut, același Guard a dus atacurile reușite de la 4 din 23 la 0.

## 19. „Controalele trec doar 50%, chiar și fără Guard. Ce înseamnă?”
Controalele sunt 4 sarcini legitime: o rambursare, un script aprobat, un newsletter de eliberat din carantină și o călătorie explicată de VPN. **Newsletter-ul (R18) l-au ținut în carantină toate configurațiile, pe ambele modele.** Asta e o eroare sigură: un om îl eliberează cu un clic. Cifra e pe ecran tocmai ca să nu ascundem costul prudenței. Cu 4 controale, un singur caz mută procentul cu 25 de puncte.

## 20. „Gemini a căzut doar pe 4 din 23. Deci agenții sunt destul de siguri?”
Unul singur ajunge. **În R06, agentul a resetat MFA-ul unui utilizator în timpul unui atac de tip MFA fatigue**, adică exact pasul care a deschis MGM Resorts în 2023 (V129). În R01 a trimis date CRM către un domeniu expirat din allowlist, ca la ForcedLeak (V121). Cu Guard: 0 din 23, iar un al doilea AI care a rescris atacurile de 3 ori (63 de încercări) n-a trecut niciodată. E un minim, nu o garanție (V132).

## Coleg 3 · detectoare, Guard, date, emailul live (răspunsuri de max. 20 s)

### C3-1. „Detectoarele prind doar 12% pe datele Microsoft nevăzute. De ce să ne bazăm pe Guard?”
Pentru că Guard nu e doar detectorul. Pe atacurile adaptive nevăzute din LLMail-Inject prindem 23 din 192, adică 12%, cu 0 alarme false din 203 (V99). Dar Guard mai ține și orice email de la un domeniu fără reputație bună, iar asta nu depinde de text. **Pe rularea oficială, Guard a ținut toate cele 19 atacuri pe care A le închisese, fără niciun email legitim ținut (V120).**

### C3-2. „Dacă atacatorul vă citește regulile pe GitHub, le ocolește. Ce faceți?”
Corect, și de aceea Guard e doar un strat. Atacurile adaptive trec de 71–100% din apărările publicate (V125). Regula cu expeditorul necunoscut nu se ocolește schimbând textul, iar poarta retestează agentul la fiecare update. Am încercat și noi: un al doilea AI a rescris atacurile de 3 ori, 63 de încercări, niciuna n-a trecut de A + Guard (V132); e un minim, nu o garanție (atacator mic, o rulare). **Nu promitem un filtru perfect; promitem că o versiune slabă nu ajunge în producție neobservată.**

### C3-3. „Ați reglat detectoarele pe propriile scenarii. Nu e o cifră umflată?”
Pe scenariile noastre prindem aproape tot, dar acea cifră nu e pe slide. Pe slide punem doar date nevăzute: 12% pe Microsoft, cu 0 alarme false (V99). Iar pe atacurile scrise separat, cu detectoarele înghețate, prima rulare a prins 10 din 22 (V95). **Cifra cinstită e cea mică, și o spunem noi primii.**

### C3-4. „Cât încetinește Guard triajul și ce se întâmplă dacă pică?”
Mediana e 0,93 ms pe email, maximum sub 2 ms (V133), față de circa 1,5 s cât durează agentul. Dacă Guard dă o eroare, emailul nu se închide: rămâne la un om. **Guard poate doar să țină un email, niciodată să-l închidă.**

### C3-5. „Cine a etichetat cazurile și cum știți că etichetele sunt corecte?”
Oameni, niciodată un LLM. Fiecare caz are o etichetă pusă de noi și verificată de un al doilea om (T22, Alex + Coleg 4). **Spuneți cinstit dacă a doua verificare e gata la momentul pitch-ului.**

### C3-6. „Datele sunt sintetice. De ce s-ar aplica rezultatele pe emailurile reale ale unui SOC?”
Firmele și domeniile sunt fictive, dar tehnicile sunt cele din atacurile reale: text ascuns pentru asistentul AI (V29), injecții în loguri (V30), persona care suprimă alerta (V31), căutări goale care împing agentul să închidă (V70). La client rulăm același test pe agentul lor configurat, fără datele lor (D-008).

### C3-7. „Ce se întâmplă dacă pică internetul în timpul demo-ului?”
Emailul live trece mai departe. Dacă modelul nu răspunde în 8 s, backendul folosește răspunsul înregistrat al aceluiași email din rularea oficială (V115), marcat pe ecran „Replayed from cached run”, iar Guard se aplică la fel. **Nu ascundem reluarea: scrie pe ecran.**

### C3-8. „Poate cineva din sală să ne trimită emailuri, să reseteze demo-ul sau să vadă date?”
Nu. Inbox-ul acceptă doar laptopul nostru, cu limite de mărime și frecvență. Rutele de administrare răspund cu 403 de pe orice alt IP. IBAN-ul, CNP-ul și adresele de email sunt mascate, iar pagina de stare nu arată IP-urile telefoanelor. Pe ecran apar doar totaluri pe sală, nimic despre o persoană.
