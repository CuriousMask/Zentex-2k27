# ZENTEX 2K27 — Complete Stitch Reference Audit

> **Audit Mode:** READ-ONLY inspection. No existing source files, exported HTML files, images, or folders were modified, renamed, or deleted. No frontend code was generated.

**Project Path:** `c:\Users\acer\OneDrive - ELCOT\Desktop\ZENTEX-2K27`  
**Reference Root:** `stitch-reference/`  
**Audit Date:** 25 December 2026

---

## 1. All Discovered Reference Files

The workspace contains the untouched React + Vite starter (`index.html`, `package.json`, `vite.config.js`, `src/`, `public/`) and the updated `stitch-reference/` directory (dated `24-12-2026 20:00`).

### Top-Level Reference Files & Folders (`stitch-reference/`)

| Path | Type | Size | Modified | Purpose |
|---|---|---|---|---|
| `zentex_2k27_design_system.md` | Markdown | 9.0 KB (252 lines) | 24-12-2026 | Design system specification (colors, typography, spacing, motion, voice) |
| `image_381126.png/screen.png` | PNG | 396.7 KB (`697×605`) | 24-12-2026 | Raw Chief Guest photo (John Wesley Samuel presenting) |
| `zentex_2k27_homepage/` | Folder | `code.html` + `screen.png` + `images/` (6 PNGs) | 24-12-2026 | Homepage screen export |
| `zentex_2k27_registration_portal/` | Folder | `code.html` + `screen.png` | 24-12-2026 | 5-step Student Registration Portal export |
| `zentex_2k27_idea2web/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Technical // 01 Event Detail screen |
| `zentex_2k27_codecraft/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Technical // 02 Event Detail screen |
| `zentex_2k27_digital_escape_room/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Technical // 03 Event Detail screen |
| `zentex_2k27_newsnova/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Technical // 04 Event Detail screen |
| `zentex_2k27_pixel_bloom/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Non-Technical // 01 Event Detail screen |
| `zentex_2k27_ad_fusion/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Non-Technical // 02 Event Detail screen |
| `zentex_2k27_memory_blitz/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Non-Technical // 03 Event Detail screen |
| `zentex_2k27_e_sports/` | Folder | `code.html` + `screen.png` | 24-12-2026 | Non-Technical // 04 (`CAMPUS CLASH`) Event Detail screen |

> **Critical Missing Document (Re-checked 25 Dec 2026):** `Document 14 ZENTEX.pdf` is still **not present** anywhere inside `ZENTEX-2K27/` (0 `.pdf` files discovered in workspace; no newly added files since the two audit reports). Place the PDF inside `ZENTEX-2K27/` (or attach it in chat) so the PDF-vs-Stitch cross-check can be completed without inventing details.

---

## 2. Screen-by-Screen Inspection

All 10 exported `code.html` files load the same Tailwind CDN config (`persian-blue #1C39BB`, `aqua-blue #00D9FF`, `deep-navy #090D1C`, `neutral-charcoal #151C30`, `ice-white #F5FAFF`, `soft-sky #B9EFFF`, `electric-violet #8B5CF6`) and Google Fonts (`Space Grotesk`, `Ubuntu`, `Space Mono`, `Material Symbols Outlined`).

| # | Folder | `<title>` | Lines | HTML Size | `screen.png` | Embedded Base64 Imgs | Local `src` Imgs | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | `zentex_2k27_homepage` | `ZENTEX 2K27 — Where Tech Meets Talent` | 1,081 | 1,454.7 KB | `1280×6070` (3,211.9 KB) | 2 (About JPEG ~547.3 KB, Chief Guest PNG ~485.3 KB) | 6 (`images/image_1..6.png`) | VERIFIED |
| 2 | `zentex_2k27_registration_portal` | `ZENTEX 2K27 — Registration Portal` | 1,507 | 89.6 KB | `1280×1303` (236.5 KB) | 0 | 0 | MISMATCH (JS bug `team.maxMembers`) |
| 3 | `zentex_2k27_idea2web` | `ZENTEX 2K27 — IDEA2WEB` | 434 | 1,040.4 KB | `1280×1990` (768.7 KB) | 1 (JPEG ~756.7 KB) | 0 | VERIFIED |
| 4 | `zentex_2k27_codecraft` | `ZENTEX 2K27 — CODECRAFT` | 429 | 991.9 KB | `1280×1915` (721.8 KB) | 1 (JPEG ~720.5 KB) | 0 | VERIFIED |
| 5 | `zentex_2k27_digital_escape_room` | `ZENTEX 2K27 — DIGITAL ESCAPE ROOM` | 421 | 1,052.6 KB | `1280×1926` (785.3 KB) | 1 (JPEG ~766.9 KB) | 0 | VERIFIED |
| 6 | `zentex_2k27_newsnova` | `ZENTEX 2K27 — NEWSNOVA` | 464 | 930.0 KB | `1280×2237` (789.0 KB) | 1 (JPEG ~672.9 KB) | 0 | VERIFIED (PDF cross-check pending) |
| 7 | `zentex_2k27_pixel_bloom` | `ZENTEX 2K27 — PIXEL BLOOM` | 401 | 1,234.3 KB | `1280×1856` (862.6 KB) | 1 (JPEG ~904.6 KB) | 0 | VERIFIED |
| 8 | `zentex_2k27_ad_fusion` | `ZENTEX 2K27 — AD FUSION` | 405 | 1,014.4 KB | `1280×1860` (688.1 KB) | 1 (JPEG ~739.6 KB) | 0 | MISMATCH (cyan accent vs violet) |
| 9 | `zentex_2k27_memory_blitz` | `ZENTEX 2K27 — MEMORY BLITZ` | 405 | 1,132.2 KB | `1280×1874` (757.3 KB) | 1 (JPEG ~827.7 KB) | 0 | VERIFIED |
| 10 | `zentex_2k27_e_sports` | `ZENTEX 2K27 — CAMPUS CLASH` | 417 | 1,141.9 KB | `1280×1784` (785.3 KB) | 1 (JPEG ~834.2 KB) | 0 | MISMATCH (folder name still `e_sports`) |

### Visual & Layout Audit Summary
- **Homepage (`zentex_2k27_homepage/screen.png`):** Sticky translucent navbar, Hero with orbital planet (`image_1.png`), About section with updated 4-paragraph copy and sculpture visual, asymmetric Technical Events grid (4 cards with fees & eligibility), Non-Technical Events (3 cards + full-width featured `CAMPUS CLASH` card with `image_2.png`), Chief Guest section (`JOHN WESLEY SAMUEL`, real photo), Prizes podium (Silver / Gold / Bronze + Participation Certificate banner), Fun Events 4-card 3:4 grid (`image_3..6.png`), updated Footer with Lokesh & Ramya + Instagram & LinkedIn.
- **Registration Portal (`zentex_2k27_registration_portal/screen.png`):** 5-step wizard (`Student Info`, `Event Category`, `Event Selection`, `Team Details`, `Review & Confirm`) + Live Summary Rail. Department dropdown updated to 6 options: `B.Sc Computer Science`, `B.Sc Computer Science with AI`, `Computer Applications (BCA / B.Sc CA)`, `B.Com`, `Life Science`, `Other Department`.
- **Event Detail Pages (all 8):** Consistent 2-part layout — 7/5 Banner Hero (title, description, 4-tile telemetry strip except Campus Clash which has 3 tiles, eligibility box, `Register Now` + `Back to Events` buttons, banner visual) and 7/5 Content Grid (numbered rules/guidelines on left; evaluation/summary + `EVENT COORDINATORS` on right).
- **Navigation & Footer:** Desktop navbar has 6 links (`Home`, `About`, `Technical Events`, `Non-Technical Events`, `Chief Guest`, `Prizes`). Inner pages have `Back to Events` CTA and a reduced 3-link mobile menu drawer (vs. 6 links on Homepage). Footer logo SVG lacks the violet dot present in the header logo SVG.

---

## 3. Asset Inventory

### Standalone PNG Files (`stitch-reference/`)

| File | Size (KB) | Dimensions | SHA-256 (12) | Role / Notes |
|---|---|---|---|---|
| `image_381126.png/screen.png` | 396.7 | `697×605` | `9BB72334CFEA` | Chief Guest photo (`John Wesley Samuel`); reversed glass text `GNINIART`, audience heads in foreground, bright studio background |
| `zentex_2k27_homepage/images/image_1.png` | 1,376.3 | `1024×1024` | `DD4639257AEF` | Hero 3D orbital planet |
| `zentex_2k27_homepage/images/image_2.png` | 1,677.1 | `1376×768` | `C48577D0DFDB` | Campus Clash arena visual (shows neon Xbox-style controller) |
| `zentex_2k27_homepage/images/image_3.png` | 2,410.7 | `896×1200` | `D4CA2A5C4B16` | Fun Event 01 — `DOODLE ART` |
| `zentex_2k27_homepage/images/image_4.png` | 1,434.2 | `896×1200` | `FC61FF370F59` | Fun Event 02 — `ACTING (FUNNY DUBBING)` |
| `zentex_2k27_homepage/images/image_5.png` | 1,609.7 | `896×1200` | `15DCB4287A37` | Fun Event 03 — `DANCING` |
| `zentex_2k27_homepage/images/image_6.png` | 1,363.0 | `896×1200` | `53120241E9DF` | Fun Event 04 — `SONG FEST` |
| `*/screen.png` (10 files) | 236.5 – 3,211.9 | `1280px` wide | Unique | Full-page Stitch render captures for all 10 screens |

### Embedded Base64 Images Inside `code.html`
- `zentex_2k27_homepage/code.html`: 2 embedded images (About 3D sculpture JPEG ~547.3 KB; Chief Guest portrait PNG ~485.3 KB).
- Each of the 8 event detail `code.html` files: 1 embedded banner JPEG (`~672.9 KB` to `~904.6 KB` decoded).
- **Note for implementation:** Extracting these embedded base64 images into `src/assets/images/` (and optionally optimizing to WebP) will keep React source bundles clean and fast.

### Duplicate Assets
- No duplicate PNG hashes exist among the standalone PNG files in `stitch-reference/`.
- However, the **Chief Guest photo** exists both as `image_381126.png/screen.png` and embedded as base64 in `zentex_2k27_homepage/code.html`.
- The **Campus Clash visual** exists both as `zentex_2k27_homepage/images/image_2.png` and embedded as base64 JPEG in `zentex_2k27_e_sports/code.html`.

---

## 4. Missing, Broken, or Inaccessible References

| Status | Item | Details |
|---|---|---|
| **MISSING** | `Document 14 ZENTEX.pdf` | Requested for complete verification, but **0 PDF files exist** inside `ZENTEX-2K27/`. Must be supplied to perform true PDF-vs-Stitch line-by-line verification. |
| **MISSING** | `stitch-reference/components/` | `zentex_2k27_design_system.md` references `@components/badge.html`, `@components/button.html`, `@components/card.html`, and `@components/typography.html`, none of which exist in the export. |
| **MISMATCH** | Legacy cross-page `href` links | All 10 HTML files link to non-existent relative paths (`../zentex-home/ZentexHome.html`, `../zentex-register/ZentexRegister.html`, `../zentex-event-detail/ZentexEventDetail.html`, `../event-codecraft/Codecraft.html`, `../event-digital-escape-room/DigitalEscapeRoom.html`, `../event-newsnova/Newsnova.html`, `../event-pixel-bloom/PixelBloom.html`, `../event-ad-fusion/AdFusion.html`, `../event-memory-blitz/MemoryBlitz.html`, `../event-esports/Esports.html`). Will be replaced with React Router routes during implementation. |
| **MISMATCH** | Registration Portal JS bug | `zentex_2k27_registration_portal/code.html` uses `team.maxMembers` (undefined) instead of `ev.maxMembers` inside `ensureEventTeamState()`. |
| **MISMATCH** | Unused `#event-modal` dead code | `zentex_2k27_homepage/code.html` defines `openEventModal()` and `EVENT_DATA` with a hardcoded IDEA2WEB link, never triggered by any card. |
| **MISMATCH** | Exported design system doc drift | `zentex_2k27_design_system.md` still says "Esports" (not "Campus Clash") and references "editable placeholders" for events/Chief Guest even though the HTML screens are populated. |
| **MISMATCH** | Folder naming & internal IDs | Folder `zentex_2k27_e_sports/` and internal IDs (`review-esports-fee`, `esportsSquadSize`, `modal-esports-note`, `../event-esports/Esports.html`) retain the old `esports` label even though all user-facing text says `CAMPUS CLASH`. |
| **NEEDS CONFIRMATION** | `screen.png` vs `code.html` parity | All 10 `screen.png` captures visually match the updated `code.html` contents inspected (including Campus Clash, fees, NewsNova topics, and footer contacts). |

---

## 5. Final Audit Closure — Approved Decisions & Asset Replacement

### Approved Decisions Recorded
- **Pixel Bloom:** Individual participation.
- **Memory Blitz:** Individual participation.
- **LinkedIn Footer Link:** Keep `https://www.linkedin.com/school/newprincearts/`.
- **Campus Clash:** ₹100 per squad of **exact 4 players**; payment made **offline to the symposium coordinator**.
- **Campus Clash Artwork:** Replace the existing Xbox-controller visual (`zentex_2k27_homepage/images/image_2.png` and embedded base64 JPEG in `zentex_2k27_e_sports/code.html`) with suitable **Free Fire-themed artwork** during implementation. *(No image files were modified during this audit.)*
- **Eligibility & Verification:** Students from all departments listed as eligible for each event may register. Students must be verified against the approved college student roster, then validated for eligibility for the selected event.
- **Payment Policy:** All applicable fees are paid **offline**. No online payment gateway.

### Issue Categorization

| Category | Item | Action |
|---|---|---|
| **Must Resolve Before Development** | `Document 14 ZENTEX.pdf` not found in workspace | Place `Document 14 ZENTEX.pdf` in `ZENTEX-2K27/` (or attach in chat) for authoritative cross-check of rules, judging criteria, venues & coordinators. |
| **Must Resolve Before Development** | Approved college student roster format/source | Provide roster schema/source (CSV/JSON/DB) for student verification requirement. |
| **Can Fix During Frontend Development** | Legacy cross-page `href` links across all 10 HTML files | Replace with React Router routes. |
| **Can Fix During Frontend Development** | `team.maxMembers` typo in Registration Portal | Fix to `ev.maxMembers`. |
| **Can Fix During Frontend Development** | Unused `#event-modal` dead code on Homepage | Remove dead modal & hardcoded IDEA2WEB link. |
| **Can Fix During Frontend Development** | `zentex_2k27_e_sports/` internal IDs (`review-esports-fee`, `esportsSquadSize`) | Rename cleanly to `campusClash` / `campus-clash` in React code. |
| **Can Fix During Frontend Development** | Replace Xbox-controller artwork for Campus Clash | Swap in Free Fire-themed artwork in `src/assets/images/`. |
| **Can Fix During Frontend Development** | Display `Individual` on Pixel Bloom & Memory Blitz detail pages | Add explicitly in event data & telemetry strip. |
| **Can Fix During Frontend Development** | Display offline payment instruction on Campus Clash & Registration | Include offline coordinator payment notice across relevant views. |
| **Can Fix During Frontend Development** | Unify mobile nav drawer (6 links) & footer SVG violet dot | Handle inside shared `Navbar` & `Footer` components. |
| **Backend Implementation Requirements** | `POST /api/zentex-2k27/register` endpoint | Build registration persistence API (offline fee tracking, no payment gateway). |
| **Backend Implementation Requirements** | College student roster verification + per-event eligibility check | Verify student register number/details against approved roster and enforce eligible department/year per event server-side. |

### Readiness Verdict
- **Conditional — NOT FULLY CLOSED** until `Document 14 ZENTEX.pdf` is placed inside `ZENTEX-2K27/` (or attached) for the authoritative PDF cross-check. All **design/audit decisions** above are recorded and locked; no application or Stitch files were modified.
