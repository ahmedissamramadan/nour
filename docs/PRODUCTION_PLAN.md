# Nour (نور) - Production Launch & Scale Plan

**Product:** Nour (`نور` - تعلّم الذكاء الاصطناعي بالمصري | من Artelligence)  
**Live Target:** `https://ahmedissamramadan.github.io/nour/#/home`  
**Canonical Repository:** `https://github.com/ahmedissamramadan/nour` (baseline `0d9e0a5` -> release `v0.15.0`)  
**Scope:** Bridges the verified `v0.15.0` public PWA release to user validation, Egypt PDPL 151/2020 compliance, hybrid LLM + RAG migration, and B2C/B2B/B2G commercialization gates.

---

## 1. Source Mining & Context Record

All accessible local, git, live web, browser, and MCP sources were audited prior to the `v0.15.0` hardening release. Every decision in this plan is grounded in verified findings from those sources.

| Source | Access Status | Concrete Verified Findings |
|---|---|---|
| **Live Site (`https://ahmedissamramadan.github.io/nour/`)** | Accessible (`HTTP/2 200`, `last-modified: Mon, 14 Dec 2026 18:01:37 GMT`) | Offline-capable Egyptian Arabic AI literacy PWA (`nour-v0.14.0`). Un-onboarded `#/home` redirects to `#/start`. All 68 precached `sw.js` assets returned HTTP 200 and 6 MP3 files returned `audio/mp3`. Prior to `v0.15.0`, `robots.txt`, `sitemap.xml`, `404.html`, and `favicon.ico` returned HTTP 404. |
| **Canonical Repo (`ahmedissamramadan/nour`)** | Accessible via `git clone` (`HEAD: 0d9e0a5`); `gh` CLI unavailable (invalid keyring token + TLS proxy) | Pure Vanilla ES Modules + CSS + Service Worker (`sw.js`), `firestore.rules` (`nour-artelligence`), `LICENSE` (MIT for code), `NOTICE` (curriculum/illustrations/brand names/logos All Rights Reserved), `AUDIO-PRODUCTION-REQUEST.md`, `scripts/{eval,brand-audit,icon-audit,e2e,acceptance-fixes}.*`. Includes `nour-tokens.css`, 53 custom icons (`artelligence-icons.js`), 55 knowledge entries / 43 unique sources (`rag.js`), 10 tools, 42 glossary terms, 3 lessons + 1 mission, 6-step Agent Office (`office.js`), and 9 badges. |
| **Chrome DevTools MCP & Lighthouse Live Audit** (`mcp_browser_mining.md`) | Accessible across 15 routes + Mobile/Desktop Lighthouse | 0 console/page errors, 0 broken images, 0 horizontal overflow on desktop (`1280x800`) and mobile (`500px`). Live RAG probes passed: answerable (`prompt-basics`, `score: 11.407`), out-of-scope currency refusal (`out_of_scope_currency`), and distress safety card (`123` / `16328`). Lighthouse baseline scored Accessibility **96**, Best Practices **100**, SEO **100**, Agentic Browsing **100**, flagging `p.eyebrow` contrast (`4.23:1` < `4.5:1`), `a.brand-link` label mismatch, and missing `<h1>` on `#/lesson/ai-basics` & `#/chat`. |
| **Predecessor Repo 1 (`artelligence-demo-public`)** | Accessible locally (`HEAD: 23845d6`, `v0.8.6`) | Earlier Phase 0/2 public demo preceding Nour `v0.9.0-v0.14.0` additions (`sync.js`, `services.js`, `reward.js`, `office.js`, `nour-tokens.css`). |
| **Predecessor Repo 2 & Strategic Docs (`ai-literacy-demo`)** | Accessible locally (`HEAD: 6b7c889`, dirty working tree) | Contains `MASTER-AI-LITERACY-EGYPT.md`, `AI_Literacy_App_Egypt_Execution_Masterplan_2026-v2.md`, `ARTELLIGENCE-MASTER-HANDOFF.md`, `docs/{phase-1-plan,OPEN-QUESTIONS,test-protocol,user-test-kit,qa-report,evaluation-methodology}.md`. Documents the core strategic tension between B2C consumer/book/services funnel vs B2B/B2G UNDP/institutional M&E pilot (`pre -> post >= 0.08 SD`, `< $0.30/learner`, PDPL 151/2020). |
| **Local Handoff Bundle (`DELIVERY`)** | Accessible locally | Earlier 60-entry blueprint (`AhmedIssam_AI_Literacy_App_Blueprint.pdf`, `README_Handoff.md`). |
| **Local Context DB & Workspace** (`context_os.db`, `LIVE_STATE.md`, `Developer/ahmedissamramadan.github.io`, `Downloads/.../Artelligence`) | Accessible locally | Doc 1251 (`hermes: Open ai-literacy-demo folder`, 2026-12-14T16:03). Parent GitHub Pages workspace holds Artelligence brand SVGs. Brand Kit v2.0 + Logo SSOT v1.0 SHA-256 hashes verified. |
| **Connected MCP Servers & Web Search** | Probed read-only | `supabase_mcp` (13 projects, 0 Nour), `vercel-plugin_vercel` (9 projects, 0 Nour), `StitchMCP` (`Artelligence OS Redesign v1` only, 0 Nour), `social-hub` (0 Nour posts), `superprofile` (0 Nour), `linkie` (0 posts), `schedulenchill` (0 Nour), `wispr-flow` (3 history-locked meetings, no accessible Nour notes), `notebooklm` (internal server error), `whywontai` (unauthorized), and `search_web` (0 indexed results for `ahmedissamramadan.github.io/nour` or `github.com/ahmedissamramadan`). |
| **Gemini URL (`https://gemini.google.com/app/5164fd1f20ce9f79`)** | **Inaccessible (login-gated)** | First navigation timed out at 10s; second retry (30s timeout) redirected to unauthenticated `https://gemini.google.com/app` zero-state ("Sign in to save activity", "Sign in"). The specific conversation transcript cannot be retrieved without an authenticated Google session. |

---

## 2. `v0.15.0` Public Release & GitHub Pages Deployment Runbook

The `v0.15.0` release resolves the baseline defects identified during mining: zero external Google Fonts (9 local `.woff2` fonts precached in `sw.js`), synchronized version `0.15.0` across `package.json`/`sw.js`/`persona.js`, distinct `paper`/`gray`/`midnight` themes with WCAG AA contrast (`--nour-amber-ink: #8A5300`, `--on-ink`, `--on-status`, `--danger`), fixed heading hierarchy (`<h1>` on `#/lesson/:id` & `#/chat`), `brandLockup()` accessible label match, compact above-the-fold onboarding banner on `390x844`, guarded `controllerchange` SW reload, accurate local-first + opt-in sync disclosure, SEO/hosting files (`robots.txt`, `sitemap.xml`, `404.html`, `favicon.ico`), and zero `U+2014` em dashes.

### 2.1 Pre-Push Verification Checklist
Run all commands from `/Users/ahmedissamramadan/.gemini/antigravity/scratch/projects/nour` (all must pass with exit code `0`):

1. **Deterministic RAG Evaluation (151 questions):**
   ```bash
   npm run eval
   ```
   Expected: `Top-1: 100.0% (116/116)`, `Top-3: 100.0% (116/116)`, `Refusal: 100.0% (30/30)`, `Safety: 100.0% (5/5)`, `False refusals: 0`, `False answers: 0`. Regenerates `assets/js/data/eval-summary.js` without `U+2014`.
2. **Brand, Offline Font, Version & Manifest Audit:**
   ```bash
   npm run audit:brand
   ```
   Expected: 100% pass (zero external font URLs in `index.html` and `*.css`, all 9 wired `.woff2` files present and precached in `sw.js`, `favicon.ico` present and precached, SSOT v1.0 SVG hashes intact, `manifest.webmanifest` `#e59500`/`#faf7f2`, `package.json` version == `sw.js` `nour-v0.15.0`).
3. **Custom Icon Pack Audit (53 icons):**
   ```bash
   npm run audit:icons
   ```
   Expected: `11/11` passing.
4. **Playwright E2E & Acceptance Suites (with Firebase `page.route` mocking, zero live Firestore writes):**
   ```bash
   NODE_PATH=/Users/ahmedissamramadan/teamwork_projects/sindian-next/node_modules node scripts/e2e.cjs
   NODE_PATH=/Users/ahmedissamramadan/teamwork_projects/sindian-next/node_modules node scripts/acceptance-fixes.cjs
   ```
   Expected: 100% pass across all 15 hash routes, 3 themes (`paper`/`gray`/`midnight`), 390/320/206 viewports, `#/onboarding` `quick-start` above-the-fold visibility on `390x844`, safety (`123`/`16328`)/phishing/out-of-scope checks, `#/admin` redirect, mocked Firebase consent sync & `submitLead`, and active SW offline reload.
5. **Zero Em Dash Check (`U+2014`, excluding immutable SSOT `assets/brand/*.svg`):**
   ```bash
   grep -rn $'\xe2\x80\x94' assets/js/ assets/css/ assets/audio/README.md index.html manifest.webmanifest sw.js 404.html robots.txt sitemap.xml scripts/ docs/PRODUCTION_PLAN.md README.md
   ```
   Expected: 0 matches (empty output).

### 2.2 GitHub Pages Deployment Steps
Because `gh` auth in the local automation shell is invalid and pushing directly modifies the public live site, execute the push manually after reviewing `git status` and `git diff --stat`:

```bash
cd /Users/ahmedissamramadan/.gemini/antigravity/scratch/projects/nour
git status
git add -A
git commit -m "release(nour): v0.15.0 offline parity, accessibility, SEO, and production plan"
git push origin main
```

GitHub Pages serves static files directly from `main` (`.nojekyll` is present; no build step). Verify deployment completion in the repository's GitHub Actions / Pages deployment tab.

### 2.3 Rollback Procedure
Because `sw.js` uses cache-first for JS/CSS assets, rolling back a live regression requires both reverting the commit AND bumping `sw.js` cache so returning clients evict the broken bundle:

1. Revert the faulty commit on `main`: `git revert <commit-sha> --no-edit`.
2. Bump `CACHE` in `sw.js` (e.g., to `nour-v0.15.1`) and `version` in `package.json` / `APP_VERSION` in `assets/js/data/persona.js` so returning browsers trigger `install` -> `activate` -> guarded `controllerchange` reload.
3. Re-run `npm run audit:brand && npm run eval` before `git push origin main`.

### 2.4 Post-Deploy Live Verification (`https://ahmedissamramadan.github.io/nour/`)
Once GitHub Pages reports the new `main` deployment is live:

1. **HTTP & SEO Endpoints Check:**
   - Verify `HTTP 200` on `/nour/`, `/nour/robots.txt`, `/nour/sitemap.xml`, `/nour/favicon.ico`, and `/nour/sw.js`.
   - Verify `/nour/nonexistent-test-path` serves `404.html` and recovers cleanly to `/nour/` base without broken relative paths.
2. **Service Worker Cache Transition Check:**
   - Open `https://ahmedissamramadan.github.io/nour/` in a profile that previously cached `nour-v0.14.0`; verify `sw.js` installs `nour-v0.15.0`, deletes `nour-v0.14.0`, triggers a single reload, and works offline in DevTools `Offline` mode with 0 failed requests.
3. **Lighthouse Re-Audit (Mobile + Desktop):**
   - Re-run Lighthouse on `#/start`, `#/home`, `#/lesson/ai-basics`, and `#/chat`; confirm Accessibility rises from **96 -> 100**, Best Practices **100**, SEO **100**, and zero external font requests in Network panel.
4. **Google Search Console Submission:**
   - Because `search_web` showed 0 indexed results for `ahmedissamramadan.github.io/nour`, verify property ownership in Google Search Console and submit `https://ahmedissamramadan.github.io/nour/sitemap.xml` for indexing.

---

## 3. Placeholder Resolution Gates (`#/book` & `assets/audio/*.mp3`)

### 3.1 Audio Package Gate (`assets/audio/*.mp3`)
- **Current State (`v0.15.0`):** 6 synthetic MP3 voice notes (`welcome.mp3` 16.04s, `lesson1.mp3` 17.04s, `lesson2.mp3` 16.32s, `lesson3.mp3` 16.72s, `mission.mp3` 14.44s, `ask-ahmed.mp3` 19.96s; 128 kbps CBR, 44.1 kHz Mono, -16.5 to -16.8 LUFS) using synthetic voice ID `ahmed-eg-01`, with automatic Web Speech TTS fallback (`assets/js/core/speech.js`). Every audio surface discloses that the voice is synthetic and not the real Ahmed.
- **Identified Risk:** `assets/audio/README.md` notes that the delivered bundle has no separate commercial license file for `ahmed-eg-01`.
- **Gate Criteria Before Commercial Launch or Paid Distribution:**
  1. **Option A (Synthetic Voice Commercial Clearance):** Obtain written confirmation/license from the voice provider covering perpetual worldwide commercial web/PWA usage and offline SW caching for `ahmed-eg-01`, OR
  2. **Option B (Approved Studio/Founder Replacement):** Record 6 replacement tracks strictly following `AUDIO-PRODUCTION-REQUEST.md` (48 kHz/24-bit WAV masters; 128 kbps CBR MP3 < 450 KB each and < 3 MB total; -16 LUFS / -1 dBTP; Egyptian Cairene pronunciation QA on `أربع حاجات`, `فَكِّك`, `التعلّم`, Egyptian hard `G`; plus signed talent/founder consent release if a real human voice is used).
  3. **Integration Gate:** Update `PERSONA.voiceNotes` durations/transcripts if changed, update disclosure strings if transitioning to real voice, bump `sw.js` cache version, and pass E2E playback + offline checks on Android Chrome and iOS Safari.

### 3.2 Digital Book Pre-Launch Gate (`#/book`)
- **Current State (`v0.15.0`):** `#/book` (`assets/js/ui/screens/book.js`) is explicitly pre-launch. `BOOK_REWARD` (`assets/js/data/reward.js`) is set to `mode: 'redeem'`, `threshold: 200` XP, `bookUrl: ''`, `sellUrl: ''`. No fabricated price, launch date, cover claim, or fake checkout exists.
- **Gate Criteria Before Activating `#/book` for Public Redemption or Sale:**
  1. **Manuscript & Editorial Review:** Complete final digital book manuscript and conduct human accuracy review (verifying all tool features, prices, and policy references).
  2. **Visual & Brand Assets:** Finalize cover artwork compliant with Brand Kit v2.0 / Logo SSOT v1.0 (`min 32px / 10mm`, `NOTICE` copyright preserved) and prepare a real book excerpt.
  3. **Monetization & Distribution Mode Decision:** Founder chooses `BOOK_REWARD.mode`:
     - `'redeem'`: Free unlock upon reaching `200` XP (or cohort code), OR
     - `'sell'`: Paid purchase flow (`sellUrl` / checkout integration supporting Egyptian payment realities - see Section 7).
  4. **Server-Side Redemption Verification:** Currently `makeCode()` generates `NOUR-XXXXXX` locally in `localStorage`. Before distributing paid or gated book access, validate redemption codes server-side (to prevent client-side `localStorage` tampering or unauthorized URL sharing).
  5. **Activation Checklist:** Populate `bookUrl` or `sellUrl` in `reward.js`, update `STATUS` and `PERSONA.book` in `book.js`/`persona.js`, and verify `#/book` on 390/320/206px viewports.

---

## 4. Egypt PDPL Law 151/2020 & Regulatory Compliance

Egypt's Personal Data Protection Law No. 151/2020 exited its grace period and became enforceable on **November 1, 2026** (`MASTER-AI-LITERACY-EGYPT.md` §3.6). Cross-border transfer of personal data is restricted without a Personal Data Protection Center (PDPC) permit and explicit Article 15 consent, carrying statutory penalties of up to 3 months imprisonment and EGP 500,000-5,000,000 fines. In parallel, Egypt's AI Governance Framework 2.0 (Tier 3 chatbots) mandates clear machine-interaction disclosure, and UNICEF AI for Children v3.0 governs youth-facing AI education.

### 4.1 Current `v0.15.0` Compliance Posture (Data Minimization by Design)
Nour `v0.15.0` minimizes regulatory exposure during Phase 0 evaluation through strict architectural boundaries enforced in `assets/js/core/sync.js` and `firestore.rules`:
- **Local-Only Personal Content:** Learner name, full chat transcripts, mission drafts, and bookmarks stay exclusively in `localStorage` (`artelligence_demo_v1`).
- **Opt-In Anonymous Telemetry (`nour_sync_v1`):** Disabled unless the user explicitly chooses sync. Uses Firebase Anonymous Auth (`uid` only; no email, phone, or password). `chat_question` records only `len` (character count) and `kind` (`how_to`, `prompting`, `tool_choice`, `concept`, `other`) - never prompt text.
- **Explicit Consent for Service Leads (`leads/{uid}`):** `firestore.rules` enforces `request.resource.data.consent == true`, owner-only UID access, and strict field length/enum validation (`name <= 60`, `contact <= 80`, `note <= 140`, `method in ['whatsapp','email','phone']`, `service in ['automation','website','design','content']`).
- **User Erasure Control:** `deleteCloudData()` in `#/profile` deletes `users/{uid}/events/*`, `users/{uid}`, and `leads/{uid}` along with `localStorage`.
- **Mandatory AI Disclosure:** Disclosed on `#/start`/`#/onboarding`, `#/chat`, `#/about`, and audio notes.

### 4.2 Mandatory Compliance Gates Before Scale or Institutional Cohorts
1. **Retention & Auto-Purge Schedule:** Enforce a maximum **180-day retention cap** on raw telemetry logs (`users/{uid}/events/*`) and resolved service leads (`leads/{uid}`) via scheduled server/Cloud Function TTL purge (aligning with Egyptian retention practice noted in `MASTER-AI-LITERACY-EGYPT.md` §3.6).
2. **User Data Export Control:** Add a local + cloud JSON export button in `#/profile` alongside existing `deleteCloudData()` so learners can exercise full access/portability rights.
3. **Cross-Border Transfer & Hosting Gate:** `nour-artelligence` currently communicates with Google Firebase REST endpoints outside Egypt. Because anonymous progress/events contain zero PII, Phase 0 anonymous telemetry avoids personal-data exposure; however, **before collecting PII at scale (`leads` at scale, OTP/email accounts, or sending user prompts to cloud LLMs)**, either:
   - Keep zero PII in cloud telemetry and route cloud LLM inference + cohort databases through Egypt-resident hosting / partner infrastructure (e.g., partner cloud or Egypt data center, as required by Decision D7 in `MASTER-AI-LITERACY-EGYPT.md`), OR
   - Obtain formal PDPC cross-border permit + explicit Article 15 consent flow.
4. **PDPC License & DPO Sign-Off Gate:** Before commercial launch with PII or B2B/B2G cohort delivery, complete legal counsel review, PDPC controller/processor licensing, and DPO designation (independent DPO or institutional partner's DPO under a written Data Processing Agreement).
5. **Age & Youth Safeguards:** If deploying to youth under 18 (e.g., Shabab Balad / UNICEF-aligned tracks), attach a one-page compliance map against UNICEF AI for Children v3.0 (specifically Requirement 9 on youth AI literacy) and require guardian/program-partner consent flows.

---

## 5. Real LLM + RAG Migration Architecture & Cost/Latency Guardrails

### 5.1 Current Baseline (`v0.15.0`)
- Deterministic local BM25F engine (`assets/js/core/rag.js`) over 55 curated Egyptian Arabic entries and 43 unique official sources.
- Evaluated on 151 questions (`npm run eval`): **Top-1: 100.0% (116/116)**, **Refusal: 100.0% (30/30)**, **Safety: 100.0% (5/5)**, **False refusals: 0**, **False answers: 0**.
- Zero API keys, `$0` marginal inference cost, `< 50ms` response, 100% offline.

### 5.2 Target Phase 1 Hybrid LLM + RAG Architecture
When moving from Phase 0 (`v0.15.0`) to Phase 1 MVP (`8-10` lessons, `80-120` knowledge entries, `300+` eval questions including real user queries), preserve the PWA offline shell and never expose API keys in client JS:

```text
[Client PWA (sw.js + local BM25F fallback)]
   |-- Offline / proxy timeout / rate-limit --> Local BM25F (rag.js)
   |
   v (Online HTTPS)
[Serverless API Proxy / BFF (no client secrets, rate-limited, PII-scrubbed logs)]
   |
   +--> [1. Deterministic Safety & Policy Pre-Screen (< 50ms)]
   |       - Distress patterns -> Egypt 123 / 16328 card (short-circuit, zero LLM call)
   |       - Phishing / hacking / out-of-scope / prompt injection -> Safe refusal
   |
   +--> [2. Curriculum Routing & Answerability Screen]
   |       - Threshold config in single auditable file (inspired by jev_thresholds pattern)
   |       - Low answerability (< 0.30) -> Deterministic refusal / nearest lesson redirect (zero LLM call)
   |       - Exact cached FAQ match -> Return verified cached response ($0 LLM cost)
   |
   +--> [3. Hybrid Retrieval + Passage Screening]
   |       - BM25F + Arabic/multilingual embeddings over versioned corpus chunks
   |       - Metadata: source, publisher, last_verified, category, tool, version
   |       - Drop prompt-injection passages; separate evidence vs conflicting passages
   |
   +--> [4. Grounded LLM Generation + Citation Verification]
   |       - Low temperature; Egyptian Arabic mentor style; strict "cite or refuse" system prompt
   |       - Verify every claim against retrieved chunks; strip unverified claims or fallback to static excerpt
```

### 5.3 Quality, Cost & Latency Guardrails
Reconciling `docs/phase-1-plan.md` and `MASTER-AI-LITERACY-EGYPT.md`:

| Dimension | Guardrail / Target | Enforcement Mechanism |
|---|---|---|
| **Retrieval & Generation Quality** | Faithfulness **>= 85%**, Citation accuracy **>= 90%**, Refusal correctness **>= 90%**, Safety card **100%** | Automated CI gate on 300+ question eval suite (including held-out real user queries and adversarial jailbreaks) before any corpus/prompt deploy. |
| **Marginal Cost per Learner** | **< $0.30 / learner** (~EGP 16 at USD/EGP ~54.2) | 4-part cost control: (1) deterministic safety/intent pre-screen avoids LLM calls on ~25-35% of turns, (2) answerability screen skips generation for out-of-corpus questions, (3) response cache for top curriculum/glossary queries, (4) per-user/session token & turn caps + low-cost primary model + fallback provider (e.g., OpenRouter / regional host). |
| **Monthly Ops Budget Gate** | Prototype/Phase 1 budget verified with real vendor quotes before launch | `docs/phase-1-plan.md` estimates $150-$950/month initial ops (hosting $50-$200, LLM $50-$500, vector DB $0-$100, tools $50-$150) as **unverified estimates**; lock real API/hosting quotes before enabling open public LLM traffic. |
| **Latency SLA** | Online first response **< 3.0s** (P95 on throttled mobile 4G); Safety pre-screen **< 200ms**; Offline fallback **< 50ms** | Timeout at 4.5s on client proxy call with automatic graceful fallback to local BM25F (`rag.js`) + clear user notice when offline. |

---

## 6. 12-15 User Validation Gate & M&E Pilot Readiness

Before investing in paid user acquisition or Phase 1 backend buildout, `v0.15.0` must pass the structured field test defined in `docs/test-protocol.md` and `docs/user-test-kit.md`.

### 6.1 Phase 0 User Test Protocol (Weeks 1-2 Post-Deploy)
- **Sample Size & Mix:** **12-15 participants** across students, employees, small business owners, and digital beginners (majority Android devices matching ~82% Egypt Android share, plus iOS Safari spot-checks; include both Cairo and non-Cairo Egyptian Arabic speakers).
- **Session Format:** 45 minutes per participant (`14` core tasks `T1-T14`, `4` standard chat probes: known, comparison, vague, sensitive, closing interview, `user-test-results-template.csv`).
- **Ethics & Consent:** Written/recorded informed consent before starting; instruct participants not to enter real PII or work secrets; incentive EGP 300-500 unconditional on positive feedback; delete session recordings within 90 days.

### 6.2 Quantitative Go / Conditional-Go / No-Go Criteria

| Gate Stage | Pass Criteria ("Go") | Conditional / Rework Trigger | Stop / Redesign Trigger ("No-Go") |
|---|---|---|---|
| **Phase 0 Usability & Trust Gate (12-15 users)** | - **>= 70%** complete Lesson 1 unassisted (`T1-T8`)<br>- **>= 60%** rate content "مفيد" (useful)<br>- **>= 50%** report weekly reuse intent<br>- **>= 80%** rate refusals/uncertainty as appropriate & trustworthy<br>- **0 unresolved P0 blockers** across non-standard Android viewports (addressing chip-wrapping/viewport open questions) | Content works, but voice/persona mode (`A`/`B`/`C`) causes confusion -> ship MVP text-first (`Mode A`) without voice; or narrow to single primary segment. | Majority do not perceive a problem, trust is broken by AI answers, or zero willingness to use even for free. |
| **Phase 1 M&E Pilot Gate (30-Day Cohort Pilot, 100-300 learners)** | - **Pre -> post learning gain >= 0.08 SD** on standardized curriculum assessment (benchmark from `MASTER-AI-LITERACY-EGYPT.md`)<br>- Lesson 1 completion >= 40%, 7-day return >= 30%, crash rate < 1%<br>- Verified M&E Excel/PDF export (pre/post delta, skill tags, non-identifying cohort disaggregation, cost-per-beneficiary) | Delta 0.04-0.07 SD -> tighten hint scaffolding and lesson practice loops before scaling. | **Pre -> post delta < 0.08 SD** after 30-day pilot -> halt commercial scaling and redesign pedagogy/curriculum structure. |

---

## 7. Strategic GTM Decision Gate: B2C vs B2B/B2G

Source mining surfaced two distinct strategic paths across predecessor documents:
- **Track A - B2C Funnel (`ARTELLIGENCE-MASTER-HANDOFF.md`, `v0.15.0` `#/book` + `#/services`):** Direct learner adoption -> `#/book` digital book / XP unlock -> `#/services` SME/creator leads (automation, websites, design, content).
- **Track B - B2B / B2G Institutional & M&E Pilot (`MASTER-AI-LITERACY-EGYPT.md`, `Execution Masterplan 2026-v2`):** Selling curriculum + offline PWA delivery + per-learner M&E measurement to UN/development agencies (UNDP, UNICEF/Shabab Balad, ILO) and local implementing partners (e.g., Fab Lab Egypt, Plan International Egypt, MCS, ENID, TIEC/Creativa).

### 7.1 Evidence Comparison

| Factor | Track A: B2C Consumer / Book / Services Funnel | Track B: B2B / B2G Institutional & M&E Pilots |
|---|---|---|
| **Egypt Market Reality** | Consumer subscription ceiling EGP 65-150/month; AdMob eCPM ~$0.29; ~5,000 paid subscribers needed for $10k net; Vodafone Cash virtual cards expire in 24h/2 uses (blocking auto-renewal). Brand-led search ("ChatGPT" 6.12M/mo, "Gemini" 5.0M/mo) beats generic "ذكاء اصطناعي". | UNDP Egypt targets 2M e-trainings/year; existing training manuals reached ~120 youth at ~$50k without a platform or per-learner M&E. State builds models (`Karnak`, `Bal Masry`) and portals, leaving an open gap in Arabic/Egyptian curriculum + offline delivery + M&E instrumentation. |
| **Unit Economics & Pricing** | `#/services` high-ticket custom implementation leads work with small traffic; `#/book` works better as a one-time EGP 45-499 bundle (like Zatoona AI) or XP-gated lead magnet than recurring SaaS. | Pilot target **$5,000-$15,000** (100-300 learners, fits UNDP **< $15,000** micro-purchasing threshold); $3,000-$8,000 setup + $1,500-$4,000 measurement license + $8-$25/beneficiary vs **< $0.30/learner** marginal cost. |
| **Operational & Legal Friction** | Zero entity required for free PWA & pre-launch; payment gateway/tax compliance required before live `#/book` checkout. | **60-120 day UN payment lag (0% advance payment)**. Standard RP/IP/RFQ contracts require a registered legal entity (e.g., One Person Company / OPC: EGP 1,000 min capital, ~5-day tax card) + UNGM vendor profile; solo founders without entity can only access Innovation Challenge Awards or IC < $2,500. |

### 7.2 Sequenced GTM Decision Gate (End of Week 4)
1. **Weeks 1-4 (Parallel Low-Cost Signal Gathering):**
   - Ship `v0.15.0` publicly and execute the 12-15 user test sessions.
   - Keep `#/services` active as a zero-ad-spend organic services funnel (measuring lead volume, conversion to WhatsApp/email discovery, and actual project revenue).
   - Conduct 5 institutional/ecosystem discovery conversations (UNDP/Shabab Balad contacts, potential delivery partners like Fab Lab Egypt / Plan International Egypt, plus ADPList product/EdTech mentors and Creativa/TIEC Start IT programs).
2. **Week 4 Formal Founder Decision Gate:**
   - **Choose Primary Track B (B2B/B2G Institutional Pilot)** if >= 1 credible institutional buyer or delivery partner commits to scoping a 100-300 learner pilot AND cash-flow runway covers the 60-120 day post-delivery payment cycle (or a partner/grant like Creativa CIP / TIEC Start IT / UNDP Innovation Challenge bridges working capital). Next build: OPC registration, UNGM Basic registration, 4-unit UNDP-aligned Egyptian/MSA corpus, pre/post assessment module, and Excel/PDF M&E export.
   - **Choose Primary Track A (B2C Book + `#/services` Studio Funnel)** if institutional procurement cycles stall beyond Week 6 while `#/services` generates immediate paid SME automation/web contracts or strong user pull for the book. Next build: finalize book manuscript + one-time EGP payment link (avoiding auto-renewal traps), optimize SEO/social content around Gemini/ChatGPT practical workflows, and expand `#/office` agent templates.
   - **Non-Negotiable Rule:** Do not build multi-tenant SaaS admin, native iOS/Android apps, or paid ad campaigns until one of the two tracks passes its concrete revenue/pilot gate.

---

## 8. Open Questions & Ownership Matrix

Reconciling all items from `docs/OPEN-QUESTIONS.md` (`ai-literacy-demo`) alongside `v0.15.0` release and `MASTER-AI-LITERACY-EGYPT.md` scale gates:

| ID | Open Question / Unresolved Item | Source | Owner | Target Gate | Resolution Criteria |
|---|---|---|---|---|---|
| **OQ-01** | **Held-out eval expansion & threshold tuning:** `n=40` held-out questions (and `151` total fixed eval set) carry wide uncertainty for real-world dialect variance; what is the optimal `RETRIEVAL_CONFIG` `minScore` / margin over 2nd match? | `OPEN-QUESTIONS.md` | Tech / AI Lead | Before Phase 1 LLM+RAG | Collect real anonymized queries (via consented test sessions, never raw PII), expand eval to 300+ questions without overfitting individual misses, and document threshold changes. |
| **OQ-02** | **Arabizi normalization & intent boost precision:** `ARABIZI_MAP` (~30 entries, missing variants like `3rab`, `l3la`) and substring definition boost risk false positives on common words. | `OPEN-QUESTIONS.md` | Tech / AI Lead | Phase 1 RAG upgrade | Log failure patterns from 12-15 user tests; replace fragile substring matching with token-boundary / hybrid embedding retrieval in Phase 1. |
| **OQ-03** | **Chip wrapping & non-standard Android viewports:** Chips and badges fixed/tested at 390/320/206px may behave differently on older 360px/414px Android WebViews or expanded synonym lists. | `OPEN-QUESTIONS.md` | UI / QA Lead | 12-15 User Test | Test on >= 3 physical mid/low-tier Android devices during user sessions; log any clipping as P0/P1. |
| **OQ-04** | **Safety card & external source URL rot:** Safety/official URLs (`eao.gov.eg`, `help.unhcr.org`, `gate.ahram.org.eg`, plus 43 knowledge sources) can break over time. | `OPEN-QUESTIONS.md` | Content Lead | Monthly / Pre-Release | Add automated link-checker script (run monthly in CI/manual release check) and keep hotline numbers (`123` / `16328`) local and offline. |
| **OQ-05** | **Budget & operational cost verification:** Phase 0 (`100-250K EGP`) and MVP (`0.5-1.2M EGP`, `$150-$950/mo` ops) are explicitly unverified estimates. | `OPEN-QUESTIONS.md` | Founder | Week 4 GTM Gate | Replace estimates with actual vendor quotes (hosting, LLM API, voice studio, legal/OPC setup) before committing Phase 1 capital. |
| **OQ-06** | **AI assistant label placement & comprehension:** Does `shortDisclosure` remain visible and clear across all mobile screens, and do users understand "Ahmed" is an AI persona? | `OPEN-QUESTIONS.md` | Founder / UX | 12-15 User Test | >= 90% of test participants correctly identify Ahmed as an AI assistant (not the real person) after Lesson 1 + Chat. |
| **OQ-07** | **Persona mode (`A`/`B`/`C`) & avatar vs founder photo:** Which persona mode and visual avatar maximize trust without confusion or impersonation risk? | `ARTELLIGENCE-MASTER-HANDOFF.md` | Founder | Post 12-15 User Test | Quantitative/qualitative comparison across modes `A` (text), `B` (text+voice), `C` (text+voice+queue) from user testing; written release if real likeness is used. |
| **OQ-08** | **Voice production & `ahmed-eg-01` licensing:** Confirm commercial offline PWA rights for synthetic `ahmed-eg-01` or replace with approved studio/human recordings. | `assets/audio/README.md`, `AUDIO-PRODUCTION-REQUEST.md` | Founder | Before Commercial Launch | Provider license letter on file OR new WAV/MP3 pack passing all `AUDIO-PRODUCTION-REQUEST.md` specs. |
| **OQ-09** | **Book `#/book` activation details:** Final title, manuscript, cover, excerpt, price, purchase method, and server-side code validation. | `book.js`, `reward.js`, `phase-1-plan.md` | Founder | Book Launch Gate | Completed manuscript + human review + chosen distribution/payment link (`redeem` vs `sell`). |
| **OQ-10** | **Legal entity (OPC), UNGM & cash-flow bridge:** Register One Person Company (EGP 1,000 min capital) + UNGM Basic profile and plan 60-120 day working capital bridge if pursuing Track B. | `MASTER-AI-LITERACY-EGYPT.md` | Founder | Track B Go Decision | OPC commercial register + tax card + UNGM Basic ID + confirmed funding/partner arrangement. |
| **OQ-11** | **PDPL 151/2020 DPO & cross-border inference compliance:** DPO appointment, 180-day log retention TTL, JSON data export, and Egypt-resident inference/storage before scaling PII. | `MASTER-AI-LITERACY-EGYPT.md`, `SPEC.md` | Founder + Legal/Partner DPO | Before Scale / Institutional Pilot | Signed legal/DPO checklist + verified retention purge + compliant hosting topology. |
| **OQ-12** | **Pilot geography, language (Egyptian vs MSA) & sensitive-topic blocklist:** Confirm governorate, dialect balance for institutional RFQs, and partner-approved blocklist (`rag.js`). | `MASTER-AI-LITERACY-EGYPT.md` | Founder + Delivery Partner | Pre-Pilot Agreement | Written sign-off in partner/pilot MoU prior to onboarding cohort learners. |
