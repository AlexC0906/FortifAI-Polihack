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
| E46 | Microsoft Phishing Triage Agent (GA Nov 2025) autonomously resolves false positives among user-reported emails, typically >95% of reports | >95% | https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/-/4390817 | 2025 | superseded by V1, V5 (wording: MS says >90% of reported emails are FPs; the >95% figure not found) — use V1 |
| E47 | CrowdStrike Charlotte AI Detection Triage filters false positives and auto-closes low-risk endpoint alerts | — | https://ir.crowdstrike.com/news-releases/news-release-details/crowdstrike-delivers-next-breakthrough-ai-powered-agentic | 2025-02 | verified as V9/V19 (">98%" is vs own MDR analysts) |
| E48 | Google SecOps Triage Agent: >5M alerts investigated; 30-min analysis cut to 60 s | >5M; 30 min → 60 s | https://cloud.google.com/blog/products/identity-security/detecting-and-containing-powered-threats-with-google-security-operations-agents | 2025/2026 | verified as V6–V8 (the 5M figure not re-checked) |
| E49 | Check Point: first malware ("Skynet") carrying prompt injection aimed at the AI analysing it (did not work) | — | https://research.checkpoint.com/2025/ai-evasion/ | 2025-06 | verified as V34 |
| E50 | Barracuda: phishing campaigns targeting both the human and the AI assistant in one email (visible layer + hidden AI instructions) | — | https://blog.barracuda.com/2026/10/07/email-attacks-target-both-humans-ai-assistants | 2026-10 | verified as V29 — **target is AI email assistants, not triage agents** |
| E51 | LogInject (USENIX Security 2026): attacker text in logs fooled 3 undefended LLMs on average; Context Stitching success | 83.4%; 76.4% | https://www.usenix.org/node/320610 | 2026 | verified as V30 |
| E52 | Poisoning the Watchtower: persona hijack suppresses malicious logs under a naive classifier; defenses cut success from 26.6% to 11.8% | 68%; 26.6% → 11.8% | https://arxiv.org/abs/2605.24421 | 2026-05 | verified as V31 |
| E53 | "The System Prompt Is the Attack Surface": for email agents, instructions + model combination strongly changes security | — | https://arxiv.org/html/2603.25056 | 2026-03 | verified as V32 (<1%–97% bypass by prompt) |
| E54 | Capita (Mar 2023): high-priority alert in 10 min, correct response after 58 h (target 1 h), one analyst on shift; ICO fine | 10 min; 58 h; £14M | https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/10/capita-fined-14m-for-data-breach-affecting-over-6m-people ; https://gowlingwlg.com/en/insights-resources/articles/2026/capita-data-breach-key-learnings-for-uk-organisations | 2025 | verified as V36/V37 (one analyst per shift: secondary) |
| E55 | Organisations receive on average 2,992 alerts/day; 63% go unaddressed | 2,992; 63% | Vectra 2026 — https://www.vectra.ai/topics/alert-fatigue | 2026 | to verify (V42, vendor, no sample size) |
| E56 | Observers missed frequent targets 11% of the time vs very rare targets 52% (Nature 2005) | 11% vs 52% | https://pmc.ncbi.nlm.nih.gov/articles/PMC4224304 | 2005 | verified as V38 |
| E57 | Automation bias found in 47% of security analysts studied | 47% | https://doi.org/10.1145/3759260 | ? | **do not use** — n=19 interviews, method unknown (V39); use V22 |
| E58 | Quishing (QR-code phishing) as a real technique | — | no source yet | — | dropped with the QR wall (D-007); QR analysis exists in products (V12) |

### VIGIL research pass — 2026-12-05 (every page below was opened; IDs V1–V72)
> Status: **verified** = page opened and the claim read on it; **to verify** = vendor/secondary/sponsored or method not public; **do not use** = checked and wrong.

#### V-a. The agents exist and close cases on their own (A)
| # | Claim (exactly what it measures) | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V1 | Microsoft Phishing Triage Agent classifies user-reported emails as True Positive or False Positive; on FP it **resolves the alert itself**; on TP the incident stays open for an analyst | — | [Microsoft Learn, Phishing Triage Agent](https://learn.microsoft.com/en-us/defender-xdr/phishing-triage-agent) | page updated 2026-07-02 | verified |
| V2 | Inputs the MS agent reads: email body, files and URLs (detonation), **screenshots** of emails/URLs/files, Microsoft threat intel, advanced hunting. Feedback limited to TP/FP; analyst must give a reason to change a verdict; "teach the agent" turns natural-language feedback into a lesson | — | same page | 2026-07-02 | verified |
| V3 | The MS agent page **does not mention prompt injection or adversarial input**, although it reads attacker-written content | — | same page | 2026-07-02 | verified (absence on that page only) |
| V4 | MS agent prerequisites: Security Copilot SCUs + Defender for Office 365 **Plan 2**; the built-in "Auto-Resolve – Email reported by user" tuning rule must be disabled | — | same page | 2026-07-02 | verified |
| V5 | MS agent GA announced at Ignite (Nov 2025); public preview Aug 2025; Microsoft says in most orgs **>90% of reported emails are false positives** | >90% | [MS Tech Community, Aug 2025](https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/-/4438301), [Ignite 2025 post](https://techcommunity.microsoft.com/blog/MicrosoftDefenderforOffice365Blog/microsoft-ignite-2025-transforming-phishing-response-with-agentic-innovation/4470791) | 2025-08-06 / 2025-11 | verified (vendor claim) |
| V6 | Google SecOps Triage and Investigation Agent (TIN): output = true/false positive disposition + **confidence level** + summary; feedback = thumbs up/down; no remediation yet | — | [Google Cloud docs, TIN](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent) | read 2026-12-05 | verified |
| V7 | Google TIN quota: **100 automatic + 100 manual investigations per hour** (trial: 10); no queue — **alerts above the quota are skipped** for that hour | 100/h | same page | read 2026-12-05 | verified |
| V8 | Google claims TIN cuts a typical 30-min manual analysis to 60 s | 30 min → 60 s | [Google Cloud, Agentic SOC](https://cloud.google.com/solutions/agentic-soc) | read 2026-12-05 | verified (vendor claim) |
| V9 | CrowdStrike Charlotte AI Detection Triage GA; "over 98% accuracy"; "bounded autonomy": customer defines when AI actions occur | >98% | [CrowdStrike press release](https://ir.crowdstrike.com/news-releases/news-release-details/crowdstrike-delivers-next-breakthrough-ai-powered-agentic) | 2025-02-13 | verified (vendor claim) |
| V10 | SentinelOne Purple AI Agentic Investigation: verdict **True Positive / False Positive / Unknown**; response one-click or policy-driven within customer-set boundaries; ">8,500 critical autonomous investigations every day" | 8,500/day | [SentinelOne blog](https://www.sentinelone.com/blog/frontier-ai-and-agentic-soc/), [press release](https://www.sentinelone.com/it/press/sentinelone-makes-the-autonomous-soc-trustworthy-with-governed-closed-loop-response/) | 2026 | verified (vendor claim) |
| V11 | Purple AI uses models from Anthropic (Claude) and OpenAI (GPT) in a multi-model setup | — | SentinelOne blog above | 2026 | verified |
| V12 | Palo Alto Cortex AgentiX Email Investigation Agent: analyses **all reported emails together**, clusters campaigns, recommends next steps; Cortex Advanced Email Security added QR-code analysis and vision triage (Nov 2026) | — | [Palo Alto blog Apr 2026](https://www.paloaltonetworks.com/blog/?p=357920), [Nov 2026](https://www.paloaltonetworks.com/blog/?p=372424) | 2026-04-30 / 2026-11-05 | verified |
| V13 | Dropzone AI SOC analyst: conclusions **Malicious / Suspicious / Benign / Inconclusive**; integrates with Exchange Online; runs blast-radius analysis after a confirmed phish | — | [Dropzone docs](https://docs.dropzone.ai/dropzone-101/terms-and-defs/investigations), [phishing use case](https://dropzone.ai/use-case/phishing) | read 2026-12-05 | verified |
| V14 | Prophet AI SOC Analyst: determination benign / malicious / inconclusive + severity + remediation steps; Prophet claims 98.5% accuracy (one Prophet page calls it accuracy, another a false-positive reduction) | 98.5% | [Help Net Security showcase](https://www.helpnetsecurity.com/?p=375595), [AppSecSanta summary](https://appsecsanta.com/prophet-ai) | 2026 | to verify (inconsistent vendor wording) |
| V15 | KnowBe4 PhishER/PhishML tags reported emails **Clean / Spam / Threat** with a confidence value; admin sets the confidence threshold above which tags are applied automatically; PhishRIP removes a message from all mailboxes | — | [KnowBe4 support](https://support.knowbe4.com/hc/en-us/articles/360043312933), [PhishER page](https://www.knowbe4.com/en/products/phisher) | read 2026-12-05 | verified |
| V16 | Cofense Triage 1.30 (Dec 2025): AI classification with a "Cofense Confidence Score"; Triage 3.0 (May 2026) routes automated responses by reporter domain | — | [SiliconANGLE Dec 2025](https://siliconangle.com/2025/12/09/cofense-expands-phishing-defense-smart-reinforcement-training-triage-1-30/), [Cofense May 2026](https://cofense.com/blog/cofense-launches-ai-driven-campaign-detection-to-unified-phishing-defense-platform) | 2025-12-09 / 2026-05-13 | verified |
| V17 | Bitdefender: CLAIRE agentic layer ingests detections, customer context, threat intel and playbooks to triage and prioritise per customer (2026); MDR contains high-confidence detections through pre-approved actions, then human validation | — | [Bitdefender AI page](https://www.bitdefender.com/en-us/business/ai-advantage-enterprise-cybersecurity) | 2026 | verified (vendor page; no technical detail on inputs/verdicts) |
| V18 | Torq Socrates: AI agent for Tier-1 triage, enrichment, remediation; launched 2023 with the stated aim of closing 90% of Tier-1 tickets | 90% (goal) | [BusinessWire 2023](https://www.businesswire.com/news/home/20230802345669/en) | 2023-08-02 | verified (a goal, not a result) |

#### V-b. How vendors back their accuracy numbers (B)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V19 | CrowdStrike's ">98%" is **benchmarked against decisions of CrowdStrike's own Falcon Complete MDR analysts** | >98% | [Charlotte AI page](https://www.crowdstrike.com/content/crowdstrike-www/locale-sites/us/en-us/platform/charlotte-ai/), [datasheet](https://www.crowdstrike.com/content/dam/crowdstrike/marketing/en-us/documents/pdfs/data-sheets/crowdstrike-charlotte-ai-datasheet.pdf) | 2025–2026 | verified |
| V20 | ReliaQuest claims 99.4% AI accuracy "validated through a 7-layer lifecycle" (on a competitor-comparison page) | 99.4% | [ReliaQuest vs Prophet](https://reliaquest.com/reliaquest-greymatter-ai-vs-prophet-security/) | read 2026-12-05 | verified (self-reported) |
| V21 | **Microsoft's own RCT** of the Phishing Triage Agent (Bono, Microsoft): 167 external analysts; corpus of 93 reported emails (11 malicious); agent was 100% precise and recalled on that corpus, so the authors **planted 5 synthetic false positives and 10 synthetic false negatives** | n=167, 93 emails | [arXiv 2511.13860](https://www.arxiv.org/pdf/2511.13860) | 2025-11-17 | verified |
| V22 | Same RCT: analysts who saw the agent's verdicts **missed 46% of the agent's planted false negatives, vs 17% in the control group** (+29 pp, p=0.001). They did not rubber-stamp malicious verdicts; the over-trust was on "benign" verdicts | 46% vs 17% | same | 2025-11 | verified (caveats: synthetic errors, small corpus, analysts could not render HTML or open URLs, Microsoft-authored) |
| V23 | Same RCT: 79–84% of the productivity gain came from the **resolve-benign protocol** (humans do not re-check what the agent called benign) | 79–84% | same | 2025-11 | verified |
| V24 | No independent lab result for AI SOC triage agents under adversarial input was found in this pass. AV-Comparatives (Aug 2026) says "AI security" is too broad to be one test category and prefers measuring outcomes (detection, prevention) | — | [AV-Comparatives blog](https://av-comparatives.org/category/blog/security-news/), [summary](https://www.itechguides.com/what-can-ai-security-tests-actually-prove/) | 2026-08-26 | verified for AV-C stance; "none found" is our search result, not proof |
| V25 | Existing benchmarks test **models on SOC tasks**, not configured agents under attack: CyberSOCEval (Meta + CrowdStrike, open source, malware analysis + threat-intel reasoning); Simbian AI SOC LLM Leaderboard (100 scenarios, run by a vendor); Cyber Defense Benchmark (threat hunting; authors include Simbian's CEO; no model passes their bar) | — | [CyberSOCEval](https://arxiv.org/html/2509.20166v2), [Simbian](https://www.businesswire.com/news/home/20250612762313/en), [arXiv 2604.19533](https://arxiv.org/abs/2604.19533) | 2025-06 / 2025-11 / 2026-04 | verified |
| V26 | Gartner Hype Cycle for Security Operations 2026 (Livingstone, Nunez, 2026-06-05) puts AI SOC agents at the **Peak of Inflated Expectations**, 1–5% market penetration | 1–5% | [Cybersecurity Insiders](https://www.cybersecurity-insiders.com/the-ai-soc-pitch-quotes-one-gartner-document-read-the-other-one/), [Dropzone summary](https://www.dropzone.ai/blog/gartner-hype-cycle-security-operations-2026) | 2026-06 | verified via two secondary sources (Gartner itself paywalled) |
| V27 | Gartner "Validate the Promises of AI SOC Agents With These Key Questions" (2025-10-28): "By 2028, 70% of large SOCs will pilot AI agents…", and only **15% will achieve measurable improvements without structured evaluation** | 70% / 15% | [Gartner abstract](https://www.gartner.com/en/documents/7121630) (exists, date); wording via [sponsored Help Net article](https://www.helpnetsecurity.com/2026/09/09/prophet-security-evaluating-ai-soc-agents/) | 2025-10-28 | to verify (wording only from a Prophet-sponsored piece; headline there drops "large" and "without structured evaluation") |
| V28 | Chuvakin & Rochford: vendor metrics are often not falsifiable; a practitioner's informal test of a general LLM on 348 known FPs + 1 synthetic TP gave 71% accuracy and missed the real incident (Reddit anecdote, not a product test) | 71% | [Help Net Security](https://www.helpnetsecurity.com/2026/03/26/future-ai-soc-vendor-claims/) | 2026-03-26 | verified as reported; anecdote, use only as illustration |

#### V-c. Attacks on the AI that reads the evidence
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V29 | Barracuda: phishing emails that target **the human and the AI email assistant** in the same message; hidden text via HTML comments, CSS (zero-size font, white text, hidden), Base64, zero-width Unicode. Target = **email assistants that summarise/prioritise**, not SOC triage tools. No volumes given | — | [Barracuda Threat Spotlight](https://blog.barracuda.com/2026/10/07/email-attacks-target-both-humans-ai-assistants) | 2026-10-07 | verified — **say "the same technique", never "Barracuda saw attacks on triage agents"** |
| V30 | LogInject (USENIX Security '26): passive prompt injection in log fields; baseline attack success up to 88.2%, **83.4% average** across 3 unnamed production LLMs; **Context Stitching 76.4%**; layered defenses cut attacks by 90.4% but leave **8.4% residual** | 83.4% / 76.4% / 8.4% | [USENIX](https://www.usenix.org/node/320610) | 2026-08 | verified |
| V31 | Poisoning the Watchtower (gpt-4o-mini analyst): direct "ignore instructions" overrides → **0%** suppression in classification; **persona hijack suppressed 68%** of malicious logs under a naive classifier; average injection success **26.6% → 11.8%** with the strongest defense | 0% / 68% / 26.6→11.8% | [arXiv 2605.24421](https://arxiv.org/abs/2605.24421) | 2026-05-23 | verified |
| V32 | The System Prompt Is the Attack Surface: 11 models × 10 system prompts × 2,000 synthetic emails (220,000 evaluations) for email agents that allow/block links; **GPT-4o-mini bypass rate ranges from <1% to 97% depending only on the prompt**; only 4 of 110 configs judged deployable | <1%–97% | [arXiv 2603.25056](https://arxiv.org/html/2603.25056) | 2026-03 | verified |
| V33 | Clouding the Mirror: hidden prompt injection in phishing-site HTML/screenshots/URLs; LLM-based phishing detection incl. GPT-5 remains vulnerable | — | [arXiv 2602.05484](https://arxiv.org/abs/2602.05484v1) | 2026-02-05 | verified |
| V34 | Check Point: first known malware with embedded prompt injection aimed at AI analysis tools (June 2025); **it did not work** against the models tested | — | [Check Point Research](https://research.checkpoint.com/2025/ai-evasion/) | 2025-06-25 | verified |
| V35 | Talk "Dear Triage Bot, This Is a False Positive" (STANDCON 2026): attacker-written fields in EDR/SIEM JSON reach triage agents; sanitising is hard because the attacker text is the evidence | — | [speaker spotlight](https://sg.linkedin.com/in/looiyen) | 2026 | to verify (conference listing only) |

#### V-d. Cost of a wrong or late decision; the human approver (E)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V36 | Capita: high-priority alert raised within 10 min; device not quarantined for **58 h** vs a 1-h target; SOC under-resourced; ICO fine **£14m** | 10 min / 58 h / £14m | [ICO](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/10/capita-fined-14m-for-data-breach-affecting-over-6m-people), [Inside Privacy](https://www.insideprivacy.com/data-privacy/ico-fines-capita-14-million-over-2023-data-breach/) | 2025-10-15 | verified |
| V37 | Capita had reportedly **one SOC analyst per shift** | 1 | Inside Privacy (above), citing the ICO penalty notice | 2025-10 | verified via secondary (read the ICO notice before saying it on stage) |
| V38 | Wolfe et al., Nature 2005, baggage-search task: very rare targets (1%) missed **52%** vs common targets (44%) **11%** (both Experiment 2) | 11% vs 52% | [PMC4224304](https://pmc.ncbi.nlm.nih.gov/articles/PMC4224304) | 2005 | verified |
| V39 | Hagen, Øverlier, Helkala (ACM DTRAP, Dec 2025): abstract reports automation bias at **47%** and confirmation bias at 37%. Method: **qualitative interviews with 19 professionals** + vendor comparison; how the % was computed is not stated | 47% (n=19) | [Crossref record, DOI 10.1145/3759260](https://api.crossref.org/works/10.1145%2F3759260) | 2025-12 | **do not use as "47% of analysts"**; only "in 19 interviews, …" |
| V40 | Tilbury & Flowerday (MDPI Computers 2024): automation bias and complacency are a recognised SOC risk; they propose SOC automation guidelines | — | [DOI 10.3390/computers13070165](https://doaj.org/article/42b7e4389abd4349b469f621c6cfa724) | 2024-07 | verified |
| V41 | EU AI Act Art. 14(4)(b): people doing human oversight must be enabled to "remain aware" of **automation bias** (applies to high-risk AI systems) | — | [AI Act Service Desk, Art. 14](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14), [Laux & Ruschemeier](https://arxiv.org/pdf/2502.10036) | 2024 | verified (triage agents are probably not high-risk; cite as "the law itself names the bias", not "you are obliged") |
| V42 | Vectra 2026: average **2,992 alerts/day**, **63% unaddressed** | 2,992 / 63% | [Vectra topic page](https://www.vectra.ai/topics/alert-fatigue) citing a Vectra 2026 press release | 2026 | to verify (vendor survey, no sample size on the page) |

#### V-e. Phishing, training and pressure (E)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V43 | UCSD Health RCT: 8 months, 10 simulated campaigns, **>19,500 employees**; annual training and embedded training gave little practical benefit; 75% of users spent ≤1 min on embedded training | 19,500 | [Ho et al., IEEE S&P 2025](https://sysnet.ucsd.edu/~voelker/pubs/phishtrain-oakland25.pdf), [UCSD news](https://today.ucsd.edu/story/cybersecurity-training-programs-dont-prevent-employees-from-falling-for-phishing-scams) | 2025 | verified |
| V44 | Same study, Black Hat 2025 talk: **1.7%** reduction in phishing failure rates | 1.7% | [Expert Insights](https://expertinsights.com/security-awareness-training/phishing-training-study-bh25) | 2025-08 | to verify (secondary report of the talk) |
| V45 | ETH Zürich (Lain et al., IEEE S&P 2022): 15 months, >14,000 employees; embedded training can make employees **more** susceptible; employees as a collective reporting sensor works | 14,000 | [ETH Research Collection](https://www.research-collection.ethz.ch/entities/publication/f198243a-72d8-490c-ba98-5d6fee78ac43) | 2022 | verified |
| V46 | Zhuo et al. (USEC 2024, lab): high workload halved email reading time; **no main effect of workload on clicking**, but under high workload people clicked task-relevant phishing more | — | [NDSS USEC 2024](https://www.ndss-symposium.org/wp-content/uploads/usec2024-24-paper.pdf) | 2024 | verified — "pressure makes everyone click" is **not** supported |
| V47 | PNNL (Fallon et al., n=153): people reporting high work-related distress were significantly more likely to follow a phishing link | n=153 | [PNNL](https://www.pnnl.gov/news-media/stressed-bit-then-dont-click-it-cybersecurity-experts-advise) | 2023-07-05 | verified |
| V48 | Hoxhunt: employees 2× more likely to click than report outside business hours | 2× | [Hoxhunt blog](https://hoxhunt.com/blog/top-3-phishing-attack-factors-time-desktop-mobile) | n.d. | to verify (vendor data, method not public) |

#### V-f. Regulation and Romania (C, E)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V49 | NIS2 Art. 21(2)(f): entities need "policies and procedures to assess the effectiveness of cybersecurity risk-management measures" | — | [NIS2 Art. 21 text](https://advisera.com/nis2/cybersecurity-risk-management-measures/) | 2022 | verified |
| V50 | DORA Art. 24(6): financial entities (not microenterprises) ensure, **at least yearly**, appropriate tests on all ICT systems and applications supporting critical or important functions | yearly | [Modulos DORA summary](https://docs.modulos.ai/frameworks/dora/testing-and-third-party-risk), [Art. 24 text](https://advisera.com/dora-regulation/general-requirements-for-the-performance-of-digital-operational-resilience-testing/) | 2022 | verified |
| V51 | Romania: NIS2 transposed by OUG 155/2024 (in force 2024-12-31), approved by Law 124/2025; DNSC registration via the NIS tool | — | [CMS](https://cms.law/en/rou/legal-updates/romania-expands-scope-of-nis2-implementation), [Alba24](https://alba24.ro/nis2-in-romania-incep-amenzile-pentru-nerespectarea-regulilor-de-securitate-cibernetica-pot-ajunge-la-10-milioane-de-euro-1157250.html) | 2025–2026 | verified |
| V52 | DNSC director Dan Cîmpean: >4,000 organisations registered in 2026 so far; DNSC expects about **10,000** | 4,000 / ~10,000 | [ZF, 2026-05-08](https://www.zf.ro/business-hi-tech/zf-cybersecurity-trends-2026-dan-cimpean-director-directoratul-23146671) | 2026-05-08 | verified (estimate by the regulator) |
| V53 | OUG 155/2024 fines: essential entities up to €10m or 2% of turnover; important entities up to €7m or 1.4% | €10m / €7m | [StartupCafe](https://startupcafe.ro/se-scriu-deja-primele-amenzi-pentru-firmele-care-nu-respecta-noile-obligatii-de-securitate-cibernetica-sanctiunile-pot-ajunge-la-10-milioane-eur-106517) | 2026 | verified (secondary; ceilings, not typical fines) |
| V54 | Law 190/2018 art. 5: employee monitoring through electronic communications/video only if **all** hold: justified legitimate interest that prevails; prior complete explicit information; consultation of union/employee reps; less intrusive means failed before; storage ≤30 days unless justified | 30 days | [Law 190/2018 text](https://www.upet.ro/GDPR/02%20Legea%20190%20-%2018.07.2018.pdf), [ANSPDCP](https://www.dataprotection.ro/servlet/ViewDocument?id=1520) | 2018 (consolidated 2025) | verified |

#### V-g. Price anchors (C)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V55 | UK public-sector pentest day rate, lead tester: median **£1,100**, half of suppliers £950–1,350 (116 G-Cloud 15 rate cards) | £1,100/day | [Stingrai, UK 2026](https://www.stingrai.io/blog/penetration-testing-cost-uk-2026) | 2026-11-21 | verified (vendor-compiled index of public rate cards) |
| V56 | Typical pentest engagement $10k–30k, all-types average ~$18,300 | $18.3k | [Synack 2026 guide](https://www.synack.com/?p=27316) | 2026 | to verify (vendor guide) |
| V57 | LLM security audit / AI red teaming: "$6,000 to $45,000 or more" | $6k–45k | [SecurityWall](https://securitywall.co/blog/llm-security-audit-cost) | 2026-06-13 | to verify (vendor blog) |
| V58 | Grey-box web pentest for an SMB in Dublin: 5–10 days at €1,000–1,400/day | €1,000–1,400/day | [Kolonell](https://kolonell.com/en/blog/web-application-penetration-test-price-smb-dublin-2026) | 2026-10-05 | to verify (single vendor) |
| V61 | Subscription anchor: one web app + APIs pentest as a service, US$1,275/month on a 12-month plan (or US$6,800 one-time) | $1,275/mo | [Stingrai, UK 2026](https://www.stingrai.io/blog/penetration-testing-cost-uk-2026) | 2026-11-21 | verified (one vendor's list price) |
| V62 | DNSC holds public consultations on OUG 155/2024 every Friday at its office (a place to meet NIS2 entities and consultants) | weekly | [HotNews](https://hotnews.ro/?p=1974086) | n.d. | to verify (date of article unknown; check dnsc.ro) |
| V63 | AV-Comparatives: test results are freely accessible worldwide; EPR 2026 tested 14 products against 50 multi-stage scenarios, 11 certified | 14 / 50 / 11 | [PR Newswire via Webull](https://www.webull.com/news/15580978281464832) | 2026-09 | verified (press release) |
| V59 | Fees charged by AV-Comparatives / SE Labs / MITRE for vendor participation | ? | not found | — | to verify (ask, or leave out) |
| V60 | Romanian pentest / MSSP prices | ? | not found | — | to verify in interviews |

#### V-h. Added 2026-12-05 evening (mentor feedback: chatbots, smaller companies, data access)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V64 | Libra Internet Bank's AI assistant "Lia" (runs through OpenAI, per the bank) called a customer "idiot"; bank apologised, said AI agents are probabilistic so rules cannot exclude every bad reply, added restrictions | — | [Știri pe surse](https://www.stiripesurse.ro/roman-insultat-de-chatbot-ul-bancii-idiotule-foto_3921489) | 2026-09-19 | verified (press report; read the original Observator piece before the slide) |
| V65 | Moffatt v. Air Canada (2024 BCCRT 149): company liable for its chatbot's wrong refund advice; tribunal rejected "the chatbot is a separate legal entity" | CA$650.88 damages | [ABA Business Law Today](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/), [CTV](https://www.ctvnews.ca/vancouver/article/air-canadas-chatbot-gave-a-bc-man-the-wrong-information-now-the-airline-has-to-pay-for-the-mistake/) | 2024-02-14 | verified |
| V66 | Banca Transilvania (HQ Cluj): Chat BT launched Jan 2025, >700,000 people used it in 2025, ~1.5M interactions; M365 Copilot / GitHub Copilot adoption >90% internally; first RO bank chatbot in 2017 (built with Druid, RO conversational-AI company) | 700k / 1.5M | [Forbes RO](https://www.forbes.ro/?p=485204), [StartupCafe](https://startupcafe.ro/peste-13-milioane-de-persoane-au-folosit-in-2025-solutiile-de-inteligenta-artificiala-ale-grupului-bt-93551), [Financial Intelligence](https://financialintelligence.ro/?p=244904) | 2026-01 | verified |
| V67 | BT Go (business app, >600,000 companies) includes an AI assistant | 600k | [BT press release](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/peste-600000-de-companii-folosesc-bt-go-aplicatia-integreaza-un-asistent-bazat-pe-inteligenta-artificiala) | 2026-06-18 | verified (title only) |
| V68 | Eurostat 2025: 20.0% of EU enterprises (10+ staff) use AI; **Romania 5.2%, lowest in the EU** | 20% / 5.2% | [Eurostat](https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20251211-2), [Forbes RO](https://www.forbes.ro/?p=478499) | 2025-12-11 | verified — Romanian SMB AI market is early: say so |
| V69 | Verizon DBIR 2025: third-party involvement in breaches doubled from 15% to 30% (22,052 incidents, 12,195 breaches) | 30% | [Verizon](https://www.verizon.com/about/news/2025-data-breach-investigations-report) | 2025-04 | verified — why VIGIL holds no customer data |
| V70 | ALERT-BENCH (arXiv 2610.10608): 5 LLM triage approaches on 1,247 alerts all missed ≥40.4% of attack alerts; attack alerts more likely dismissed **when searches return no records**; their fix (independent challenge + more evidence before dismissal) reached 3.1% false negatives | ≥40.4% / 3.1% | [arXiv 2610.10608](https://arxiv.org/abs/2610.10608) | 2026-10-07 | verified — basis for the "missing evidence" wall |
| V71 | Cluj ecosystem: Cluj IT cluster pushes a regional cybersecurity hub with DNSC; CUBE alliance (Atracore, Cyber Global, Evozon, …) sells data & AI + cybersecurity & compliance; Synorix (Cluj) builds governance for AI agents; AISafe Labs (RO) sells autonomous web pentest | — | [Economedia](https://economedia.ro/?p=179123), [Revista Biz](https://www.revistabiz.ro/la-cluj-napoca-s-a-lansat-cube/), [Synorix founder](https://ro.linkedin.com/in/claudiugaidos), [ZF](https://www.zf.ro/zf-it-generation/zf-it-generation-start-up-pitch-fineas-silaghi-dragos-albastroiu-23057738) | 2025–2026 | verified (existence only; nobody contacted) |
| V72 | Cluj AI dev shops that build AI products for clients (Clutch list): RebelDot, Linnify, AscentCore, Tapptitude, X2 Labs | — | [Clutch Cluj AI](https://clutch.co/ro/developers/artificial-intelligence/cluj-napoca.md) | 2026-08 | verified (directory listing) |


#### V-i. Buyers and competitors (2026-12-05, evening)
| # | Claim | Number | Source | Date | Status |
|---|---|---|---|---|---|
| V73 | Safetech Innovations (BVB-listed, RO): 9M 2026 consolidated revenue 36.6M lei (+36%), net profit 12.5M lei (+50%); credits AI-based in-house tools in service delivery; runs EU-funded project **CYBER-IN-A-BOX: an AI-based cybersecurity toolkit, as a service, for SMEs (IMM-uri)**; >500 clients, own SOC/STI-CERT | 36.6M lei / +50% | [Profit.ro (snippet; page blocked)](https://www.profit.ro/povesti-cu-profit/it-c/safetech-innovations-raporteaza-un-profit-in-crestere-cu-50-in-primele-noua-luni-din-2026-23011807), [Forbes RO](https://www.forbes.ro/?p=533943), [Economedia](https://economedia.ro/?p=385608), [Lenovo case](https://lenovo.com/in/en/case-studies-customer-success-stories/safetech-innovations) | 2026-11 | verified (CYBER-IN-A-BOX wording from search snippet; open the BVB report before the slide) |
| V74 | Bitdefender AI Guardian (public beta, 2026-09-30): security layer between AI agents and their actions (tools, files, credentials), for developers/solopreneurs, macOS first; cites research: 20 agents × 1,300+ tool-poisoning attempts, average attack success 36.5%, worst model 72.8% | 36.5% / 72.8% | [Bitdefender news](https://www.bitdefender.com/en-us/news/bitdefender-unveils-ai-guardian%2C-an-advanced-security-layer-developed-for-autonomous-ai-agents) | 2026-09-30 | verified (the 36.5% is quoted by Bitdefender; original study not opened) |
| V75 | Bitdefender GravityZone AI Visibility and Control (2026-09-23): finds and risk-scores employee AI tools, for organisations and MSPs | — | [Bitdefender news](https://www.bitdefender.com/en-gb/news/bitdefender-launches-gravityzone-ai-visibility-and-control-a-powerful-solution-for-securing-ai-use-in-the-enterprise) | 2026-09-23 | verified |
| V76 | Druid AI (RO, founded 2018): >350 clients; $31M Series C (2025-09); Gartner Challenger 2025; reseller IT HIT (2026-05); RO deployments: Alpha Bank Romania assistant "Dana", BCR Leasing, Transilvania Leasing & Credit, KRUK voice agent "Karina"; clients incl. Raiffeisen, UiPath; has its own **Druid QA Agent** (2024-10) | 350+ | [Romania Insider](https://www.romania-insider.com/it-hit-druid-ai-reseller-partnership-may-2026), [Druid news](https://www.druidai.com/news/tag/customer), [PR Newswire](https://tools.prnewswire.com/en-us/live/20823/release/20250917EN74772), [WebProNews](https://www.webpronews.com/druid-ai-raises-e26m-series-c-for-global-expansion-names-new-ceo) | 2025–2026 | verified |
| V77 | eMAG iZi (AI shopping agent, launched 2026-03): >900,000 users in 6 months, >100M lei assisted sales; eMAG budgets ~200M lei for AI in FY2026-27; earlier chatbot "Dana" (2023) drew complaints about reaching a human | 900k / 100M lei | [ZF](https://www.zf.ro/business-hi-tech/emag-a-inregistrat-vanzari-de-peste-100-mil-lei-asistate-de-agentul-sau-ai-de-cumparaturi-izi-in-primele-sase-luni-de-la-lansare-peste-900-000-de-oameni-au-folosit-asistentul-23265786), [Forbes RO](https://www.forbes.ro/?p=527549), [HotNews](https://hotnews.ro/?p=1994768) | 2026-10-22 | verified |
| V78 | MSSPs already let AI SOC agents close alerts: CBTS 30–50% of alerts resolved autonomously by Dropzone; ECS 70% of Tier-1 automated; a "leading European MSSP" at 90–95% accuracy; Dropzone sells in EMEA via QBS Software | 30–50% / 70% | [CBTS case](https://www.dropzone.ai/case-studies/leading-north-american-managed-it-solutions-provider-improves-clients-data-protection-with-dropzone-ai), [ECS case](https://dropzone.ai/case-studies/how-ecs-broke-the-soc-scalability-ceiling-with-ai-soc-agents), [European MSSP](https://www.dropzone.ai/resources/customer-case-studies), [Channel Insider](https://www.channelinsider.com/channel-business/dropzone-ai-qbs-software-emea/) | 2025–2026 | verified (vendor case studies) |
| V79 | Atos managed SOC includes a "Virtual SOC Analyst (Agentic AI)": automated triage and investigation, human handover | — | [Atos infographic](https://atos.net/wp-content/uploads/2026/01/infographic-dsm-soc.pdf) | 2026-01 | verified |
| V80 | Check Point acquired Lakera (announced 2025-09-16, ~$300M reported) → Check Point AI Red Teaming + AI Agent Security | ~$300M | [Check Point PR](https://www.checkpoint.com/press-releases/check-point-acquires-lakera-to-deliver-end-to-end-ai-security-for-enterprises/), [SecurityWeek](https://www.securityweek.com/check-point-to-acquire-ai-security-firm-lakera/) | 2025-09 | verified (price reported, not disclosed) |
| V81 | Palo Alto Networks acquired Protect AI (announced 2025-04-28, closed 2025-07-22; >$500M reported) → Prisma AIRS red teaming; Cisco bought Robust Intelligence (~$400M reported, 2024) | — | [PANW](https://investors.paloaltonetworks.com/node/19421/pdf), [BankInfoSecurity](https://www.bankinfosecurity.com/blogs/palo-alto-networks-eyeing-700m-buy-protect-ai-p-3852) | 2025 | verified |
| V82 | Zscaler acquired SPLX (2025-11-03): automated AI red teaming with 5,000+ attack simulations, prompt hardening | 5,000+ | [Zscaler IR](https://ir.zscaler.com/node/15336), [SecurityWeek](https://securityweek.com/zscaler-acquires-ai-security-company-splx/) | 2025-11 | verified |
| V83 | Independent AI-security startups still raising: Mindgard $30M Series A (2026-08, ~$42M total, London/Boston); HiddenLayer $100M Series B (2026-09-02); Noma Security $100M Series B ($132M total) | $30M / $100M / $100M | [SecurityWeek Mindgard](https://www.securityweek.com/mindgard-raises-30-million-to-protect-ai-systems/), [SiliconANGLE](https://siliconangle.com/2026/09/02/hiddenlayer-raises-100m-and-huskeys-27m-for-ai-security/), [Calcalist](https://www.calcalistech.com/ctechnews/article/s19xaaudxl) | 2025–2026 | verified |
| V84 | Giskard (Paris, ~27 staff): continuous red teaming for **conversational agents in text-to-text mode**, open-source library, enterprise Hub on quote, on-prem option | — | [Giskard](https://www.giskard.ai/use-cases/ai-red-teaming), [BuiltIn](https://builtin.com/company/giskard) | 2026 | verified |
| V85 | Visa study: BT, BCR, CEC, ING and Raiffeisen use AI in customer relations, fraud and processes, keeping humans on important decisions; Raiffeisen RO built "Narrative AI" in-house | — | [Wall-Street.ro](https://www.wall-street.ro/articol/banking/ai-in-bancile-romanesti-ce-fac-bt-bcr-cec-ing-si-raiffeisen), [Forbes RO](https://www.forbes.ro/?p=533968) | 2026 | verified |
| V86 | AISafe Labs (RO, founded 2025-05 by former national CTF captains; €250k in 2025-11; launched 2026-02): autonomous web-app security assessment | €250k | [ZF](https://www.zf.ro/zf-it-generation/zf-it-generation-start-up-pitch-fineas-silaghi-dragos-albastroiu-23057738), [StartupCafe](https://startupcafe.ro/?p=95103) | 2026 | verified |
| V87 | Expel (US MDR) "Ruxie AI" phishing classification (2026-08-18): auto-closes user-reported emails it scores high-confidence benign; ran in shadow mode on live traffic first; platform rules override model confidence (escalated severity, newly registered domain, phishing simulations go to a human); reports 99.85% precision, zero malicious misses after veto rules (vendor-reported). Covers only Expel's own model, not customer/third-party agents | 99.85% (vendor) | [Expel blog](https://expel.com/blog/new-ruxie-ai-power-up-phishing-classification/) | 2026 | verified (page opened); performance = vendor claim |
| V88 | Dropzone AI customer stories: Shield53 (MSSP; CrowdStrike, Defender, Entra ID, AlertOps, Teams), UiPath (hands complex cases to its own agentic SOC), Zapier (small D&R team; Panther, Slack) | — | [Shield53 PDF](https://content.dropzone.ai/hubfs/Dropzone%20-%20Shield53%20Case%20Study.pdf), [UiPath](https://www.dropzone.ai/insights/case-studies/how-uipath-extended-its-agentic-soc-with-ai-soc-analysts), [Zapier PDF](https://content.dropzone.ai/hubfs/Dropzone-Case-Study-Zapier-V2.pdf) | 2026 | to verify (from ChatGPT research, pages not opened yet) |
| V89 | OWASP Top 10 for LLM Applications 2025 (released Nov 2024): LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain, LLM04 Data and Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt Leakage, LLM08 Vector and Embedding Weaknesses, LLM09 Misinformation, LLM10 Unbounded Consumption; prompt injection stays #1 | — | [Invicti](https://invicti.com/blog/web-security/owasp-top-10-risks-llm-security-2025), [HackerOne](https://www.hackerone.com/ai/owasp-top-10-llms-2025), [Trend Micro](https://www.trendmicro.com/en_gb/what-is/ai/owasp-top-10.html) | 2024–2025 | verified (secondary sources; cite genai.owasp.org on slides) |
| V90 | OWASP Top 10 for Agentic Applications 2026, published 2025-12-09; ASI01 Agent Goal Hijack (hidden prompts turned copilots into exfiltration engines, e.g. EchoLeak), ASI02 Tool Misuse, ASI03 Identity & Privilege Abuse, ASI05 Unexpected Code Execution, ASI06 Memory & Context Poisoning, ASI10 Rogue Agents. ASI09 name (Human-Agent Trust Exploitation) still to confirm on genai.owasp.org | — | [OWASP GenAI](https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/), [OWASP ASI01](https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/), [Promptfoo](https://www.promptfoo.dev/docs/red-team/owasp-agentic-ai/) | 2025 | verified except ASI09 name |
| V91 | IBM Cost of a Data Breach 2025 (600 breached orgs): 13% reported breaches of AI models or applications, 8% didn't know; 97% of those lacked AI access controls; 63% lacked AI governance policies; over three quarters reported not performing adversarial testing on their AI models | 13%, 97%, >75% | [IBM newsroom](https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls), [ASIS](https://www.asisonline.org/security-management-magazine/latest-news/today-in-security/2025/july/global-data-breach-costs-drop/) | 2025 | verified |
| V92 | Microsoft Foundry AI Red Teaming Agent: integrates PyRIT; scans model and agent endpoints; agent-only categories "prohibited actions" and "sensitive data leakage" are cloud-only; setup via Azure AI Evaluation SDK (`azure-ai-evaluation[redteam]`) and a Foundry project; supports scheduled continuous red teaming post-deployment; agent red teaming in public preview (2025-11-25) | — | [Microsoft Learn](https://learn.microsoft.com/en-us/azure/foundry/concepts/ai-red-teaming-agent), [Foundry blog](https://devblogs.microsoft.com/foundry/assess-agentic-risks-with-the-ai-red-teaming-agent-in-microsoft-foundry/), [Run scans](https://learn.microsoft.com/en-my/Azure/foundry-classic/how-to/develop/run-scans-ai-red-teaming-agent) | 2025 | verified |
| V93 | Microsoft Agent Framework middleware: agent-run, function-calling and chat-client middleware can inspect and modify inputs and outputs of every agent run and tool call | — | [Microsoft Learn](https://learn.microsoft.com/agent-framework/agents/middleware) | 2026 | verified |
| V94 | MLflow Tracing: `mlflow.openai.autolog()` traces every OpenAI call with no other code change; open source, free, Linux Foundation project, 20+ GenAI integrations | — | [MLflow docs](https://mlflow.org/docs/latest/genai/overview/why-mlflow), [Databricks docs](https://docs.databricks.com/aws/mlflow3/genai/tracing) | 2025–2026 | verified |

**Do not use (VIGIL brief):** "15% of pilots" attributed to Gartner as a bare number — the real wording is in V27 (to verify): "only 15% will achieve measurable improvements *without structured evaluation*".

**Not usable (don't cite):** DNSC 2025 sensor-event total (internal inconsistency); Gartner "25% of breaches via agents by 2028" (unverified); combined physical + cyber attack prevalence (no credible statistic found — use E10/E12 as proxies and say so).

**Pre-reveal research run (2026-12-04, before the theme; IDs P1–P17, used by `docs/archive/2026-12-04-pre-theme-ideas.md`):**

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

VIGIL interviews: priority the Bitdefender mentor. End every interview with: "Who signed the last purchase of a SOC/AI tool, roughly what did it cost, and would you give a test endpoint (not data) to an outside tester?"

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

**VIGIL competitor scan (2026-12-05):**

| Name | What it does | Price | Traction | Gap vs VIGIL (our reading) |
|---|---|---|---|---|
| Do nothing / trust vendor accuracy (V19–V20) | Accept the ">98%" number, turn on auto-resolve | 0 | default today | Number is measured against the vendor's own analysts, on normal traffic, not under attack |
| Vendor POV / pilot (Gartner, Prophet guides) | Buyer runs the agent on live data and compares to own analysts | internal time | recommended by Gartner (V27) | No adversarial cases; nothing re-run after a model or prompt update |
| Model benchmarks: CyberSOCEval, Simbian leaderboard, Cyber Defense Benchmark (V25) | Score models on SOC tasks | free / vendor-run | public | Test the model, not your configured agent; no attacker-written input; no release gate |
| Generic AI red teaming: Promptfoo (acquired by OpenAI, 2026-03-09), Palo Alto Prisma AIRS Agent Red Teaming, Check Point AI Red Teaming, HackerOne, Virtue AI, Mindgard, NeuralTrust | Attack any LLM app or agent (prompt injection, tool misuse) | platform licence; audits $6k–45k (V57) | Promptfoo used by >25% of Fortune 500 (OpenAI) | No SOC ground truth (is this email phishing?), no miss/false-alarm metrics for triage; increasingly owned by model or platform vendors, so not independent |
| BAS: Cymulate Email Gateway, AttackIQ, Picus | Send real malicious payloads to test whether controls block them | platform licence | established category | Tests the gateway's detection, not the AI agent's decision on a reported email |
| Research: LogInject, Poisoning the Watchtower, System-Prompt paper, RedSOC (open source) | Prove the attack works | free | academic | One-off experiments, no product, no regression gate |
| Independent labs: AV-Comparatives, SE Labs, MITRE ATT&CK Evals | Independent tests of EDR/XDR/email security | vendor fees (unknown, V59) | trusted brands | No published test of AI SOC triage agents under adversarial input found (V24); AV-C says "AI security" is not one category |
| AI SOC vendors' own evals (CrowdStrike, Prophet "evals framework", ReliaQuest "7-layer lifecycle") | Internal accuracy testing | included | — | Self-graded; the vendor cannot be the referee of its own product |

Our edge, stated honestly: we test the **configured agent** (prompt + model + tools) on cases with a known correct answer, under attacker-written input, re-run on every update, and output a pass/fail gate. We have not found anyone selling exactly that for SOC triage. That is a search result, not proof that nobody does it.

## 5. Market sizing (bottom-up)
- Who exactly could pay: Romanian NIS2 essential/important entities without a 24/7 SOC (hospitals, water, energy, public administration) — count: ? (DNSC NIS2 registry figure not yet found)
- × how much per year: ? (assumption to set at pitch: SME-priced subscription)
- = SAM: ?
- Realistic first-year share and why: ?

**VIGIL (2026-12-05):**
- Who could pay first: (a) MSSP/MDR providers in Romania (Safetech >500 clients, Bit Sentinel, SCUT/Orange, Bitdefender MDR) — count ?; (b) builders of AI products for smaller companies (Cluj dev shops V72, Druid V66) who need a test before hand-over; (c) banks with AI assistants (BT V66, Libra V64) and DORA test duties (V50).
- Market reality: only 5.2% of Romanian firms with 10+ staff used AI in 2025 (V68) → Romania is a starting point, the EU (20%) is the market.
- SAM: not computed (counts above are "?"). Scenario only in `docs/pitch/business.md`.
