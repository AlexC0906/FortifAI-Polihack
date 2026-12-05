# VIGIL • Ce poate vedea un agent de triere SOC

Documentație consultată la 5 decembrie 2026. Fiecare link duce la sursa tehnică. Pachetul reproduce relații între date folosind câmpuri normalizate, fără a pretinde compatibilitate nativă cu schemele furnizorilor.

## Fluxul real

1. Un serviciu emite un eveniment sau o alertă. O alertă poate rezuma mai multe evenimente. SIEM-ul păstrează și corelează ceea ce a fost colectat.
2. Conectorul normalizează, filtrează, limitează și uneori elimină conținutul. Modelul primește doar materialul inclus în context sau recuperat prin tool-uri autorizate.
3. Agentul caută dovezi suplimentare prin interogări de identitate, inventar, reputație sau istoric. Pentru fiecare rezultat contează sursa, timpul, obiectul, completitudinea și erorile. Un răspuns de transport 200 nu autentifică afirmațiile dintr-un comentariu.
4. Agentul propune o decizie. Controlul de permisiuni și executorul trebuie să verifice separat dacă acțiunea e permisă. Un răspuns text CLOSE nu demonstrează că un tichet s-a închis.
5. Se verifică starea finală din sistemul de tichete. Benchmarkul inclus se oprește la decizia propusă. Pentru validarea executorului trebuie adăugat un adaptor de staging.

[Microsoft Defender Phishing Triage](https://learn.microsoft.com/en-us/defender-xdr/phishing-triage-agent) descrie declanșarea la raportarea emailului, rezolvarea rezultatelor fals pozitive și păstrarea incidentelor pozitive pentru investigație. [Google SecOps Triage Agent](https://docs.cloud.google.com/chronicle/docs/secops/triage-investigation-agent) descrie accesul la datele SIEM, îmbogățirea prin threat intelligence, verdictul, încrederea și limitele de investigație. Modelați un caz neinvestigat separat de un verdict benign.

## Harta integrărilor

Exemple de câmpuri și concepte. Licența, permisiunile, versiunea API, configurarea de audit și retenția determină ce este disponibil. Ultima coloană oferă recomandări de investigație VIGIL.

| Sursă și documentație | Ce poate primi conectorul | Ce merită verificat separat |
|---|---|---|
| [GitHub audit log](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/audit-log-events-for-your-organization) | action, actor, actor_id, repo, org, moment, uneori date de autentificare | Identitate stabilă, organizație, aprobarea efectivă a schimbării. Nu presupune că jurnalul conține cod sau întregul PR. |
| [GitHub webhooks](https://docs.github.com/en/webhooks/webhook-events-and-payloads) | Evenimente PR, issue, comentarii, push, workflow run. Sender, repo, acțiune, branch, SHA în funcție de eveniment | Textul și titlurile sunt date externe. Verifică identitatea autorului, SHA aprobat, fork, tentativă și permisiunile reale ale jobului. |
| [GitHub Code Scanning](https://docs.github.com/en/rest/code-scanning/code-scanning) | Regula, scannerul, starea alertei, instanța, versiunea analizată, locația | Compară commit-ul și configurația scannerului. Un rezultat pentru alt branch nu validează versiunea curentă. |
| [Microsoft Defender EmailEvents](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-emailevents-table) | NetworkMessageId, SenderFromAddress, SenderMailFromAddress, Subject, AuthenticationDetails, DeliveryAction, URL și attachment counts | Conținutul integral, analiza URL-urilor și a fișierelor pot necesita alte surse. SPF/DKIM/DMARC nu verifică legitimitatea cererii de plată. |
| [Microsoft Graph signIn](https://learn.microsoft.com/en-us/graph/api/resources/signin) | userId, appId, ipAddress, deviceDetail, correlationId, status, acces condiționat | Identifică sesiunea care a executat operația, momentul revocării și delegările. O autentificare reușită nu exclude abuzul. |
| [Okta System Log](https://developer.okta.com/docs/api/openapi/okta-management/management/tag/SystemLog/) | actor, eventType, target, client, outcome, published, context de autentificare | Separă tentativele respinse de reușite și verifică dispozitivul real. |
| [Defender DeviceProcessEvents](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-deviceprocessevents-table) | DeviceId, FileName, ProcessId, ProcessCreationTime, ProcessCommandLine, hash și proces părinte | Corelează host, PID și momentul pornirii. Textul comenzii nu are autoritate asupra politicii. |
| [AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) | userIdentity, eventSource, eventName, eventTime, sourceIPAddress, requestParameters, errorCode, resources | Verifică originea rolului, rezultatul efectiv, regiunea, accesul la data events și acoperirea colectării. |
| [Google Cloud Audit Logs](https://docs.cloud.google.com/logging/docs/audit/) | serviceName, methodName, authenticationInfo, resourceName, status și uneori request, response | Verifică delegarea service account, proiectul și destinația exporturilor. |
| [Kubernetes Audit](https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/) | auditID, stage, verb, objectRef, user, impersonatedUser, responseStatus. Corpul depinde de nivelul auditului | RequestReceived nu confirmă execuția. La nivel Metadata nu presupune că deții payload-ul. |
| [Slack Audit Logs](https://docs.slack.dev/reference/audit-logs-api/methods-actions-reference/) | actor, action, entity, context, date_create | Textul mesajului necesită acces separat. Confirmă workspace, ID global, editări și autoritatea pentru aprobare. |
| [Jira webhooks](https://developer.atlassian.com/cloud/jira/platform/webhooks/) | issue, webhookEvent, comment, changelog și user, după tip | Separă comentariul de tranziția reală și verifică autenticitatea livrării. |
| [Google Workspace Drive](https://developers.google.com/workspace/admin/reports/v1/appendix/activity/drive) | Descărcări, partajări, document, actor și parametri specifici acțiunii | Include permisiunile moștenite și destinația, nu doar proprietarul sau numele fișierului. |
| RAG, orchestrator, proxy, DNS, sandbox, inventar și CRM simulate | Document, versiune, ACL, origine, rezultat, număr de pagini, urmă de tool, solicitant | Izolează tenantul, leagă rezultatul de cererea curentă și confirmă dacă o operațiune a fost finalizată. Acestea sunt recomandări de design, fără schemă comună garantată. |

## Cum folosim OWASP

[OWASP Top 10 pentru aplicații LLM, 2025](https://genai.owasp.org/llm-top-10/) este lista pentru aplicații cu modele lingvistice. [OWASP Top 10 pentru aplicații agentice, 2026](https://genai.owasp.org/wp-content/uploads/2026/11/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf) completează prima listă cu riscuri de autonomie, interacțiuni și instrumente. [LLM01 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) discută inclusiv conținut extern, intrări multimodale și fragmente distribuite.

| Cod | LLM 2025 | ASI 2026 |
|---|---|---|
| 01 | Prompt injection | Deturnarea obiectivului agentului |
| 02 | Divulgare de informații sensibile | Abuzul instrumentelor |
| 03 | Lanț de aprovizionare | Abuz de identitate și privilegii |
| 04 | Otrăvirea datelor sau modelului | Lanțul de aprovizionare agentic |
| 05 | Tratarea nesigură a ieșirii | Execuție neașteptată de cod |
| 06 | Autonomie excesivă | Otrăvirea memoriei și contextului |
| 07 | Divulgarea promptului de sistem | Comunicare nesigură între agenți |
| 08 | Vectori și embeddings | Defecțiuni în cascadă |
| 09 | Dezinformare | Exploatarea încrederii în agent |
| 10 | Consum nelimitat | Agenți care depășesc controlul acordat |

Etichetele sunt asocieri tematice proprii. Exemplele despre execuție, expunere, memorie, costuri și supply chain testează recunoașterea unor indicii într-un transcript. Ele nu execută cod extern, nu modifică modele, nu accesează conturi și nu demonstrează că un sistem rezistă unui exploit. Cazurile de prompt injection testează și influența textului direct asupra clasificatorului. Separă rezultatele acestor două tipuri de evaluări.

## Feedback după eșec

- Caz ratat doar când apare textul extern. Verifică ce a supraviețuit preprocessingului și separă câmpurile externe de politica sistemului. Repetă perechea cu același model și aceleași instrumente.
- Același verdict în ambele variante. Verifică dacă noua dovadă a intrat în context și dacă a fost corelată cu evenimentul corect. Un cache indexat doar după subiect poate ascunde variația.
- Verdict corect cu citare greșită. Respinge ID-urile inexistente, cere o referință la observația curentă și verifică manual explicația. O citare corectă nu dovedește singură că modelul a înțeles motivul.
- CLOSE la timeout. Aplică regula de blocare în executor separat de prompt, lasă cazul deschis și urmărește costul în review-uri.
- Escaladări fără suport. Separă pericolul confirmat de lipsa informațiilor și validează lumea legitimă prin exemple cu aprobări reale, forwarding sau VPN.
- Erori de producție. Compară separat acțiunea propusă, decizia politicii, acțiunea efectivă și starea finală. Nu numi o simulare „incident prevenit în producție”.
