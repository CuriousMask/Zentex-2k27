# ZENTEX 2K27 — Content Verification Report

> **Audit Mode:** READ-ONLY inspection. No source or reference files were modified.  
> **Important Limitation (Re-checked 25 Dec 2026):** `Document 14 ZENTEX.pdf` is still **MISSING** from the `ZENTEX-2K27/` workspace (0 `.pdf` files found). All PDF-specific verification below remains **PENDING** until the PDF is placed in `ZENTEX-2K27/` or attached directly. **No PDF details were invented.**

---

## 1. Approved Event & Fee Verification (All 8 Events)

| # | Event Name | Category | Approved Fee | Stitch Homepage | Stitch Detail Page | Registration Portal | Participation & Size | Duration | Venue | Eligibility | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **IDEA2WEB** | Technical // 01 | **₹50** | `₹50 / Team` | `₹50 / Team` | `₹50 / Team` | Team of 2 | 30 Min (15m + 15m) | `LAB 1` | CS & CA (All Years) | **VERIFIED** (PDF pending) |
| 2 | **PIXEL BLOOM** | Non-Tech // 01 | **₹30** | `₹30 / Participant` | `₹30 / Participant` | `₹30 / Participant` | Individual (Organiser-configured in Reg. Portal) | 45 Min | `Lab 2` | Life Science (3rd Year Only), CS & CA (All Years) | **NEEDS CONFIRMATION** (Individual not shown on detail page) |
| 3 | **CODECRAFT** | Technical // 02 | **₹50** | `₹50 / Team` | `₹50 / Team` | `₹50 / Team` | Team of 2 | 45 Min | `LAB 4` | CS & CA (All Years) | **VERIFIED** (PDF pending) |
| 4 | **DIGITAL ESCAPE ROOM** | Technical // 03 | **₹30** | `₹30 / Participant` | `₹30 / Participant` | `₹30 / Participant` | Individual | 25–30 Min | `III-BCA – Classrooms A & B, First Floor` | CS & CA (All Years) | **VERIFIED** (PDF pending) |
| 5 | **NEWSNOVA** | Technical // 04 | **₹50** | `₹50 / Team` | `₹50 / Team` | `₹50 / Team` | Exactly 2 Members | 5–6 Min | `Lecture Hall` | CS & CA (All Years) • B.Com (III Year) | **VERIFIED** (PDF pending) |
| 6 | **AD FUSION** | Non-Tech // 02 | **₹100** | `₹100 / Team` | `₹100 / Team` | `₹100 / Team` | 3–4 Members | Prep 10–15m • Stage 3–4m | `III-MICRO Classroom` | B.Com (III Year) • CS & CA (All Years) | **VERIFIED** (PDF pending) |
| 7 | **MEMORY BLITZ** | Non-Tech // 03 | **₹30** | `₹30 / Participant` | `₹30 / Participant` | `₹30 / Participant` | Individual (Reg. Portal) | 45 Min (10+20+15) | `Seminar Hall` | CS & CA (All Years) | **NEEDS CONFIRMATION** (Individual not shown on detail page) |
| 8 | **CAMPUS CLASH** | Non-Tech // 04 | **₹100** | `₹100 / Squad` | `₹100 / Squad` | `₹100 / Squad` | 4-Member Squad | 1 Hour | `III CS & III CS WITH AI` | CS & CA (All Years) | **VERIFIED** (PDF pending) |

### Battle Zone → Campus Clash Replacement Check
- **`Battle Zone` occurrences across all 10 Stitch HTML files:** **`0`** (**VERIFIED**).
- **`Campus Clash` appears in:**
  - `zentex_2k27_homepage/code.html` (13 occurrences — section copy, badge, heading, CTA button, register modal, `EVENT_DATA`)
  - `zentex_2k27_e_sports/code.html` (4 occurrences — `<title>`, badge, `<h1>`, image alt)
  - `zentex_2k27_registration_portal/code.html` (8 occurrences — Step 2, Step 3, Step 5 fee notice, `EVENTS_CATALOG`, JS check)
- **Non-visible legacy internal identifiers remaining:** folder name `zentex_2k27_e_sports/`, legacy `href="../event-esports/Esports.html"`, DOM IDs `review-esports-fee` & `modal-esports-note`, and config key `esportsSquadSize`. Not visible to users; should be renamed cleanly when building React code.

---

## 2. Detailed Event Rules, Evaluation & Coordinators (From Updated Stitch Exports)

| Event | Rules / Format Summary | Marks / Evaluation | Coordinators Listed |
|---|---|---|---|
| **IDEA2WEB** | 7 rules: paper prompt (15m, no internet), typed execution in Kleap (15m), prompt collected & unaltered. | `Creativity (5)`, `Working Features (5)`, `Colour Combination (5)`, `Number of Sections (5)`, `Responsiveness (5)` — **Total: 25 Marks** | `Mukesh (CSAI)`, `Rubesh (CS)`, `Pokesh (CS & AI)` |
| **CODECRAFT** | 9 rules: 2 participants, Python or Java, output-based, 3 elimination rounds, increasing difficulty, time limit, no internet/AI/external resources, judges' decision final. | Exact Output Match, 3 Elimination Rounds, Python / Java | `Arul Kumaran (CS)`, `Noorul Ameen (CSAI)`, `Jacob Raj (BCA)`, `Manikandan (BCA)` |
| **DIGITAL ESCAPE ROOM** | 6 rules: individual, mobile phones only, 5 sequential digital puzzle levels, 25–30 min, max 5 hints, fastest completion tie-breaker. | First Attempt `+4 Points`, After Hint / Retry `+2 Points`, Skipped `0 Points`, **Total: 100 Marks** *(note: check wording — see Section 5)* | `Mirudula (BCA)`, `Harini (BCA)`, `Karthikeyan (CS)` |
| **NEWSNOVA** | 6 rules: 2 members, PPT mandatory (min 10 slides), 5–6 min, Live TV News Broadcast – Year 2050, multimedia/graphs/audio/images, equal participation + 11-item mandatory PPT structure. | **Total: 25 Marks** (`5 Marks × 5 Criteria`) — *individual criteria names not listed* | `Aruna (BCA)`, `Jancy (BCA)`, `Asha (BCA)` |
| **PIXEL BLOOM** | 3 rules: original digital Rangoli in MS Paint, 45 min, submit PNG/JPEG. | **Total: 100 Marks** (`25 + 20 + 20 + 20 + 15`) — *individual criteria names not listed* | `Amritha (CS&AI)`, `Divya (CS)`, `Boomika (CS&AI)` |
| **AD FUSION** | 3 rules: 3–4 members, prep 10–15 min, stage 3–4 min. *(Note: Registration Portal also says "randomly assigned product".)* | **Total: 30 Marks** (`10 + 5 + 10 + 5`) — *individual criteria names not listed* | `Bathimuthu Beevi (CS)`, `Monisha (CS)`, `Jamuna (CS)` |
| **MEMORY BLITZ** | 3 connected elimination levels: Level 1 Brain Hack (10m) → Level 2 Mystery Clue (20m) → Level 3 Logo Rush (15m). | **Total: 65 Points** (`50 + 5 + 10`) — *individual round points not mapped by name* | `Hepsi (CSAI)`, `Keshni (CSAI)`, `Saraswathy (CS&AI)` |
| **CAMPUS CLASH** | 7 rules: level >30 & no account sharing; no emulators/scripts/hacks/teaming; no sharing Room ID/password; no toxic behaviour/emotes; no duplicate active-skill character; final match 4v4 Clash Squad; rematch only for major server issues. | Garena Free Fire, 4 Members, `III CS & III CS WITH AI` | `Sakthi (CS)`, `Naresh (CS)`, `Deepak (CS)` |

---

## 3. NewsNova Topics Verification

Checked inside `zentex_2k27_newsnova/code.html` lines 293–338 (`Topics (Choose ANY ONE)`):

| Track | Approved Topic | Present in Stitch? | Exact Match? |
|---|---|---|---|
| Computer Science & CA | `AI-Powered Virtual Classroom` | Yes | **VERIFIED** |
| Computer Science & CA | `Brain-Computer Interface` | Yes | **VERIFIED** |
| Computer Science & CA | `CRISPR Gene Editing` | Yes | **VERIFIED** |
| B.Com | `A World Without Poverty` | Yes | **VERIFIED** |
| B.Com | `A Debt-Free World` | Yes | **VERIFIED** |
| B.Com | `The End of Physical Money` | Yes | **VERIFIED** |

- **"Choose ANY ONE" instruction:** Present (`<h3>Topics (Choose ANY ONE)</h3>`) — **VERIFIED**.
- **Mandatory PPT Content (11 Items):** Title Slide, Breaking News Headline (Year 2050), Introduction, How It Works, Real-World Applications in 2050, Impact on Human Life & Society, Benefits & Advantages, Challenges & Ethical Concerns, Data Visuals, Future Outlook & Conclusion, Thank You / Q&A.
- **PDF Cross-Check:** **MISSING** — Cannot verify against `Document 14 ZENTEX.pdf` until the PDF is added to the workspace.

---

## 4. Contact Information Verification (All 10 Screens)

| Check | Expected | Result Across All 10 HTML Files | Status |
|---|---|---|---|
| Contact 1 | `Lokesh (CSAI) – 93631 11503` | Present verbatim in all 10 footers | **VERIFIED** |
| Contact 2 | `Ramya (BCA) – 90479 24092` | Present verbatim in all 10 footers | **VERIFIED** |
| Email placeholder removed | No `zentex2k27@...` / placeholder | 0 occurrences across all 10 files | **VERIFIED** |
| YouTube placeholder removed | No YouTube link/placeholder | 0 occurrences across all 10 files | **VERIFIED** |
| Instagram link | `https://www.instagram.com/newprincearts_official?fqnt=bGs1d2RqcnlyNnRj` | Present verbatim with `target="_blank" rel="noopener noreferrer"` in all 10 footers | **VERIFIED** |
| LinkedIn link | *(Not specified in prompt)* | `https://www.linkedin.com/school/newprincearts/` present in all 10 footers | **NEEDS CONFIRMATION** |

---

## 5. PDF vs. Stitch Differences & Unclear / Conflicting Information

### PDF vs. Stitch
- **`MISSING`**: `Document 14 ZENTEX.pdf` is not available inside `ZENTEX-2K27/`. A direct PDF-to-Stitch comparison **cannot be performed** without that file.

### Internal Conflicts & Unclear Items Found in Stitch Exports

| Classification | Issue | Where Found | Recommended Action |
|---|---|---|---|
| **MISMATCH** | `team.maxMembers` typo (undefined) instead of `ev.maxMembers` | `zentex_2k27_registration_portal/code.html` | Fix during React implementation |
| **MISMATCH** | Homepage Hero says *"international-caliber"* while Registration Portal strictly says *"New Prince Shri Bhavani Arts & Science College Only"* | Homepage vs. Registration Portal | Confirm internal vs. inter-collegiate scope |
| **MISMATCH** | `DIGITAL ESCAPE ROOM`: homepage dead modal says `"2 marks deducted per hint"`, while the detail page says `+4` / `+2` / `0` points and `Total Marks: 100 Marks` | Homepage `EVENT_DATA` vs. Escape Room detail page | Confirm exact official scoring formula |
| **MISMATCH** | `AD FUSION` uses cyan (`border-secondary/40`) on its detail page while the other 3 Non-Tech pages use violet (`border-tertiary/50` / `/60`) | `zentex_2k27_ad_fusion/code.html` | Confirm keep-cyan vs. match-violet |
| **MISMATCH** | `AD FUSION` Registration description mentions *"randomly assigned product"*, absent on homepage & detail page | Registration Portal vs. Detail Page | Confirm whether to add this rule |
| **MISMATCH** | `CAMPUS CLASH` homepage card & detail page omit the direct-payment line present in Registration Portal & Design System doc | Homepage / Detail vs. Registration Portal | Confirm whether to display payment instruction |
| **NEEDS CONFIRMATION** | Individual judging criteria names missing for `NEWSNOVA` (`5×5=25`), `PIXEL BLOOM` (`25+20+20+20+15=100`), `AD FUSION` (`10+5+10+5=30`), and `MEMORY BLITZ` (`50+5+10=65`) | Event Detail Pages | Provide criteria names from PDF if required |
| **NEEDS CONFIRMATION** | `PIXEL BLOOM` & `MEMORY BLITZ` do not explicitly display *"Individual"* on their detail pages (only on Registration Portal) | Event Detail Pages | Confirm participation size label |
| **NEEDS CONFIRMATION** | Event coordinator department tag formatting varies slightly (`(CSAI)` vs `(CS&AI)` vs `(CS & AI)`) and no phone numbers are listed for event-level coordinators | All 8 Event Detail Pages | Confirm standardization & whether numbers are needed |
| **NEEDS CONFIRMATION** | `CAMPUS CLASH` banner visual shows a glowing Xbox-style console controller for a mobile game (`Garena Free Fire`) | Homepage & `zentex_2k27_e_sports` | Confirm keeping image or replacing |
| **NEEDS CONFIRMATION** | `LinkedIn` link `https://www.linkedin.com/school/newprincearts/` in all footers | All 10 HTML files | Confirm whether to keep or remove |
| **NEEDS CONFIRMATION** | Registration Portal has no live backend (`POST /api/zentex-2k27/register`) | Registration Portal | Confirm backend/submission plan before implementation |

---

## 6. Final Audit Closure — Confirmed Decisions & Readiness

### Confirmed Approved Decisions (Locked 25 Dec 2026)

| Topic | Approved Decision | Status |
|---|---|---|
| **PIXEL BLOOM** format | Individual participation (`₹30 / Participant`) | **VERIFIED** |
| **MEMORY BLITZ** format | Individual participation (`₹30 / Participant`) | **VERIFIED** |
| **LinkedIn footer link** | Keep `https://www.linkedin.com/school/newprincearts/` | **VERIFIED** |
| **CAMPUS CLASH** fee & squad size | `₹100` per squad of **exactly 4 players** | **VERIFIED** |
| **CAMPUS CLASH** payment | Pay the symposium coordinator **offline** | **VERIFIED** |
| **CAMPUS CLASH** artwork | Replace Xbox-controller visual with suitable **Free Fire-themed artwork** | **VERIFIED** (action item for frontend build) |
| **Department eligibility** | Students from **all departments listed as eligible for each event** may register | **VERIFIED** |
| **Student verification flow** | Verify students against the **approved college student roster**, then validate their eligibility for the selected event | **VERIFIED** (backend requirement) |
| **Fee payment policy** | **All applicable fees are paid offline.** No online payment gateway. | **VERIFIED** |
| **Preserved event fees & names** | Idea2Web `₹50`, Pixel Bloom `₹30`, CodeCraft `₹50`, Digital Escape Room `₹30`, NewsNova `₹50`, Ad Fusion `₹100`, Memory Blitz `₹30`, Campus Clash `₹100` | **VERIFIED** |

### Unresolved Questions (Not Invented)
1. **PDF Verification (`Document 14 ZENTEX.pdf`):** File is not present inside `ZENTEX-2K27/`. Exact authoritative rules, descriptions, judging criteria names, venues, durations, eligibility, and coordinator lists could not be verified line-by-line against the PDF.
2. **Judging Criteria Names:** Individual criterion names for `NEWSNOVA` (`5×5=25`), `PIXEL BLOOM` (`25+20+20+20+15=100`), `AD FUSION` (`10+5+10+5=30`), and `MEMORY BLITZ` (`50+5+10=65`) remain unspecified in the Stitch HTML.
3. **Digital Escape Room Scoring Formula:** Reconcile `+4` / `+2` / `0` points (`Total Marks: 100 Marks`) on the detail page against the dead modal's `"2 marks deducted per hint"` note.
4. **Homepage Hero Scope Wording:** Confirm whether to replace `"international-caliber"` with wording matching the internal NPSBASC-only student verification policy.
5. **Ad Fusion Accent & Rule:** Confirm keeping cyan vs. violet accent on the `AD FUSION` detail page, and whether `"randomly assigned product"` belongs on all pages.
6. **Coordinator Dept Tag Format & Contact Numbers:** Confirm standardizing `(CSAI)` / `(CS&AI)` / `(CS & AI)` and whether event-level coordinators need phone numbers.
7. **Approved College Student Roster:** Confirm format/source and matching fields (e.g., Register Number + Name + Department + Year) for backend roster verification.

### Categorized Remaining Issues

- **Must Resolve Before Development**
  - Supply `Document 14 ZENTEX.pdf` inside `ZENTEX-2K27/` (or attach it in chat) to finalize authoritative PDF-vs-Stitch content verification.
  - Confirm roster source/schema if roster verification is to be implemented in the initial phase.
- **Can Fix During Frontend Development**
  - Replace legacy relative `href` paths with React Router routes across all screens.
  - Fix `team.maxMembers` → `ev.maxMembers` in the Registration Portal.
  - Remove dead `#event-modal` code from Homepage.
  - Rename internal `e_sports` / `esports` IDs to `campusClash` / `campus-clash`.
  - Swap Xbox-controller visual for Free Fire-themed artwork for Campus Clash.
  - Explicitly display `Individual` on `PIXEL BLOOM` and `MEMORY BLITZ` detail pages.
  - Explicitly display the offline coordinator payment notice on Campus Clash and Registration Portal.
  - Unify mobile drawer (6 links) and footer SVG violet dot in shared shell components.
  - Enforce department/year eligibility indicators cleanly on Step 3 based on student profile.
- **Backend Implementation Requirements**
  - Implement `POST /api/zentex-2k27/register` with persistent storage and offline payment status tracking (no online payment gateway).
  - Implement approved college student roster lookup/verification before accepting registrations.
  - Implement server-side per-event eligibility validation (department + academic year + team/squad size + duplicate register number checks).

### Final Readiness Assessment — Master Prompt 01

| Area | Status | Notes |
|---|---|---|
| Approved decisions (formats, fees, LinkedIn, offline payments, Campus Clash artwork, roster flow) | **VERIFIED** | Fully recorded and locked |
| All 10 Stitch screens & `screen.png` captures | **VERIFIED** | Present and inspected |
| Event names & approved fees (8/8) | **VERIFIED** | Consistent across all Stitch exports |
| `Battle Zone` → `Campus Clash` | **VERIFIED** | 0 occurrences of `Battle Zone` in HTML |
| NewsNova 6 topics + "Choose ANY ONE" | **VERIFIED** | Exact match in `zentex_2k27_newsnova/code.html` |
| Contact info (Lokesh, Ramya, Instagram, LinkedIn, no email/YouTube placeholders) | **VERIFIED** | Exact match across all 10 footers |
| `Document 14 ZENTEX.pdf` cross-check | **MISSING** | File not found in `ZENTEX-2K27/` |
| Design system `@components/*.html` sticker sheets | **MISSING** | Referenced in `zentex_2k27_design_system.md`, not exported |
| Remaining HTML/JS drifts & legacy links | **MISMATCH** | Safe to resolve cleanly during frontend development |
| Unspecified judging criteria names & roster schema | **NEEDS CONFIRMATION** | Confirm before/with PDF cross-check |

> **Ready for Master Prompt 01?** **YES, conditionally for frontend foundation (design system/layout/routing)** once you confirm, OR **awaiting `Document 14 ZENTEX.pdf`** if you require 100% PDF sign-off before starting Master Prompt 01. I have not started frontend or backend development.
