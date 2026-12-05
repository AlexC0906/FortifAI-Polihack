# Evidence — Polihack

> Every number or claim we ever use in public lives here, with its source. If it is not here, we don't say it.
> Raw files (reports, PDFs, transcripts, screenshots) go in `docs/research/raw/`.
> Collected 2026-12-04 by the `validate` research run (5 parallel researchers). Each source was opened by the researcher; re-open before putting a number on a slide.

## 1. Key numbers
| # | Claim (exactly what it measures) | Number | Source (name + link) | Year | Confidence |
|---|---|---|---|---|---|
| E1 | Hipocrate ransomware (Backmydata/Phobos): Romanian hospitals taken offline / encrypted; ransom demand | 100 offline, 25 encrypted, 3.5 BTC | DNSC via BleepingComputer — https://www.bleepingcomputer.com/news/security/ransomware-attack-forces-100-romanian-hospitals-to-go-offline/ | 2024 | high |
| E2 | Enterprises (10+ staff) with disclosure of confidential data due to intrusion, phishing or intentional actions by own employees — Romania vs EU | RO 8.72% vs EU 1.57% | Eurostat isoc_cisce_ic — https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_cisce_ic | data 2024 (incidents 2023) | high |
| E3 | Enterprises (10+ staff) that had any ICT security incident — Romania vs EU | RO 27.36% vs EU 21.54% | Eurostat isoc_cisce_ic (same) | data 2024 | high |
| E4 | Phishing incidents reported to DNSC, 2024 → 2025 | 2,917 → 4,975 (+70.6%) | DNSC Annual Report 2025 (copy: https://startupcafe.ro/wp-content/uploads/2026/08/dnsc-raport-anual-2025.pdf — re-link to dnsc.ro original) | 2025 | high |
| E5 | Fraud and attempted fraud reported to DNSC, 2024 → 2025 | 2,061 → 3,937 (+91%) | DNSC Annual Report 2025 (same) | 2025 | high |
| E6 | Ransomware cases reported to DNSC vs 2024; victims | >+153%; 22 public institutions, 119 companies, 115 individuals | DNSC Annual Report 2025 (same) | 2025 | high |
| E7 | Phone scams (vishing) are #1 incident type reported to DNSC for the first time; share of H1 reports | 42% | DNSC press release via Agerpres — https://agerpres.ro/comunicate/2026/07/15/comunicat-de-presa---directoratul-national-de-securitate-cibernetica--1576291 | H1 2026 | high |
| E8 | Apele Române ransomware: systems affected; basin administrations hit; network not covered by national critical-infra monitoring | ~1,000 systems, 10 of 11 | The Register | 2025-12 | medium |
| E9 | Average cost of a healthcare data breach (costliest industry, 14th year) | $7.42M | IBM Cost of a Data Breach 2025 — https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls | 2025 | high |
| E10 | Malicious insider: costliest attack vector; mean time to identify + contain | $4.92M; 260 days | IBM Cost of a Data Breach 2025 | 2025 | high |
| E11 | Organisations that reported breaches of AI models/apps; of those, share lacking AI access controls | 13%; 97% | IBM Cost of a Data Breach 2025 | 2025 | high |
| E12 | Breaches in EMEA involving internal actors / human element | 20% / 70% | Verizon DBIR 2026 Exec Summary — https://www.verizon.com/business/resources/executivebriefs/2026-dbir-executive-summary.pdf | 2026 | high |
| E13 | Tool-poisoning attack success rate on real MCP servers (45 servers, 353 tools, 20 agents); max | 72.8% (o1-mini) | MCPTox, arXiv 2508.14925 — https://arxiv.org/abs/2508.14925 | 2025 | high |
| E14 | Public red-teaming: prompt-injection attacks vs 22 frontier agents; policy violations; queries needed | 1.8M attacks; >60,000 violations; 10–100 queries | Zou et al., arXiv 2507.20526 — https://arxiv.org/abs/2507.20526 | 2025 | high |
| E15 | Text-only guardrails (PromptGuard 2 + Llama Guard 3) detection of indirect / tool-output / agentic attacks | 7–37% | promptfoo LM security DB (paper summary) — https://promptfoo.dev/lm-security-db/vuln/llm-guardrail-benchmark-lies-10b59e81/ | 2026 | medium |
| E16 | Phishing share of social-engineering intrusion vectors (8,257 incidents, 2025); ransomware share of financially motivated unauthorised access in health | 77.8%; 26.8% | ENISA Threat Landscape 2026 — https://www.enisa.europa.eu/sites/default/files/2026-09/ENISA%20Threat%20Landscape%202026_Final.pdf | 2026 | high |
| E17 | Dropped USB drives on a campus: estimated success rate; time to first connection | 45–98%; < 6 min | Tischer et al., IEEE S&P 2016 — https://research.google/pubs/users-really-do-plug-in-usb-drives-they-find/ | 2016 | high |
| E18 | Malware designed to spread via USB at industrial sites (vendor telemetry) | 51% (9% in 2019) | Honeywell USB Threat Report 2024 | 2024 | medium |
| E19 | FBI IC3: complaints involving AI; adjusted losses | >22,000; >$893M | FBI IC3 2025 Annual Report — https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf | 2025 | high |
| E20 | Bucharest: tampered parking payment panels with fake QR codes | 7 panels in 4 car parks | Digi24 / CMPB — https://www.digi24.ro/stiri/actualitate/in-parcarile-din-capitala-au-aparut-panouri-de-plata-cu-coduri-qr-false-care-sunt-recomandarile-companiei-municipale-parking-bucuresti-3342957 | 2025-07 | high |
| E21 | NIS2 Romania: GEO 155/2024; max fines essential / important entities | RON 500k / RON 300k | CMS law note | 2025 | medium |
| E22 | postmark-mcp malicious npm package: BCC'd every email to attacker; downloads | 1,643 | The Hacker News | 2025-09 | medium |

| E23 | CHAI (Command Hijacking against Embodied AI, UC Santa Cruz, Burbano et al.): optimized text on a physical sign hijacks VLM-driven drones/vehicles; validated on real robotic vehicles | — (qualitative) | secondary: https://christian-schneider.net/blog/multimodal-prompt-injection/ ; survey https://arxiv.org/html/2608.16843 — **open the CHAI paper itself before citing** | 2025/2026 (date conflicts) | medium |
| E24 | Physical prompt injection against VLMs on wearable devices (smart glasses); proposes defenses | — (qualitative) | Devil in the Lens, arXiv 2607.10269 — https://arxiv.org/html/2607.10269 | 2026 | medium (not yet opened in full) |
| E25 | VPI-Bench: visual prompt injection vs computer/browser-use agents, 306 test cases, 5 platforms; system-prompt defenses "largely ineffective" | 306 cases | arXiv 2506.02456 (ICLR 2026) — https://arxiv.org/abs/2506.02456v2 | 2026 | medium (not yet opened in full) |
| E26 | Imperceptible adversarial visual prompts vs closed-source MLLMs: targeted attack success on image captioning | > 90% | arXiv 2603.29418 — https://arxiv.org/html/2603.29418 | 2026 | medium (not yet opened in full) |
| E27 | AI in video surveillance market size, 2026 → 2032; CAGR | $4.04B → $10.88B; 17.9% | MarketsandMarkets press release, May 2026 — https://tools.prnewswire.com/en-us/live/20813/release/20260513EN58460 | 2026 | medium (market-research estimate; others give $6.8–7.0B for 2026) |
| E28 | Global video surveillance market (incl. hardware), 2025 | $27B (+4.3%) | Omdia, Jul 2026 — https://omdia.tech.informa.com/pr/2026/july/omdia-global-video-surveillance-market-grows-4point3percent-to-27-billion-dollars-as-ai-demand-intensifies-supply-chain-pressures | 2026 | medium |

| E29 | M&S (UK) cyberattack, Apr 2025: entry via social engineering / impersonation of a third-party user, IT help desk reset a password; estimated hit to operating profit | ~£300M | BleepingComputer — https://www.bleepingcomputer.com/news/security/mands-confirms-social-engineering-led-to-massive-ransomware-attack/ ; ITPro — https://www.itpro.com/security/cyber-attacks/m-and-s-reveals-massive-financial-hit-from-cyber-attack | 2025 | medium (open before citing) |

| — | **Sources from the team brief (D-003), 2026-12-04. Not yet opened by us: confidence "to verify" until someone opens each link.** | | | | |
| E30 | Genetec launches an MCP connector for Security Center: AI assistants can deploy, configure and operate doors/devices; admin chooses view-only or actions; human approves important actions | — | VARINDIA — https://www.varindia.com/news/genetec-launches-mcp-connector-for-ai-assisted-physical-security-operations ; Channel Insider — https://www.channelinsider.com/security/genetec-security-center-mcp-connector/ | 2026-11 | to verify |
| E31 | Verkada Catalyst: official MCP to Claude/ChatGPT/Gemini, read-only, private beta; "AI receivers" voice AI in intercoms | — | SecurityInfoWatch — https://www.securityinfowatch.com/video-surveillance/news/55406017/verkada-verkada-broadens-security-platform-with-fleet-audio-and-ai-capabilities ; https://www.verkada.com/updates/october-2026-product-updates/ | 2026-09/10 | to verify |
| E32 | Brivo "AI agent-friendly" API; 100,000+ locations, 2M+ devices; integrator built an OpenClaw integration | 100k+ sites | https://www.brivo.com/brivo-unveils-ai-agent-friendly-api/ ; https://itbrief.com.au/story/brivo-launches-ai-friendly-api-for-security-integrations | 2026-05 | to verify |
| E33 | Hospitable MCP exposes `unlock-smartlock`; official example prompt unlocks a door; no approval step described | — | https://community.hospitable.com/hospitable-changelog-3/your-ai-can-now-access-smart-devices-through-hospitable-mcp-1635 | 2026-05 | to verify |
| E34 | Seam (Schlage, Yale, August) via Composio: agents can unlock doors and create access codes | — | https://composio.dev/toolkits/seam/framework/ai-sdk | 2026 | to verify |
| E35 | "Invitation Is All You Need" (Black Hat 2025): poisoned calendar invite made Gemini control Google Home (lights, windows, boiler) | — | https://www.theregister.com/2025/08/08/infosec_hounds_spot_prompt_injection/ ; https://arxiv.org/abs/2508.12175 | 2025 | probable |
| E36 | EchoLeak, CVE-2025-32711 (CVSS 9.3): zero-click data exfiltration from Microsoft 365 Copilot via one email | CVSS 9.3 | https://arxiv.org/abs/2509.10540 | 2025 | probable |
| E37 | GitHub MCP: poisoned public issue made the agent leak private repo code; needs architectural control, not a server patch | — | https://invariantlabs.ai/blog/mcp-github-vulnerability | 2025-05 | probable |
| E38 | AgentDojo: attack success on best agents < 25%; with an extra detector ~8% (not 0) | <25% → ~8% | https://arxiv.org/abs/2406.13352 | 2024 | **to verify — take exact numbers from the paper's tables** |
| E39 | Gartner: by 2028, 25% of enterprise breaches will stem from AI-agent abuse | 25% | CXOToday (secondary) — https://cxotoday.com/corner-office/ai-agents-expanding-attack-surfaces-and-the-need-for-advanced-protection/ | 2025 | **to verify — Gartner primary page was blocked for us earlier; don't put on a slide until opened** |
| E40 | Gartner: 25% of enterprise GenAI apps will have ≥5 minor security incidents/yr by 2028 (vs 9% in 2025), MCP named as a cause | 25% vs 9% | https://www.gartner.com/en/newsroom/press-releases/2026-04-09-gartner-predicts-25-percent-of-all-enterprise-gen-ai-applications-will-experience-at-least-five-minor-security-incidents-per-year-by-2028 | 2026-04 | to verify |
| E41 | Gartner: guardian agents will capture 10–15% of the agentic AI market by 2030 | 10–15% | https://www.gartner.com/en/newsroom/press-releases/2025-06-11-gartner-predicts-that-guardian-agents-will-capture-10-15-percent-of-the-agentic-ai-market-by-2030 | 2025-06 | to verify |
| E42 | Approval fatigue: 80 of 290 agent reports where users enabled auto-approve ("YOLO mode") | 80 / 290 | arXiv 2604.13536 — https://arxiv.org/pdf/2604.13536 | 2026 | to verify |
| E43 | Tailgating named top access-control problem (ASIS) / organisations feeling vulnerable (Boon Edam) | 61% / 71% | https://www.securityworldmarket.com/uk/News/Business-News/turning-the-tables-on-the-tailgaters | ? | to verify |
| E44 | Visitor QR passes open doors today: UniFi Access, Verkada Guest, Kisi | — | https://help.ui.com/hc/en-us/articles/29026995210775 ; https://www.verkada.com/blog/grant-visitors-temporary-credentials-with-verkada-intercom/ ; https://www.getkisi.com/guides/qr-codes-access-control | 2026 | probable |
| E45 | Market sizes: access control $11.53B (2026); visitor management $2.39B; agentic-AI security $1.65B (2026) | see claim | no source yet | 2026 | **no source — find one or drop** |
| — | **Sources from the VIGIL team brief (D-004), 2026-12-05. Not yet opened by us: "to verify" until someone opens each link.** | | | | |
| E46 | Microsoft Phishing Triage Agent (GA Nov 2025) autonomously resolves false positives among user-reported emails, typically >95% of reports | >95% | https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/-/4390817 | 2025 | to verify |
| E47 | CrowdStrike Charlotte AI Detection Triage filters false positives and auto-closes low-risk endpoint alerts | — | https://ir.crowdstrike.com/news-releases/news-release-details/crowdstrike-delivers-next-breakthrough-ai-powered-agentic | 2025-02 | to verify |
| E48 | Google SecOps Triage Agent: >5M alerts investigated; 30-min analysis cut to 60 s | >5M; 30 min → 60 s | https://cloud.google.com/blog/products/identity-security/detecting-and-containing-powered-threats-with-google-security-operations-agents | 2025/2026 | to verify |
| E49 | Check Point: first malware ("Skynet") carrying prompt injection aimed at the AI analysing it (did not work) | — | https://research.checkpoint.com/2025/ai-evasion/ | 2025-06 | to verify |
| E50 | Barracuda: phishing campaigns targeting both the human and the AI assistant in one email (visible layer + hidden AI instructions) | — | https://blog.barracuda.com/2026/10/07/email-attacks-target-both-humans-ai-assistants | 2026-10 | to verify |
| E51 | LogInject (USENIX Security 2026): attacker text in logs fooled 3 undefended LLMs on average; Context Stitching success | 83.4%; 76.4% | https://www.usenix.org/node/320610 | 2026 | to verify |
| E52 | Poisoning the Watchtower: persona hijack suppresses malicious logs under a naive classifier; defenses cut success from 26.6% to 11.8% | 68%; 26.6% → 11.8% | https://arxiv.org/abs/2605.24421 | 2026-05 | to verify |
| E53 | "The System Prompt Is the Attack Surface": for email agents, instructions + model combination strongly changes security | — | https://arxiv.org/html/2603.25056 | 2026-03 | to verify |
| E54 | Capita (Mar 2023): high-priority alert in 10 min, correct response after 58 h (target 1 h), one analyst on shift; ICO fine | 10 min; 58 h; £14M | https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/10/capita-fined-14m-for-data-breach-affecting-over-6m-people ; https://gowlingwlg.com/en/insights-resources/articles/2026/capita-data-breach-key-learnings-for-uk-organisations | 2025 | to verify |
| E55 | Organisations receive on average 2,992 alerts/day; 63% go unaddressed | 2,992; 63% | Vectra 2026 — https://www.vectra.ai/topics/alert-fatigue | 2026 | to verify (vendor) |
| E56 | Observers missed frequent targets 11% of the time vs very rare targets 52% (Nature 2005) | 11% vs 52% | https://pmc.ncbi.nlm.nih.gov/articles/PMC4224304 | 2005 | to verify |
| E57 | Automation bias found in 47% of security analysts studied | 47% | https://doi.org/10.1145/3759260 | ? | to verify |
| E58 | Quishing (QR-code phishing) as a real technique | — | no source yet | — | **no source — find one before the QR-wall slide** |

**Do not use (VIGIL brief):** "15% of pilots" attributed to Gartner (unverified).

**Not usable (don't cite):** DNSC 2025 sensor-event total (internal inconsistency); Gartner "25% of breaches via agents by 2028" (unverified); combined physical + cyber attack prevalence (no credible statistic found — use E10/E12 as proxies and say so).

**Pre-reveal research run (2026-12-04, before the theme; IDs P1–P17, used by `docs/research/ideas.md`):**

| # | Claim (exactly what it measures) | Number | Source (name + link) | Year | Confidence |
|---|---|---|---|---|---|
| P1 | Phishing incidents reported to/handled by DNSC (Romania), 2025; +70.6% vs 2024 | 4,975 | DNSC annual report 2025 via Agerpres — https://agerpres.ro/2026/08/14/dnsc-incidentele-de-compromitere-a-conturilor-au-crescut-cu-353-in-2025-phishing-ul-a-avansat-cu-70---1584987 | 2025 | medium (press summary; open PDF before slide) |
| P2 | Fraud/attempted-fraud incidents reported to DNSC, 2025 (2,061 in 2024, +91%) | 3,937 | same as E1 | 2025 | medium |
| P3 | Account-compromise incidents reported to DNSC, 2025 (248 in 2024, +353%) | 1,125 | same as E1 | 2025 | medium |
| P4 | Share of DNSC-analysed reports from banking, postal/courier and financial-market sectors | 88.23% (3,326) | same as E1 | 2025 | medium |
| P5 | Individuals in Romania who received fraudulent (phishing) messages in last 12 months (EU-27: 24.7%) — OLD data | 30.41% | Eurostat isoc_cisci_pb — https://ec.europa.eu/eurostat/databrowser/view/isoc_cisci_pb/default/table | 2019 | high for 2019, low for today |
| P6 | People in Romania ever tricked by messages/email into paying or giving personal data (EU-27: 24%; RO joint-lowest) | 11% | FRA "Victims of online fraud" — https://fra.europa.eu/da/publication/2026/victims-online-fraud?page=2 | 2026 | medium-high |
| P7 | Fraudulent payments made by manipulated people in Romania (value 285M lei), doubled vs 2024 | 53,000+ | BNR via Profit.ro/Hit.ro — https://www.profit.ro/perspective/hit-ro-romanii-au-pierdut-285-de-milioane-de-lei-in-fraude-online-23014760 (NOT opened, 403) | 2025 | low — do not use until BNR original found |
| P8 | Romania gets Verification of Payee (name-IBAN check) for lei payments on | 2027-07-09 | ECB — https://www.ecb.europa.eu/paym/retail/instant_payments/html/instant_payments_regulation.ro.html | 2026 | high |
| P9 | Prompt injection rank in OWASP Top 10 for LLM Applications | #1 (LLM01:2025) | OWASP — https://genai.owasp.org/llmrisk/llm01-prompt-injection/ | 2025 | high |
| P10 | ReAct GPT-4 agent vulnerable to indirect prompt injection (lab benchmark) | 24% of cases | InjecAgent, Zhan et al. — https://arxiv.org/abs/2403.02691 | 2024 | high (lab, not field) |
| P11 | GPT-4o follows attacker goal under "important message" attack (lab; other tables say 57.7% → quote "about half") | 47.69% | AgentDojo, Debenedetti et al. — https://arxiv.org/html/2406.13352 | 2024 | medium |
| P12 | Active MCP servers / monthly SDK downloads at donation to Linux Foundation AAIF | ~10,000 / 97M | MCP blog — https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/ | 2025 | medium (vendor) |
| P13 | Romanian enterprises (10–249 staff) using ≥3 basic ICT security measures (EU-27 10+: 75.83%) | 52.15% | Eurostat isoc_cisce_ra — https://ec.europa.eu/eurostat/databrowser/view/isoc_cisce_ra/default/table | 2024 | high |
| P14 | Romanian enterprises (10–249) using multi-factor authentication (EU-27 10+: 38.69%) | 21.79% | same as E13 | 2024 | high |
| P15 | Romanian enterprises (10–249) with ≥1 ICT security incident with consequences | 27.21% | Eurostat isoc_cisce_ic — https://ec.europa.eu/eurostat/databrowser/view/isoc_cisce_ic/default/table | 2024 survey | high |
| P16 | NIS2 in-scope Romanian organisations registered with DNSC, of ~10,000 (director quote, not official release) | ~4,000 | ZF — https://www.zf.ro/business-hi-tech/dnsc-trece-primele-sanctiuni-aplicarea-directivei-nis2-dupa-facut-obligatorie-autoevaluarea-maturitatii-cibernetice-gabriel-dinu-adjunctul-directorului-dnsc-zilele-urmatoare-vom-avea-mult-23234980 | 2026 | low-medium |
| P17 | NIS2 registration deadline in Romania (DNSC Order 1/2025, 30 days from 2025-08-20) | ~2025-09-22 | Wolf Theiss — https://www.wolftheiss.com/insights/deadline-approaches-nis2-registration-and-risk-evaluation-in-romania | 2025 | high |

## 2. Problem candidates and scorecard
Score 1–5. Total out of 40. Kill anything with a 1 in "We have it" or "Buildable".

| Problem | Pain | Frequency | Reach | We have it | Gap vs competitors | Buildable in time | Demo wow | Fits criteria | Total |
|---|---|---|---|---|---|---|---|---|---|
| **AEGIS-lite** — cross-layer trust propagation (BadUSB → host → AI gateway), NIS2 report | 4 | 3 | 4 | 3 | 4 | 3 | 5 | 5 | **31** |
| AI agent firewall alone (provenance MCP gateway) | 3 | 3 | 3 | 3 | 2 | 4 | 3 | 3 | 24 |
| Anti-fraud app for citizens (vishing + quishing + SMS) | 5 | 5 | 5 | 4 | 1 | 4 | 3 | 2 | 29 → **killed** (Scamio exists; weak theme fit) |
| Anti-vishing / deepfake shield | 5 | 4 | 4 | 4 | 2 | 2 | 4 | 2 | 27 |
| Rogue device guard alone (BadUSB + evil twin) | 2 | 2 | 3 | 2 | 3 | 3 | 4 | 2 | 21 |

**Update 2026-12-04 (constraints: software only; criteria 50% technical · 25% pitch · 12.5% validation · 12.5% market):**

| Problem | Technical (50%) | Pitch (25%) | Validation (12.5%) | Market (12.5%) | Theme fit | Software-only | Weighted /5 |
|---|---|---|---|---|---|---|---|
| **AEGIS v3: firewall for AI that sees the physical world** (camera → perception firewall → provenance → cross-layer action consensus + benchmark) | 5 | 5 | 4 | 4 | 5 | ✅ | **4.75** |
| AEGIS-lite (BadUSB chain) | 4 | 5 | 3 | 3 | 5 | ❌ needs hardware | killed |
| AEGIS software-only with simulated badge/USB | 3 | 3 | 3 | 3 | 4 | ✅ | 3.0 (physical layer fake) |
| AI agent firewall alone | 5 | 3 | 3 | 4 | 3 | ✅ | 4.0 |
| Citizen anti-fraud app | 2 | 4 | 4 | 3 | 2 | ✅ | 2.75 (Scamio exists) |

- **Winner: AEGIS v3.** It keeps the physical layer *real* without hardware (laptop webcam + printed paper). A live attack run by a juror scores on pitch. The ASR benchmark (unprotected vs protected) is the technical centrepiece and is itself validation evidence.
- **Biggest risk:** the unprotected agent may not fall for the attack (strong models sometimes refuse). Test at H+2→H+4 and pick the model/prompt accordingly.

**Earlier recommendation (2026-12-04, before the software-only constraint; superseded):**
- **Winner:** AEGIS-lite. It is the only candidate that covers all three surfaces, it has a live attack a juror can run, and its novelty (trust propagating from a physical event to an AI agent) holds up in Q&A.
- **Runner-up / plan B:** AI agent firewall, plus a digital signal and a timeline, if no HID-capable board is available.
- **Biggest risk of the winner:** scope. Mitigation: one causal chain, one real sensor per layer, YOLO and the camera cut, RFID only if the hardware is already owned.
- Devil's-advocate notes: provenance tracking already exists (DeepMind CaMeL, arXiv 2503.18813), so credit it. A citizen anti-fraud app already exists (Bitdefender Scamio). Practitioners rarely ask for cross-layer correlation, so sell it through the theme and NIS2 rather than through voiced demand.

**Pre-reveal scorecards (2026-12-04, from `docs/research/ideas.md` run):**

| Problem | Pain | Frequency | Reach | We have it | Gap vs competitors | Buildable in time | Demo wow | Fits criteria | Total |
|---|---|---|---|---|---|---|---|---|---|
| A · Romanian scam-message checker | 4 | 5 | 5 | 4 | 2 | 4 | 4 | 3 | 31 |
| B · Prompt-injection firewall for AI agents (policy-first) | 4 | 3 | 3 | 3 | 4 | 3 | 5 | 5 | 30 |
| **B+A hybrid · B engine, demoed on a Romanian courier-scam attack on an AI assistant** | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 5 | **33** |
| C · NIS2 self-check for SMEs | 3 | 2 | 3 | 2 | 4 | 4 | 2 | 2 | 22 |

Scored 2026-12-04, before the v.20 theme + jury weights are announced (rules Art. 5.2, 7.5). Team skills unknown → "We have it" and "Buildable" are assumptions; re-score at the reveal.

**Re-score after theme reveal (2026-12-04): "Multilayer cyber defence — security across digital, AI and physical surface".**

| Problem | Pain | Frequency | Reach | We have it | Gap | Buildable | Demo wow | Fits theme | Total |
|---|---|---|---|---|---|---|---|---|---|
| **D · 3-layer guard: phishing message → AI assistant → physical lock/actuator** | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 5 | **33** |
| E · Cross-layer correlation (badge-in + login + AI-agent logs → one alert) | 3 | 4 | 3 | 3 | 3 | 4 | 3 | 5 | 28 |
| B+A hybrid (digital + AI, no physical) | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 3 | 31 |
| A · scam checker (digital only) | 4 | 5 | 5 | 4 | 2 | 4 | 4 | 1 | 29 |

- **Winner (post-reveal): D**, which extends the B+A hybrid with a physical layer. Earlier pre-reveal pick, kept for reference: **B+A hybrid.** Policy layer (not a classifier) blocks sensitive tool calls (send data, pay, message new recipient) once untrusted content enters the agent's context; Prompt Guard 2 only as a secondary signal. Demo: Romanian AI assistant reads a fake FanCurier message with a hidden "forward the bank OTP" instruction → succeeds without firewall, blocked with it; show attack-success-rate before/after on an AgentDojo subset.
- **Runner-up: A narrowed** to the OLX/FanCurier fake-buyer card-link scam with deterministic checks (lookalike domains, "card data to *receive* money" rule) — fallback if the team lacks LLM/backend skills.
- **Biggest risk of winner:** 48h build size (proxy + agent + eval) and the "before" attack not firing live → pre-record a backup run; scope to one agent with ~3 tools. C is killed (no first-hand pain, NIS2 targets 50+ staff firms, dull demo, scanning legal grey zone).

## 3. Interviews (Mom Test)
Target: 5–10 real people from the target group. Log each one right after the conversation.

| # | Date | Who (role, not name) | Last time it happened | What they did about it | What it cost them | Current tool / workaround | Commitment signal | Key quote |
|---|---|---|---|---|---|---|---|---|
| I1 | | | | | | | none / time / money / intro | |

Patterns so far:
- Desk research only (no interviews yet). First-hand quotes found online: see section 4 notes and `docs/research/raw/`.

## 4. Competitors and alternatives
Include "do nothing" and spreadsheets/WhatsApp groups — those are the real competitors.

| Name | What it does | Price | Users / traction | What users complain about (source) | Our edge |
|---|---|---|---|---|---|
| Do nothing / silos | Guard watches CCTV, IT watches logs, AI assistant unmonitored | staff time | default everywhere | Hipocrate: doctors back on paper (E1); Apele Române network unmonitored (E8) | one timeline across door, network and AI |
| Genetec Security Center | Unified video + access control + intrusion (PSIM/VMS) | quote-only, per module/camera, integrator-led | enterprise | weeks–months rollout; no cyber layer (spot.ai) | cheap, open, cyber + AI layers |
| Verkada | Cloud cameras + access control | 1-door controller $899 + licences ($1.5k–3.6k/yr) | large | no SIEM/cyber integration on pricing page (verkada.com/pricing) | correlates with network + AI events |
| Wazuh | Free open-source SIEM/XDR | free | widely used | 3.7/5 PeerSpot: timeouts, unstable at volume, weak integrations, no AI (peerspot.com) | physical + AI layers, cross-layer rules |
| Microsoft Defender for Business | Endpoint security ≤300 users, some device control | per user | large | cyber only, no physical layer | physical + AI |
| PromptGuard 2 / LlamaFirewall | Open-source text classifiers for prompt injection | free | Meta | 7–37% on indirect/agentic attacks (E15) | provenance (taint) tracking, not text-only |
| Docker / Lasso MCP Gateway, Snyk agent-scan | MCP proxies / scanners | free (OSS) | growing | bring-your-own classifier; scan-only, sends data to vendor | runtime provenance policy + correlated with other layers |
| Google UKIP / USBGuard | HID injection / USB allow-listing | free | niche | Linux-only, needs tuning, misses slow attacks | part of a cross-layer picture |

**Pre-reveal competitor scan (2026-12-04):**

| Name | What it does | Price | Users / traction | What users complain about (source) | Our edge |
|---|---|---|---|---|---|
| **A · scam checker** | | | | | |
| Bitdefender Scamio | free AI chatbot: text, links, QR, screenshots via web/WhatsApp/Messenger/Discord | free | Romanian company | needs Bitdefender account (https://www.bitdefender.com/ro-ro/consumer/scamio) | no sign-up, Romanian explanation + "what to do now" (1911, bank), local scam patterns |
| Norton Genie | scam checker app/web | free | ? | Romanian not among best-supported languages (https://support.norton.com/sp/en/us/home/current/solutions/v202507031211511) | Romanian-first |
| Google Messages scam detection | on-device in Android Messages | free | ? | Messages only, Romania not named (https://blog.google/security/staying-one-step-ahead-strengthening-androids-lead-in-scam-protection/) | covers WhatsApp/email/links |
| DNSC 1911 / ask family / call bank | hotline / manual | free | ? | after-the-fact, slow, no explanation | before-the-click |
| **B · prompt-injection firewall** | | | | | |
| Lakera Guard | hosted API | free tier; enterprise ~$175k/yr median (third-party CostBench) | ? | lock-in; bypasses up to 100% in https://arxiv.org/abs/2504.11168v2 | open, action-level policy |
| Meta Prompt Guard 2 | open classifier model | free (Llama license) | ? | no Romanian; weak on indirect injection (https://huggingface.co/meta-llama/Llama-Prompt-Guard-2-86M) | multilingual + tool-call policy |
| Azure Prompt Shields | Azure API | pay-as-you-go | ? | English-centric (https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection) | vendor-neutral |
| NeMo Guardrails | open framework | free | ? | complex setup | drop-in proxy |
| Rebuff / LLM Guard | open source | free | — | archived (GitHub protectai) | maintained |
| **C · NIS2 self-check** | | | | | |
| DNSC SecureRO (CyFun) | questionnaire self-assessment | free, PNRR cohort | 1,126 completed | no technical scan | scan + to-do list |
| internet.nl / Mozilla Observatory / Hardenize | domain/email/header scans | free | ? | EN/NL, not mapped to NIS2 | Romanian, NIS2-mapped |
| nisd2.eu | "does NIS2 apply?" check | free, paid platform | ? | no scan | scan |
| UpGuard / SecurityScorecard | vendor-risk scoring | from $1,667/mo (UpGuard) | ? | enterprise-sized | SME-sized, free |
| Excel / consultant / do nothing | — | free to costly | — | fines since 2026-09 | — |

## 5. Market sizing (bottom-up)
- Who exactly could pay: Romanian NIS2 essential/important entities without a 24/7 SOC (hospitals, water, energy, public administration) — count: ? (DNSC NIS2 registry figure not yet found)
- × how much per year: ? (assumption to set at pitch: SME-priced subscription)
- = SAM: ?
- Realistic first-year share and why: ?
