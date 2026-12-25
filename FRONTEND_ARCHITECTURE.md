# ZENTEX 2K27 — Frontend Implementation Architecture

> **Phase:** Inspection & Architecture Planning Only. No application source files, configuration files, or Stitch exports were modified.  
> **Project Root:** `c:\Users\acer\OneDrive - ELCOT\Desktop\ZENTEX-2K27`

---

## Reference Availability Check

| Reference | Location / Status | Notes |
|---|---|---|
| `ZENTEX_STITCH_REFERENCE_AUDIT.md` | **PRESENT** (project root) | Updated 25 Dec 2026 with approved decisions & all 10 updated Stitch exports |
| `ZENTEX_CONTENT_VERIFICATION.md` | **PRESENT** (project root) | Updated 25 Dec 2026 with verified event/fee/topic/contact tables & closure decisions |
| `STITCH_INSPECTION_REPORT.md` | **MISSING in project root** | An earlier pre-update report (`stitch_inspection_report.md`) exists in the conversation artifact directory only; this architecture follows the newer 24 Dec 2026 Stitch exports & root audit reports |
| `stitch-reference/Document 14    ZENTEX.pdf` | **PRESENT & READABLE** (18 pages, 81,250 bytes) | Note **4 spaces** between `14` and `ZENTEX.pdf` in actual filename. Authoritative reference for rules, eligibility, team sizes, duration, judging criteria, venues & coordinators. |
| `stitch-reference/zentex_2k27_design_system.md` | **PRESENT** | Complete token specification (references missing `@components/*.html` sticker sheets) |

---

## 1. Existing Technology Stack

From [package.json](file:///c:/Users/acer/OneDrive%20-%20ELCOT/Desktop/ZENTEX-2K27/package.json) and [vite.config.js](file:///c:/Users/acer/OneDrive%20-%20ELCOT/Desktop/ZENTEX-2K27/vite.config.js):

| Layer | Package / Tool | Installed Version | Purpose |
|---|---|---|---|
| UI Framework | `react`, `react-dom` | `^19.3.1` | Core React 19 SPA |
| Bundler / Dev Server | `vite` | `^8.4.5` | Dev server & production build |
| React Plugin | `@vitejs/plugin-react` | `^6.3.1` | Fast Refresh & JSX transform |
| Linter | `oxlint` | `^1.98.0` | Lint (`npm run lint`) |
| Type Definitions | `@types/react`, `@types/react-dom` | `^19.3.4` / `^19.3.0` | Editor intellisense (project uses JavaScript `.jsx`) |

**NPM Scripts:** `dev` (`vite`), `build` (`vite build`), `lint` (`oxlint`), `preview` (`vite preview`).

**Not Yet Installed (Required for Implementation):**
- `react-router-dom` — client-side routing between Homepage, 8 Event Detail pages, Registration Portal, Registration Success, and future Admin Dashboard
- `tailwindcss` + `@tailwindcss/vite` (and `@tailwindcss/forms` or custom form styling) — replacing the Stitch CDN Tailwind script so styles bundle offline with zero runtime CDN overhead

> **Existing Functionality vs. Planned:** Currently the app is a clean default **Vite + React counter template** (`src/App.jsx` renders `"Get started"` + increment button). Zero ZENTEX pages, routes, styles, fonts, or symposium assets exist in `src/` yet.

---

## 2. Current Project Structure

```text
ZENTEX-2K27/
├── index.html                        # Default Vite HTML (<title>zentex-2k27</title>, no Google Fonts)
├── package.json                      # React 19 + Vite 8 + oxlint only
├── package-lock.json
├── vite.config.js                    # @vitejs/plugin-react only
├── .oxlintrc.json
├── .gitignore
├── README.md
├── ZENTEX_STITCH_REFERENCE_AUDIT.md  # Audit report (25 Dec 2026)
├── ZENTEX_CONTENT_VERIFICATION.md    # Content verification report (25 Dec 2026)
├── public/
│   ├── favicon.svg                   # Default Vite favicon
│   └── icons.svg                     # Default Vite sprite icons
├── src/
│   ├── main.jsx                      # Renders <StrictMode><App /></StrictMode>
│   ├── App.jsx                       # Default Vite counter starter
│   ├── App.css                       # Default Vite starter CSS
│   ├── index.css                     # Default Vite light/dark starter CSS (#root max-width 1126px!)
│   └── assets/
│       ├── hero.png                  # Default Vite starter asset
│       ├── react.svg
│       └── vite.svg
└── stitch-reference/                 # Read-only reference exports (24 Dec 2026)
    ├── zentex_2k27_design_system.md
    ├── image_381126.png/screen.png
    ├── zentex_2k27_homepage/         # code.html + screen.png + images/image_1..6.png
    ├── zentex_2k27_registration_portal/
    ├── zentex_2k27_idea2web/
    ├── zentex_2k27_codecraft/
    ├── zentex_2k27_digital_escape_room/
    ├── zentex_2k27_newsnova/
    ├── zentex_2k27_pixel_bloom/
    ├── zentex_2k27_ad_fusion/
    ├── zentex_2k27_memory_blitz/
    └── zentex_2k27_e_sports/         # Contains CAMPUS CLASH content
```

*(Existing `src/index.css` sets `#root { width: 1126px; text-align: center; }` and light/dark system theme variables — this must be replaced when applying the ZENTEX dark-foundation design tokens.)*

---

## 3. Stitch-to-Frontend Page Mapping

| Stitch Export Folder | Screen Title | Planned React Route | React Page Component | Category / Fee (Approved) |
|---|---|---|---|---|
| `zentex_2k27_homepage` | ZENTEX 2K27 — Where Tech Meets Talent | `/` | `HomePage.jsx` | Hero, About, Tech, Non-Tech + Campus Clash, Chief Guest, Prizes, Fun Events, Contact/Footer |
| `zentex_2k27_idea2web` | IDEA2WEB | `/events/idea2web` | `EventDetailPage.jsx` (data-driven) | Technical // 01 · `₹50 / Team` |
| `zentex_2k27_codecraft` | CODECRAFT | `/events/codecraft` | `EventDetailPage.jsx` (data-driven) | Technical // 02 · `₹50 / Team` |
| `zentex_2k27_digital_escape_room` | DIGITAL ESCAPE ROOM | `/events/digital-escape-room` | `EventDetailPage.jsx` (data-driven) | Technical // 03 · `₹30 / Participant` |
| `zentex_2k27_newsnova` | NEWSNOVA | `/events/newsnova` | `EventDetailPage.jsx` (data-driven) | Technical // 04 · `₹50 / Team` |
| `zentex_2k27_pixel_bloom` | PIXEL BLOOM | `/events/pixel-bloom` | `EventDetailPage.jsx` (data-driven) | Non-Tech // 01 · Individual · `₹30 / Participant` |
| `zentex_2k27_ad_fusion` | AD FUSION | `/events/ad-fusion` | `EventDetailPage.jsx` (data-driven) | Non-Tech // 02 · `₹100 / Team` |
| `zentex_2k27_memory_blitz` | MEMORY BLITZ | `/events/memory-blitz` | `EventDetailPage.jsx` (data-driven) | Non-Tech // 03 · Individual · `₹30 / Participant` |
| `zentex_2k27_e_sports` | CAMPUS CLASH | `/events/campus-clash` | `EventDetailPage.jsx` (data-driven) | Non-Tech // 04 · 4-Member Squad · `₹100 / Squad` |
| `zentex_2k27_registration_portal` | Registration Portal (Steps 1–5) | `/register` | `RegistrationPage.jsx` | 5-step registration wizard (offline fee policy) |
| `zentex_2k27_registration_portal` (Confirmation Panel) | Registration Successful! | `/register/success` | `RegistrationSuccessPage.jsx` | Post-submission confirmation screen & receipt |
| *(Not in Stitch — Planned)* | Admin Dashboard | `/admin/*` | `AdminLayout.jsx` + sub-pages | **Separate future phase** (single private admin: view/search/filter registrations, `.xlsx` export from MongoDB, upload approved student roster Excel) |

---

## 4. Required Routes & Target Folder Architecture

```text
src/
├── assets/
│   └── images/                      # Extracted from Stitch (base64 decoded + homepage PNGs)
│       ├── hero-planet.png
│       ├── about-sculpture.jpg
│       ├── chief-guest-john-wesley.png
│       ├── fun-doodle-art.png
│       ├── fun-acting-dubbing.png
│       ├── fun-dancing.png
│       ├── fun-song-fest.png
│       └── events/
│           ├── idea2web.jpg
│           ├── codecraft.jpg
│           ├── digital-escape-room.jpg
│           ├── newsnova.jpg
│           ├── pixel-bloom.jpg
│           ├── ad-fusion.jpg
│           ├── memory-blitz.jpg
│           └── campus-clash-freefire.*   # Replace Xbox-controller image with Free Fire artwork
├── data/
│   ├── siteConfig.js                # Date, college, dept, Lokesh & Ramya contacts, Instagram, LinkedIn, API base
│   ├── events.js                    # Single source of truth for all 8 events (home cards, detail pages, reg wizard)
│   └── funEvents.js                 # 4 Fun Events cards (no prize info)
├── components/
│   ├── layout/
│   │   ├── PageLayout.jsx           # Sticky Navbar + <main> gradient wrapper + Footer + ScrollManager
│   │   ├── Navbar.jsx               # Desktop 6 links + unified 6-link mobile drawer + Register/Back CTA
│   │   ├── Footer.jsx               # 3-col layout: Brand, Contacts (Lokesh & Ramya), Connect (IG + LI)
│   │   └── BrandLogo.jsx            # Unified Z SVG mark (matching cyan + violet dots) + ZENTEX 2K27 wordmark
│   ├── ui/
│   │   ├── Button.jsx               # primary | secondary | icon | aqua variants
│   │   ├── Badge.jsx                # status | tech | nontech | primary-pill
│   │   ├── Icon.jsx                 # Material Symbols Outlined fixed-size wrapper
│   │   ├── AmbientGlow.jsx          # Reusable blurred radial glow orbs
│   │   ├── NoticeBanner.jsx         # info | error | offline-fee banners
│   │   └── FormField.jsx            # Label + input/select + inline error state
│   ├── home/
│   │   ├── HeroSection.jsx          # Date/dept badges, headline, dual CTAs, telemetry strip, OrbitalVisual
│   │   ├── OrbitalVisual.jsx        # Hero planet + animated SVG orbital rings (reduced-motion safe)
│   │   ├── AboutSection.jsx         # Sculpture visual, Theme 2027 card, 4-paragraph copy, 2 org cards
│   │   ├── TechnicalEventsSection.jsx
│   │   ├── NonTechnicalEventsSection.jsx
│   │   ├── EventCard.jsx            # Asymmetric col-span support, gradient & top accent bar variants
│   │   ├── CampusClashCard.jsx      # Full-width horizontal split feature card + offline payment notice
│   │   ├── ChiefGuestSection.jsx    # John Wesley Samuel portrait + rim glow + welcome card
│   │   ├── PrizesSection.jsx        # Silver / Gold (center elevated) / Bronze + certificate banner
│   │   ├── FunEventsSection.jsx     # 4-card 3:4 grid with bottom scrim overlay
│   │   └── RegisterJourneyModal.jsx # Quick chooser linking to /register?category=technical|non-technical
│   ├── event/
│   │   ├── EventHeroBanner.jsx      # 7/5 banner split, telemetry strip, eligibility card, CTAs, banner image
│   │   ├── EventGuidelinesCard.jsx  # Numbered rules + optional NewsNova topics & 11-item PPT structure
│   │   ├── EventEvaluationCard.jsx  # Key-value marks/scoring/match summary card
│   │   └── EventCoordinatorsCard.jsx# Standardized coordinator list + department badges
│   └── registration/
│       ├── StepTabs.jsx             # 5-step indicator with guarded forward navigation
│       ├── SummaryRail.jsx          # Live summary sidebar (student, categories, events, offline fee total)
│       ├── Step1StudentInfo.jsx
│       ├── Step2CategorySelect.jsx
│       ├── Step3EventSelect.jsx     # Multi-select with eligibility indicators based on dept/year
│       ├── Step4TeamDetails.jsx     # Auto-filled leader + dynamic per-event team builder (fixes ev.maxMembers)
│       ├── Step5Review.jsx          # Read-only review + offline fee summary + consent checkbox
│       └── TeamFormCard.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── EventDetailPage.jsx          # Handles /events/:slug (redirects/shows 404 for unknown slug)
│   ├── RegistrationPage.jsx
│   ├── RegistrationSuccessPage.jsx
│   └── NotFoundPage.jsx
├── features/
│   └── admin/                       # PLANNED SEPARATE MODULE (do not implement yet)
│       ├── AdminLayout.jsx          # Protected layout (single private admin account)
│       ├── AdminLoginPage.jsx       # Private admin sign-in
│       ├── RegistrationsPage.jsx    # View, search & filter MongoDB registrations + export Excel (.xlsx)
│       └── RosterUploadPage.jsx     # Upload approved college student roster Excel file for verification
├── services/
│   └── registrationApi.js           # Client wrapper for POST /api/zentex-2k27/register (+ future admin endpoints)
├── utils/
│   └── validation.js                # Pure validators (register no, phone, email, team size, duplicate reg nos)
├── styles/
│   └── index.css                    # Tailwind v4 + @theme Stitch tokens + orbital keyframes + reduced-motion
├── App.jsx                          # BrowserRouter + route tree
└── main.jsx
```

---

## 5. Shared Component Architecture & Styling Tokens

### Design System Parity (`zentex_2k27_design_system.md`)
- **Colors:** `deep-navy #090D1C`, `surface-container-low #0F1426`, `neutral-charcoal #151C30`, `surface-container-high #1D2640`, `persian-blue #1C39BB`, `aqua-blue #00D9FF`, `electric-violet #8B5CF6`, `ice-white #F5FAFF`, `soft-sky #B9EFFF`, `outline #424657`, `outline-variant #2C3040`, `error #FF5449`.
- **Fonts:** `Space Grotesk` (display/headline/title/label), `Ubuntu` (body), `Space Mono` (mono/badges/telemetry), `Material Symbols Outlined` (icons).
- **Motion:** `orbit-slow` (36s), `orbit-reverse` (26s), `float-gentle` (6s), card lift `-translate-y-1` (`240ms`), image hover zoom (`500ms`), button `active:scale-95`, full `prefers-reduced-motion` support.
- **Data-Driven Design:** Keeping all 8 events in `src/data/events.js` eliminates the massive duplication present in the 8 separate Stitch HTML files (each ~1 MB due to repeated shell markup and inline base64 images).

### Approved Data Baked Into Architecture
- **Contacts (`siteConfig.js`):** `Lokesh (CSAI) – 93631 11503`, `Ramya (BCA) – 90479 24092`, Instagram (`https://www.instagram.com/newprincearts_official?fqnt=bGs1d2RqcnlyNnRj`), LinkedIn (`https://www.linkedin.com/school/newprincearts/`). No email or YouTube placeholders.
- **Offline Fee Policy:** `Idea2Web ₹50`, `Pixel Bloom ₹30` (Individual), `CodeCraft ₹50`, `Digital Escape Room ₹30` (Individual), `NewsNova ₹50`, `Ad Fusion ₹100`, `Memory Blitz ₹30` (Individual), `Campus Clash ₹100` (4-player squad). All applicable fees are paid **offline to the symposium coordinator** with clear payment instructions displayed. No online payment gateway and **no paid/pending payment tracking**.
- **NewsNova:** All 6 approved topics (3 CS & CA, 3 B.Com) + `"Choose ANY ONE"` + 11-item mandatory PPT structure.
- **Student Verification & Eligibility Flow:** Keep the exact 5-step Stitch registration flow (no extra steps). Verify the **register number of every participant** (team leader and **all team members**, not just the leader) against the approved college student roster, verify **each participant's department and academic year** against the selected event's eligibility, and enforce the exact participation type and team size for each event.

### Admin Dashboard (Planned Separately for Later Implementation)
- Isolated under `/admin/*` inside `src/features/admin/` with lazy-loaded routes (`React.lazy` + `Suspense`) so student-facing bundle size stays fast.
- **Single private admin account** with authentication guard.
- **Included scope only:**
  - View registrations.
  - Search and filter registrations.
  - Export registration data to **Excel (`.xlsx`)**, generated from MongoDB registration records.
  - Upload the approved college student roster Excel file for verification.
- **Explicitly excluded:** No payment status management (`paid`/`pending` tracking), no unnecessary analytics dashboards, no event management, and no student CRUD.

---

## 6. Missing Functionality (Not Yet Built)

1. **Routing:** `react-router-dom` and route tree (`/`, `/events/:slug`, `/register`, `/register/success`, `/admin/*`).
2. **Design System CSS & Fonts:** Tailwind setup, `@theme` tokens, Google Fonts links, and removal of Vite starter styles/layout constraints.
3. **Asset Extraction:** Decoding the 10 embedded base64 images from Stitch HTML into `src/assets/images/` and copying the 6 homepage PNGs; replacing Campus Clash Xbox-controller artwork with Free Fire-themed artwork.
4. **All Public Pages:** Homepage (all 9 sections), 8 Event Detail pages, 5-step Registration Wizard (matching Stitch flow with no extra steps), Registration Success page showing a successful registration confirmation *(any downloadable receipt / TXT export feature is **undecided**)*.
5. **Pre-selection Integration:** Passing selected category (`?category=technical` / `?category=non-technical`) or event (`?event=campus-clash`) from Homepage modal, Event Detail CTAs, and Campus Clash card into `/register`.
6. **Backend API & Roster Verification:** `POST /api/zentex-2k27/register` (MongoDB persistence) does not exist yet; verifying **every participant's** register number against the uploaded approved student roster and validating each participant's department, academic year, and exact event team size are backend dependencies.
7. **Admin Dashboard:** Completely separate future phase (single private admin: view/search/filter registrations, `.xlsx` export from MongoDB, upload approved student roster Excel).

---

## 7. Recommended Implementation Order

1. **Phase 1 — Foundation & Tokens:** Install `react-router-dom`, `tailwindcss`, `@tailwindcss/vite`; add Google Fonts & favicon in `index.html`; port Stitch tokens & animations into `src/styles/index.css`; extract & organize images in `src/assets/images/`.
2. **Phase 2 — Data & Shared Shell:** Create `siteConfig.js`, `events.js`, `funEvents.js`, UI primitives (`Button`, `Badge`, `Icon`, `NoticeBanner`, `FormField`, `AmbientGlow`), and shell (`BrandLogo`, `Navbar`, `Footer`, `PageLayout`, `ScrollManager`).
3. **Phase 3 — Homepage (`/`):** Build all sections in exact Stitch order (Hero → About → Technical → Non-Technical + Campus Clash → Chief Guest → Prizes → Fun Events → Footer) + `RegisterJourneyModal`.
4. **Phase 4 — Event Detail Pages (`/events/:slug`):** Single data-driven `EventDetailPage` rendering all 8 events with accurate fees, rules, eligibility, NewsNova topics/PPT list, evaluation cards, and coordinators.
5. **Phase 5 — Registration Portal (`/register` & `/register/success`):** Exact 5-step Stitch registration wizard (no extra steps) with live summary rail, offline coordinator payment instructions (no payment gateway or paid/pending tracking), fixed `ev.maxMembers` team builder enforcing exact participation type & team size, duplicate register-number detection across all members, and per-participant eligibility validation; plus successful registration confirmation page *(additional receipt download feature undecided)*.
6. **Phase 6 — Responsive QA & Polish:** Verify desktop/tablet/mobile breakpoints, hash-scrolling across routes, keyboard/ESC modal handling, reduced-motion, `npm run lint`, and `npm run build`.
7. **Phase 7 — Backend Integration & Admin Dashboard (Later):** Connect `registrationApi.js` to backend (MongoDB) with roster verification for **every participant** (leader + all team members), then build `/admin/*` (single private admin account, view/search/filter registrations, `.xlsx` export generated from MongoDB, approved student roster Excel upload).

---

## 8. Potential Technical Issues & Risks

1. **PDF Filename & Minor Internal Notes (`Document 14    ZENTEX.pdf`):** File exists with **4 spaces** between `14` and `ZENTEX.pdf`. All judging criteria names (`NewsNova`, `Pixel Bloom`, `Ad Fusion`, `Memory Blitz`) and 11-item NewsNova PPT list are now available and readable. Minor items to preserve/verify during implementation: PDF `Digital Escape Room` says *"All Department Students Can Participate"* (p. 9) vs. *"Computer science and Applications – I, II, III years"* (p. 10); PDF `CodeCraft` leaves `JUDGING CRITERIA:` blank (p. 4); PDF `Ad Fusion` heading has typo `ADD FUSION` (p. 13) — keep approved name **`AD FUSION`**.
2. **Vite Starter CSS Collision:** Existing `src/index.css` sets `#root { width: 1126px; text-align: center; }`, which will break full-bleed dark layouts if not replaced cleanly.
3. **Embedded Base64 Payload Size:** Stitch `code.html` files embed ~700–900 KB JPEGs inline; importing directly as files in `src/assets/images/` (and optionally converting to WebP) avoids bloated JS bundles and slow first paint.
4. **Campus Clash Image Swap:** Need approved Free Fire-themed artwork before final production launch to replace the Xbox-controller visual.
5. **Registration Portal Export Bug:** Original Stitch JS used `team.maxMembers` (undefined) instead of `ev.maxMembers` — must be cleanly implemented in React state.
6. **Dead Homepage Modal & Legacy Links:** Skip the unused `#event-modal` dead code and replace all legacy `../zentex-home/...` links with React Router `<Link>`.
7. **Tailwind v4 vs Forms Plugin:** Vite 8 pairs naturally with Tailwind v4 (`@tailwindcss/vite`); custom dark input/select focus styles should match Stitch's `forms` plugin look without visual drift.
8. **SPA Deep-Link Hosting:** Using `BrowserRouter` requires fallback rewrite to `index.html` on deployment (e.g., Vercel/Netlify) so direct visits to `/events/newsnova` or `/register` do not 404.
9. **Google Fonts / Material Symbols Offline Fallback:** Ensure `font-display: swap` / `display=block` behavior is clean and verify icon rendering when loaded over slow campus networks.
10. **Roster Verification Security:** Verification of **every participant's** register number, department, and academic year against the uploaded approved college student roster Excel file must be enforced **server-side** in production (never expose the full student roster publicly in the frontend bundle).
