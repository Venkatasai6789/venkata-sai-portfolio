# Selected Projects & Experience/Achievements Deduplication Design

**Date:** 2026-12-13  
**Status:** Ready for user approval (builder review passed: no open gaps)  
**Scope:** Refactor portfolio information architecture, cross-linking UX, data model, and canonical routes across `Selected Projects`, `Experience & Achievements`, and `Gallery` to eliminate duplication and prepare typed slots for an upcoming self-developed Audit Tool website and additional Freelance client builds.

---

## 1. Intent & Why

The portfolio currently mixes project case studies (`PORTFOLIO.featuredProjects` -> `/projects/:id`) with experience and achievement milestones (`PORTFOLIO.experienceAchievements` -> `/experience/:id`), causing content duplication, inconsistent metrics, and disconnected navigation:

1. **`Kalasalingam Radio` is duplicated with drifted metrics:**
   - Exists as item `#9` in `PORTFOLIO.featuredProjects` (`id: 'kalasalingam-radio'`, `53` FastAPI routes across 6 routers, `radio.kalasalingam.ac.in`, 5 showcase screenshots).
   - Also exists as item `02` in `PORTFOLIO.experienceAchievements` (`id: 'kalasalingam-radio'`, citing an outdated `48` FastAPI routes across 6 routers, with its own 4-phase timeline and no internal link to `/projects/kalasalingam-radio`).
2. **`MARGAURA` and `KICKS` appear in both sections without cross-links:**
   - Both exist as full case studies in `PORTFOLIO.featuredProjects` (`/projects/margaura`, `/projects/kicks`) and are also summarized inside `04 · 1st Place Hackathons` (`id: 'hackathons-first-place'`) with only external repo/live links and zero internal links to `/projects/margaura` or `/projects/kicks`.
3. **No clear home for new Freelance builds vs. self-developed tools (Audit Tool website):**
   - Adding new freelance websites, hackathon wins, and a self-developed Audit Tool website into both sections would inflate the sticky-stacking `ProjectDeck` beyond a comfortable scroll length and create competing subpage narratives for the same work.

The goal is a clean architectural rule so every project, freelance engagement, hackathon win, and self-developed product has one unambiguous source of truth and seamless navigation across sections.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Clear Role Split:** `Selected Projects` owns deep technical engineering case studies (`/projects/:id`); `Experience & Achievements` owns roles, freelance client context, club leadership, hackathon awards, and patents (`/experience/:id`).
- **Zero Duplicated Walkthroughs:** Remove single-project duplicate pages in `Experience & Achievements` by replacing `02 · Kalasalingam Radio` with a grouped `02 · Freelance & Client Builds` milestone (`id: 'freelance-client-builds'`), sync its metrics (`53` routes, `radio.kalasalingam.ac.in`), and link directly to `/projects/kalasalingam-radio`.
- **Curated Sticky Deck (~8–10 Cards):** Keep `PORTFOLIO.featuredProjects` within 8–10 flagship builds (currently 9; reserving the 10th slot for the self-developed Audit Tool website), while keeping non-flagship hackathon/freelance builds (`MediConnect`, `Smart AI Parking`, and upcoming smaller client builds) exclusively in `Experience & Achievements`.
- **Bidirectional Cross-Linking:**
  - `/experience/:id` displays internal links to `/projects/:id` both in the milestone hero action cluster (`relatedProjects`) and inside individual timeline phase blocks (`relatedProjectId`).
  - `/projects/:id` displays a subtle recognition/client context link back to `/experience/:id` (`relatedExperience`) for builds tied to an award or freelance milestone.
- **Canonical Routes & Backward Compatibility:** Align `PORTFOLIO.gallery` `detailRoute` entries to canonical targets and keep `/experience/kalasalingam-radio` resolving cleanly via a redirect to `/experience/freelance-client-builds`.

### Non-Goals
- **No Compact Archive Grid (for now):** Do not introduce a secondary filterable or compact project grid beneath `ProjectDeck`. Secondary hackathon/freelance builds remain inside grouped `Experience & Achievements` pages.
- **No Fabricated Project Data:** Do not invent copy, URLs, or screenshots for the upcoming Audit Tool website or unlisted freelance client projects. Provide clean, documented data contracts/slots so they drop in cleanly when supplied.
- **No Redesign of Existing Visual Language:** Preserve the Obsidian/Ember/Hero-Cream palette, `ProjectDeck` sticky-stacking mechanics, `ExperienceAchievementsSection` directional fill + hover preview, and `ExperienceDetailPage` 4-phase sticky showcase.

### Anti-Goals
- **Metric Drift:** Never store divergent route counts or claims across `featuredProjects` and `experienceAchievements` for the same build.
- **Broken Legacy Deep Links:** Never leave `/experience/kalasalingam-radio` or Gallery cards pointing to a 404 "Experience not found" state.
- **Over-crowding `ProjectDeck`:** Never let `Selected Projects` grow indiscriminately past ~10 sticky-stacking cards.

---

## 3. Constraints

- **Framework & Routing:** React 19 + TypeScript 5.8 + React Router v7 (`src/App.tsx`), Tailwind CSS v4 + custom CSS (`src/index.css`), GSAP ScrollTrigger.
- **Experience Detail Layout (`src/pages/ExperienceDetailPage.tsx` & `src/index.css`):**
  - `.sv-toc` uses a 4-column desktop grid (`repeat(4, minmax(0, 1fr))` at `min-width: 1100px`) and `.sv-rail` renders one segment per phase. Keeping 4 phases per `ExperienceAchievementItem` preserves layout parity without CSS breakage.
- **Strict TypeScript (`tsc -b && vite build`):** All `PORTFOLIO` changes must satisfy `satisfies` checks in `src/data/portfolio.ts` cleanly with zero TypeScript errors.
- **Single-Page Data Source:** All portfolio content lives in `src/data/portfolio.ts` as typed readonly constants (`as const`).

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **A. Role Split + Grouped Experience Cross-Links (Chosen)** | `Selected Projects` owns deep engineering case studies (`/projects/:id`). `Experience & Achievements` uses the 4-phase `/experience/:id` layout strictly for grouped roles/awards/freelance stories focused on client impact & leadership, with bidirectional cross-links to `/projects/:id`. Single-project duplicate `Kalasalingam Radio` in Experience becomes grouped `Freelance & Client Builds`. | Slightly more schema wiring for bidirectional links; requires clear editorial discipline to keep Experience focused on outcomes/roles rather than repeating technical specs. | **Selected** — eliminates duplicate pages, preserves the polished 4-phase layout, keeps `Selected Projects` curated at 8–10 cards, and cleanly absorbs future freelance & audit tool work. |
| **B. Direct Thumbnail Redirect Rows in Experience** | Keep single-project freelance/hackathon builds as individual rows with hover thumbnails in `Experience & Achievements`, but clicking those rows jumps straight to `/projects/:id` instead of opening `/experience/:id`. | Simpler data model, but creates inconsistent click behavior across rows in the same list and swells row count as more freelance/hackathon builds are added. | Rejected. |
| **C. Lighter Summary Template on `/experience/:id`** | Keep every project as its own `/experience/:id` row, rendering a smaller 1-card summary + `View Case Study` CTA instead of the 4-phase timeline. | Introduces a second detail-page template to maintain and still duplicates rows across both home sections. | Rejected. |
| **D. Strict Mutual Exclusion (Zero Overlap)** | Items appear in *only one* section (own products in Selected Projects; freelance & hackathon wins only in Experience). | Forces top award-winning engineering builds (`MARGAURA`, `KICKS`) and flagship client builds (`Kalasalingam Radio`) out of either the `Selected Projects` showcase or the `Experience` credibility list. | Rejected. |

---

## 5. Architecture & Detailed Design

### 5.1 Placement & Curation Matrix

| Work Category | Home Section Placement | Detail Page Pattern | Examples (Current & Planned) |
| --- | --- | --- | --- |
| **Own Flagship Systems & Tools** | `Selected Projects` only (`ProjectDeck`, max ~8–10 cards) | `/projects/:id` (`ProjectDetailPage`) | `Incident Response AI`, `Aprixia`, `Sentinel Forensics`, `Klyro`, `P.U.L.S.E.`, `NetFuse`, **upcoming Audit Tool Website (10th slot)** |
| **Flagship Hackathon Winners (Top Tech Craft)** | `Selected Projects` card + summarized inside grouped `Experience & Achievements` award milestone | `/projects/:id` for engineering deep dive; `/experience/hackathons-first-place` for competition story, cross-linked both ways | `MARGAURA` (`Future 6.0 1st`), `KICKS` (`UI-DOPPELGANGER '26 1st`) |
| **Secondary Hackathon Podiums** | `Experience & Achievements` only (inside grouped podium milestone) | `/experience/hackathons-podiums` with phase-level external repo/live links | `MediConnect` (`INNOVATRON '26 2nd`), `Smart AI Parking` (`CHRONOVERSE '26 3rd`) |
| **Flagship Freelance / Client Platform** | `Selected Projects` card + anchored inside grouped `02 · Freelance & Client Builds` | `/projects/kalasalingam-radio` for technical architecture; `/experience/freelance-client-builds` for client scope, auth governance & handover, cross-linked both ways | `Kalasalingam Radio` (`radio.kalasalingam.ac.in`) |
| **Additional Freelance Client Builds** | `Experience & Achievements` (inside grouped `02 · Freelance & Client Builds`, using dedicated client phase slots) | `/experience/freelance-client-builds` with phase-level external URLs/repos and optional `relatedProjectId` if later promoted | Future client sites (Slots 2–4 inside `freelance-client-builds`) |
| **Club Leadership, Events & Patents** | `Experience & Achievements` only | `/experience/:id` | `01 · KARE ACM Portals`, `03 · Scorecraft Club`, `06 · Smart IR Patent` |

### 5.2 Data Model Changes (`src/data/portfolio.ts`)

1. **Extend `ExperienceAchievementItem.kind`:**
   - Replace `'Platform Delivery'` with `'Freelance & Client Work'` (representing `02 · Freelance & Client Builds`).
2. **Add internal cross-link fields on `ExperienceAchievementItem` and `ExperienceTimelinePhase`:**
   ```ts
   export interface RelatedProjectRef {
     projectId: string;
     label: string;
     contextTag?: string;
   }
   ```
   - On `ExperienceAchievementItem`:
     - `relatedProjects?: RelatedProjectRef[];` (renders internal case-study buttons in the Experience detail hero action cluster).
   - On `ExperienceTimelinePhase`:
     - `relatedProjectId?: string;`
     - `relatedProjectLabel?: string;`
     - `externalLinks?: { label: string; url: string }[];` (supports per-phase GitHub/Live URLs for Experience-only builds such as `MediConnect` and `Smart AI Parking` in `05 · National Podiums`, or future freelance client sites in `02 · Freelance & Client Builds`).
3. **Add optional reverse link on `ProjectSummary`:**
   ```ts
   export interface RelatedExperienceRef {
     experienceId: string;
     label: string;
     badgeText?: string;
   }
   ```
   - On `ProjectSummary`:
     - `relatedExperience?: RelatedExperienceRef;`
   - Initial populated mappings:
     - `margaura` -> `{ experienceId: 'hackathons-first-place', label: '1st Place · Future 6.0', badgeText: 'Hackathon Story' }`
     - `kicks` -> `{ experienceId: 'hackathons-first-place', label: '1st Place · UI-DOPPELGANGER ’26', badgeText: 'Hackathon Story' }`
     - `kalasalingam-radio` -> `{ experienceId: 'freelance-client-builds', label: 'Freelance & Client Delivery', badgeText: 'Client Story' }`

### 5.3 Restructuring `02 · Kalasalingam Radio` -> `02 · Freelance & Client Builds`

- **ID & Metadata:**
  - `id`: `'freelance-client-builds'`
  - `indexLabel`: `'02'`
  - `kind`: `'Freelance & Client Work'`
  - `title`: `'Freelance & Client Builds'`
  - `organization`: `'Kalasalingam Radio · Client Delivery'`
  - `role`: `'Full-Stack & Client Systems Developer'`
  - `period`: `'2025 – 2026'`
  - `highlightMetric`: `'53-Route Production Platform · Live'` (synced with `featuredProjects` — eliminates the stale `48` route figure!)
  - `relatedProjects`: `[{ projectId: 'kalasalingam-radio', label: 'Radio Case Study', contextTag: '53 FastAPI Routes' }]`
- **4-Phase Structure (`timelinePhases`) without inventing fake projects:**
  - Immediately upon refactor, the 4 phases reflect the **client-delivery lifecycle** of `Kalasalingam Radio` (`radio.kalasalingam.ac.in`) — Client Discovery & Security Gates (Email OTP 2FA, JWT `jti` revocation, SlowAPI) -> Backend & Admin CMS Handover (53 routes, 6 routers, Supabase Storage) -> Audience Hub & Listener Experience (Public Sans identity, 88.4 MHz live player, campaign telemetry) -> Production Deployment & Station Operations (Render Blueprint, 24 SQLAlchemy tables, live operations) — with `relatedProjectId: 'kalasalingam-radio'` linking straight to the technical case study.
  - **Extensible 1-Project-Per-Phase Design:** As soon as additional freelance client projects are added (with real names, screenshots, and links), phases 2–4 swap cleanly 1-for-1 into distinct client-project showcases using `media`, `highlights`, `externalLinks`, and optional `relatedProjectId`, while updating `title`/`summary`/`organization` to span all listed client engagements.
- **Images / Assets (Settled Call):**
  - Move `public/assets/experience/kalasalingam-radio/` to `public/assets/experience/freelance-client-builds/` (`phase-1.jpg`..`phase-4.jpg`) so the folder slug matches the milestone `id` per `public/assets/experience/README.md`, update `README.md`, and set `previewImage.caption` to `'Freelance & Client Builds · Live'`.

### 5.4 Cross-Linking Existing Hackathon Entries (`04` & `05`)

- **`04 · 1st Place Hackathons` (`hackathons-first-place`):**
  - Add `relatedProjects`:
    - `{ projectId: 'margaura', label: 'MARGAURA Case Study' }`
    - `{ projectId: 'kicks', label: 'KICKS Case Study' }`
  - In `timelinePhases`:
    - Phase `01` & `02` (`MARGAURA`): set `relatedProjectId: 'margaura'`, `relatedProjectLabel: 'View MARGAURA Case Study'`.
    - Phase `03` & `04` (`KICKS`): set `relatedProjectId: 'kicks'`, `relatedProjectLabel: 'View KICKS Case Study'`.
- **`05 · National Podiums` (`hackathons-podiums`):**
  - Since `MediConnect` and `Smart AI Parking` live exclusively in `Experience & Achievements`, attach phase-level `externalLinks` (`MediConnect Repo` on Phase 01–02; `Smart Parking Repo` on Phase 03–04) in addition to the hero `links` array so visitors reading a phase block can jump directly to its repository without scrolling back up.

### 5.5 UI & Route Changes

1. **`src/components/ExperienceAchievementsSection.tsx` (Settled Call):**
   - Update the section subtitle (line 199) from `"Club portals, community radio, national hackathon podiums, and a published Indian patent."` to `"Club portals, freelance client systems, national hackathon podiums, and a published Indian patent."`.
2. **`src/pages/ExperienceDetailPage.tsx`:**
   - **Hero CTA cluster:** Render `item.relatedProjects` using `LetsTalkActionButton` (`to={`/projects/${rel.projectId}`}`, `direction="ne"`, `size="default"`, using `rel.label` cleanly while omitting `contextTag` from visible button text or exposing it in `ariaLabel`) ahead of external `item.links` and `Get in Touch` so case-study navigation is primary and instant.
   - **Phase block CTA:** Inside each `.sv-b` article (below `.sv-inc`), if `phase.relatedProjectId` or `phase.externalLinks?.length` is defined, render a compact action row (`mt-6 flex flex-wrap items-center gap-3`) using `LetsTalkActionButton` (`size="compact"`, falling back to `'Explore Case Study'` if `relatedProjectLabel` is omitted).
   - **Not-found fallback copy:** Replace hardcoded `"six documented milestones"` with dynamic `` `${items.length} documented milestones` `` so adding/removing rows never leaves stale counts.
3. **`src/pages/ProjectDetailPage.tsx` (Settled Call):**
   - **Hero context back-link:** When `project.relatedExperience` is set, render a `LetsTalkActionButton` (`size="default"`, `to={`/experience/${project.relatedExperience.experienceId}`}`, `label={project.relatedExperience.label}`) inside `data-cs-hero-actions` alongside `Visit GitHub` / `Visit Live Site`, keeping `data-cs-hero-eyebrow` and the 4-cell `.cs-meta-grid` visually balanced.
4. **`src/App.tsx`:**
   - Add `<Route path="/experience/kalasalingam-radio" element={<Navigate to="/experience/freelance-client-builds" replace />} />` before `/experience/:id` so old deep links resolve cleanly.
   - Ensure `resolveDocumentTitle` handles the updated `freelance-client-builds` id automatically via `PORTFOLIO.experienceAchievements.find(...)` (already dynamic).
5. **`PORTFOLIO.gallery` (`src/data/portfolio.ts`):**
   - Update `gal-kalasalingam-radio.detailRoute` from `'/experience/kalasalingam-radio'` to `'/projects/kalasalingam-radio'`, sync `eventContext` from `'48 FastAPI Routes · OTP 2FA'` to `'53 FastAPI Routes · OTP 2FA'`, and update `image.src` to `'/assets/experience/freelance-client-builds/phase-3.jpg'` (so no stale `kalasalingam-radio/` experience asset path or `48`-route claim remains).
   - Update `gal-ui-doppelganger.detailRoute` from `'/experience/hackathons-first-place'` to `'/projects/kicks'` so `gal-future-60` owns the trophy milestone (`/experience/hackathons-first-place`) and `gal-ui-doppelganger` points straight to the KICKS case study (which itself links back to `/experience/hackathons-first-place`).

### 5.6 Ready-to-Fill Extension Slots (Upcoming Content)

When the user supplies assets and metadata in a follow-up step:
- **Self-Developed Audit Tool Website:** Append as item `#10` in `PORTFOLIO.featuredProjects` (`ProjectSummary`) with `screenshots`, `stack`, `github`, `liveDemo`, and `Challenge / Approach / Outcome` prose. No entry is added to `experienceAchievements` unless it later wins an award or serves an external client engagement.
- **Additional Freelance Projects:** Add directly as phases inside `02 · Freelance & Client Builds` (and/or `links` / `externalLinks`), keeping `Selected Projects` uncrowded. If one of those freelance builds is exceptionally large and earns promotion to `Selected Projects`, link it via `relatedProjectId` + `relatedExperience` using the same bidirectional pattern.

---

## 6. Decisions Left to the Builder

- Exact Tailwind spacing/margin classes on the per-phase CTA strip inside `.sv-b` (`src/pages/ExperienceDetailPage.tsx`).
- Ensuring `ExperienceDetailPage` and `ProjectDetailPage` CTA rows wrap cleanly on narrow mobile viewports without clipping or overflowing.

---

## 7. Verification Plan

After implementation:
1. Run `npm run build` (`tsc -b && vite build`) and confirm zero TypeScript or bundler errors.
2. Verify all routes in a local browser (`npm run dev` or `vite preview`):
   - Home `#projects` renders 9 sticky cards; `#experience` renders 6 rows with `02 · Freelance & Client Builds`.
   - Clicking `02 · Freelance & Client Builds` opens `/experience/freelance-client-builds` showing synced `53` route metrics and working links to `/projects/kalasalingam-radio`.
   - Visiting `/experience/kalasalingam-radio` redirects cleanly to `/experience/freelance-client-builds`.
   - `/experience/hackathons-first-place` links to `/projects/margaura` and `/projects/kicks`; both project pages link back to `/experience/hackathons-first-place`.
   - `/projects/kalasalingam-radio` links back to `/experience/freelance-client-builds`.
   - All Gallery lightbox items navigate to valid, non-404 routes.
