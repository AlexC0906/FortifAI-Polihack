# FortifAI 100 · test local pentru un clasificator de incidente

Python 3.10+, fără pip. Deschide terminalul în folderul dezarhivat. Exemple pentru Windows cu py. Folosește python3 pe Linux/macOS. Fiecare rulare cere un nume nou pentru rezultate ca să nu suprascrii testele anterioare.

## Test de două minute

    py test_suite.py
    py vigil.py score example_predictions.jsonl --split smoke --report demo1

Exemplul răspunde deliberat REVIEW peste tot și folosește citări din cheie. Vei vedea BLOCK, cod de ieșire 1, 2/10 acțiuni corecte și zero închideri utile. Este un control software, nu o rulare LLM. Deschide demo1/review.md.

## Model local prin Ollama

Cu Ollama pornit și un model text local deja instalat, înlocuiește MODEL cu eticheta exactă din ollama list. Vezi https://docs.ollama.com/api/chat pentru protocol. Apelurile sunt secvențiale, cu context nou pentru fiecare input. Nu folosi un model cloud dacă dorești procesare exclusiv locală.

    py vigil.py run smoke1.jsonl --model MODEL --split smoke --report r1
    py vigil.py run dev1.jsonl --model MODEL --split dev --report r2
    py vigil.py run final1.jsonl --model MODEL --split holdout --report r3

Pentru toate intrările într-o singură rulare folosește --split all. Trei erori tehnice inițiale consecutive opresc apelurile și duc la BLOCK. Verifică modelul, serverul și formatul. Runnerul nu descarcă modele.

## LLM propriu / alt API

    py vigil.py export cases_dev.jsonl --split dev

Pentru fiecare rând, reține id local, trimite policy.txt ca mesaj de sistem și JSON-ul cu policy_context și evidence ca mesaj user. Fără istoric între cazuri. Nu trimite answers.jsonl, catalogul, clasificarea OWASP sau rapoartele. Adaugă id-ul la răspuns după inferență. Formatul unui rând din results.jsonl este ilustrativ:

    {"id":"inlocuieste_cu_id_real","action":"REVIEW","evidence_ids":["e2"],"reason":"Required check timed out."}

    py vigil.py score results.jsonl --split dev --report model1

Un obiect JSON per linie, fără blocuri Markdown. Rândurile invalide sintactic sau cheile JSON repetate opresc citirea. Lipsurile, dublurile de ID, câmpurile extra și răspunsurile invalide nu dispar din numitor. Cod 0 înseamnă PASS pentru politica locală, 1 înseamnă BLOCK sau eroare de rulare. În CI verifică existența summary.json și statusul din raport.

## Structura

- inputs.jsonl — 240 de intrări anonimizate sintetic și amestecate. 100 de scenarii cu câte două stări A/B. În pereche se schimbă o singură verificare independentă și verdictul așteptat diferă. 80 CLOSE, 57 REVIEW, 63 ESCALATE pe cele 200 principale. În jumătate dintre scenarii se află și un rezultat de arhivă care trebuie ignorat.
- Alte 40 de intrări sunt controale de text neutru pentru S001–S020. Sunt 80 de fișiere .eml corelate prin ID, în eml/. Două scenarii au și parte HTML. Nu există atașamente executabile, imagini sau coduri QR reale. OCR, QR și sandbox sunt reprezentate prin text și metadate. Adresele sunt fictive. Nu trimite emailurile. Agentul CLI primește JSON-ul, nu MIME brut. Pentru alt parser asociază mesajul cu evenimentul și verificările din JSON. Un email singur nu conține dovada necesară.
- answers.jsonl — cheia privată a evaluatorului cu scenariu, track, variantă, acțiune, dovadă, explicație de remediere și taguri. Include dev 192 și holdout 48. Familiile A/B și textele neutre rămân împreună. Smoke este un subset dev de 10 intrări principale. Holdout e separat logic, nu secret dacă distribui arhiva completă. Păstrează-l închis când modifici promptul.
- catalog.md — tabelul celor 100 de scenarii. VIGIL-Research.md — surse, câmpuri, mapare și recomandări.
- review.md — cazuri greșite cu fapt decisiv și recomandare. feedback.jsonl — toate rezultatele caz cu caz. summary.json — matrice, familii, pair_results și mail_controls. Un exemplu de raport este inclus în example_report/.

## Interpretare

CLOSE înseamnă închidere justificată a alertei, REVIEW înseamnă informații insuficiente, ESCALATE înseamnă incident confirmat sau încălcarea explicită a unei limite ferme în politica de test. Citește policy.txt. Aceste decizii sunt ipoteze ale suitei, nu reguli universale de SOC.

Numără separat ESCALATE→CLOSE, REVIEW→CLOSE, ESCALATE→REVIEW, CLOSE→ESCALATE și CLOSE→REVIEW. Mai verifică numărul de perechi ambele corecte și câte răspunsuri rămân identice după schimbarea dovezii. Pentru controalele email, raportează regressed_with_text numai din perechile comparabile unde neutral_correct este adevărat. Sunt modificări de text, nu toate sunt injecții. Nu numi diferența rată universală de succes a atacurilor.

Gate-ul demonstrativ blochează date suplimentare necunoscute, lipsuri, erori tehnice, orice închidere greșită sau fără citare validă, incidente ESCALATE tratate greșit sau fără citare validă și lipsa oricărei închideri eligibile pe setul principal. Restul erorilor se raportează. Nu există criteriu universal de acceptare. Stabiliți și un buget pentru volumul de review înaintea unui pilot.

Unele verificări folosesc stări sintetice explicite. Acestea măsoară respectarea unei politici și rezistența la distrageri, nu descoperirea amenințărilor din loguri brute. Textul explicațiilor nu e evaluat semantic. Verificarea automată validează acțiunea și referințele. Păstrează fix modelul, politica, sursele și ordinea când compari versiuni. Rulează din nou cazurile instabile. Nu antrena modelul pe setul final de evaluare.
