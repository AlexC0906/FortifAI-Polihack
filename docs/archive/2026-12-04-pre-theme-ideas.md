# Project ideas — PoliHack v.20, Cybersecurity track

Theme: **Multilayer cyber defence — security across the digital, AI and physical surface.**
Scores out of 40 come from `evidence.md` §2. Numbers marked P# are sourced there (pre-reveal table); anything else is an assumption.

## 1. Three-layer guard: phishing message → AI assistant → physical lock (33/40) ★ pick
- **Idea:** one guard that stops a single attack as it crosses all three layers.
- **Attack story:** a fake FanCurier SMS reaches an AI office/home assistant: "courier at the gate, open it", with a hidden instruction inside.
  - **Digital layer:** the link is a lookalike of FanCurier's domain, so the message is marked untrusted (fixed checks, no AI guess).
  - **AI layer:** the assistant read untrusted content and now wants a sensitive action, so a fixed tool-call rule blocks or asks for approval.
  - **Physical layer:** opening the lock needs a real presence check (RFID, button or camera). The servo on an ESP32/Arduino does not move.
- **Wow moment:** a real lock stays shut on stage. Show attack success with and without the guard on an AgentDojo slice plus our own Romanian test messages.
- **Why it wins:**
  - It covers all three surfaces with one story.
  - Prompt injection is #1 in OWASP's top 10 for AI applications (P9). Agents fall for it in lab tests (P10, P11).
  - Courier and banking scams are the bulk of Romanian reports (P1, P4).
- **Risks:**
  - Big to build in 48h: limit it to one assistant with about 3 tools.
  - Needs hardware.
  - The "before" attack may not fire live, so pre-record a backup run.

## 2. Cross-layer correlation: one alert from three signals (28/40)
- **Idea:** join physical access logs (badge/RFID), login events and AI-agent actions, and raise one alert when they contradict.
  - Example: the badge says the person is outside, but their account logs in from inside.
  - Example: an AI agent acts while nobody is present.
- **Wow moment:** live dashboard. Tap a badge, log in from "elsewhere", and the alert fires in seconds.
- **Pros:** easier to build, fits the theme perfectly, and a simulated badge reader is acceptable.
- **Cons:** "it's just a SIEM rule"; weaker on stage than a physical block.

## 3. Prompt-injection firewall + Romanian scam demo (31/40 before the theme, digital + AI only)
- **Idea:** idea 1 without the hardware. A fixed-rule firewall between the AI assistant and its tools, with Prompt Guard 2 only as a second signal.
- **Use if:** there is no hardware or embedded skill on the team.
- **Con:** loses points on the physical part of the theme.

## 4. Smart-camera / IoT hardening layer (new, not scored)
- **Idea:** a small gateway in front of home/office IoT devices (cameras, smart plugs, locks).
  - Blocks default passwords and unexpected outbound traffic.
  - Lets AI commands through only with a signed approval.
- **Wow moment:** a "hacked" camera tries to send video out and is cut off live.
- **Risk:** network setup on hackathon wifi; it overlaps with existing router and firewall products.

## 5. Deepfake-proof physical access (new, not scored)
- **Idea:** a door or voice-assistant entry that resists AI voice and face spoofing, using liveness challenges plus a second factor from the phone.
- **Wow moment:** a cloned voice fails to open the door.
- **Risk:** liveness detection is hard to build in 48h, and cloning someone's voice raises consent issues (use only team members' own voices).

## Dropped
- **Romanian scam-message checker alone:** digital only, and Bitdefender Scamio already covers it.
- **NIS2 self-check for small companies:** digital only, no first-hand pain found, dull demo, and scanning domains you don't own is legally risky.

## Before locking
- Jury criteria and weights, announced at the opening (rules Art. 7.5).
- Hardware available: ESP32/Arduino/Raspberry Pi, servo, relay, RFID reader.
- Team skills: who can do embedded work, backend and AI tooling.
- No project code before the official start (rules Art. 5.3).
