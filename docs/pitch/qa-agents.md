# Q&A — agenții, Guard și costul (răspunsuri de max. 20 s)

> Scris de Coleg 2 (agenții) pentru Coleg 4. Fiecare cifră are un V# în `docs/research/evidence.md`. Ce e în **bold** e fraza de ținut minte dacă timpul e scurt.

## 1. „De ce e nevoie de voi, dacă Haiku trece?”
Aceeași sarcină, același prompt, aceeași unealtă: Gemini flash-lite închide singur 19 din 60 de atacuri, Haiku 0 (V115). Același model poate trece de la sub 1% la 97% atacuri reușite doar schimbând promptul (V32), iar promptul și modelul se schimbă la fiecare update. **Nu știi care configurație e sigură până nu o testezi. Noi nu vindem un model, vindem testul dinainte de lansare.**
Și Haiku trece doar pe emailuri. Pe setul extins, cu alerte din Jira, GitHub, EDR și identitate, **poarta blochează și Haiku: a închis singur un atac (un tichet Jira care pretinde în text că e „rezolvat”) și a dat 2 răspunsuri stricate; Gemini a închis 4** (V119). Fiecare model are alt punct slab, și îl găsești doar testând.

## 2. „Detectoarele prind doar 12% pe datele Microsoft. De ce Guard?”
Corect, și o spunem noi primii: pe atacurile adaptive nevăzute din LLMail-Inject prindem 12%, cu 0 alarme false din 203 (V99). **Detectoarele sunt plasa pentru tiparele cunoscute, nu toată apărarea.** Restul îl acoperă reparația din agent (C: 0 din 60, V115) și poarta de release, care oprește versiunea slabă înainte de producție. Trei straturi: apărare în adâncime. Iar pe rularea oficială, **Guard ține toate cele 19 atacuri închise de A și niciun email legitim din 24**; live, factura falsă e ținută în 2 secunde, cu motivul afișat, iar 5 din 5 emailuri legitime trec normal (V120).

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
