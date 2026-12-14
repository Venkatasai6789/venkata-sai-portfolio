# Implementation Plan: Melon Studio Scroll Theme Engine, Minimal Project Cards & Hero-Fitted Palette

> **For agentic workers:** Execute tasks sequentially by dependency order (Tokens/OKLab Engine -> Visual Assets & Components -> Section Migrations -> Subpages & Legacy Gradient Cleanup -> Build + Playwright Verification). Check git rollback commit (`3b232eb`) before starting code modifications.

**Goal:** Replicate `melon.studio`'s continuous OKLab scroll-driven Dark <-> Light <-> Ember theme engine across Home and Subpages, remove every CSS gradient cell across Selected Projects and the entire repository (`AGENTS.md` Zero-Gradient compliance), synchronize every section and route transition, and ship curated minimal cards + Hero-Scarlet `f-face` portrait badge + vector identity marks.

**Spec:** [`docs/superpowers/specs/2026-12-14-melon-theme-transitions-design.md`](../specs/2026-12-14-melon-theme-transitions-design.md)  
**Baseline Rollback Commit:** `3b232eb` (`feat(preloader): add About-black preloader, stepped curtain outro, Hero reveal, and AGENTS.md rules`)

---

## Phase 1: Git Checkpoint & Hero-Derived OKLab Theme Infrastructure

### Task 1: Create Dedicated Rollback Tag/Commit Checkpoint for Spec & Plan
- **Files:** `docs/superpowers/specs/2026-12-14-melon-theme-transitions-design.md`, `docs/superpowers/plans/2026-12-14-melon-theme-transitions.md`
- **Steps:**
  1. Confirm `git status` shows only the new docs relative to `3b232eb`.
  2. Stage and commit the approved spec & plan locally (`git add docs/superpowers/... && git commit -m "docs: add Melon scroll theme engine, minimal cards, and asset design plan"`) before making any code/asset mutations so every source phase can be reverted cleanly (`git reset --hard <hash>`).

### Task 2: Refactor `src/styles/tokens.css` (Hero-Derived Palette + Melon `--f-*` Contract)
- **Files:** `src/styles/tokens.css`
- **Changes:**
  1. Preserve existing Hero & Obsidian primitives (`--prim-obsidian: #0A0808`, `--prim-obsidian-elevated: #0D0B0B`, `--prim-obsidian-hover: #161110`, `--prim-hero-crimson: #B71102`, `--prim-hero-scarlet: #E41802`, `--prim-hero-ember: #EC4107`, `--prim-hero-cream: #FFE0C6`, `--skills-surface: #1B100E`).
  2. Add Hero-Cream Light Paper primitives derived directly from `#FFE0C6`:
     - `--prim-hero-alabaster: #FAF1EA;` (`oklch(95.9% 0.012 49)`)
     - `--prim-hero-stone: #EFE4DA;`
     - `--prim-hero-stone-hover: #E7D8CB;`
     - `--prim-hero-card: #FFFFFF;`
     - `--prim-hero-espresso: #160D0B;`
  3. Add Melon Studio dynamic theme tokens (`:root` + `[data-tone-section="light|dark|ember"]` static fallbacks):
     - `--f-bg`, `--f-fg`, `--f-fg2`, `--f-fg3`, `--f-rule`, `--f-card-bg`, `--f-stage-bg`, `--f-inv`.
     - Static reduced-motion / non-live selectors:
       - `[data-tone-section="light"]`: `--f-bg: var(--prim-hero-alabaster); --f-fg: var(--prim-hero-espresso); --f-fg2: rgba(22, 13, 11, 0.72); --f-fg3: rgba(22, 13, 11, 0.56); --f-rule: rgba(22, 13, 11, 0.14); --f-card-bg: var(--prim-hero-card); --f-stage-bg: var(--prim-hero-stone); --f-inv: 1;`
       - `[data-tone-section="dark"]`: `--f-bg: var(--prim-obsidian); --f-fg: #FFFFFF; --f-fg2: rgba(255, 255, 255, 0.72); --f-fg3: rgba(255, 255, 255, 0.52); --f-rule: rgba(255, 224, 198, 0.14); --f-card-bg: var(--prim-obsidian-elevated); --f-stage-bg: #14100F; --f-inv: 0;`
       - `[data-tone-section="ember"]`: `--f-bg: var(--skills-surface);` + dark foreground ink tokens.
  4. Update `--hero-exit-wipe-bg: var(--prim-hero-alabaster);` (`#FAF1EA`) so `.hero-bg` 5-column stepped curtain dissolves straight into `About` (`light`).
  5. **Delete** legacy gradient tokens: `--project-card-bg-odd`, `--project-card-bg-even`, `--project-stage-bg-odd`, `--project-stage-bg-even`, `--funnel-horizon-glow`, `--footer-card-glow`, `--footer-scrim`, `--gallery-seam-from`.

### Task 3: Build `src/lib/melon-theme.ts` (OKLab Scroll Theme + WCAG Contrast Engine)
- **Files:** `src/lib/melon-theme.ts` (new), `src/components/ThemeBackdrop.tsx` (new)
- **Implementation:**
  1. Port Melon's sRGB <-> linear <-> OKLab conversion and perceptual WCAG luminance / contrast calculation:
     ```ts
     export type ToneKind = 'dark' | 'light' | 'ember';
     export interface ThemeBand {
       fromY: number;
       toY: number;
       fromTone: ToneKind;
       toTone: ToneKind;
     }
     ```
  2. Export `mountMelonThemeEngine({ rootSelector, onSolidChange }): () => void`:
     - Respects `window.matchMedia('(prefers-reduced-motion: reduce)').matches` cleanly: if reduced motion, applies static section tokens without animating `document.body` CSS variables continuously and returns noop cleanup.
     - Collects `[data-tone-section]` nodes in DOM order, resolves transitions wherever adjacent tones differ, computes Melon band windows (`centre = 0.48`, `band = 0.60`, `pace = 0.14`), caches band bounds, and observes `ResizeObserver` on `document.body` to handle dynamic accordion (`SkillsSection`) or image height changes.
     - Toggles `html.f-solid` and shows `.f-page` when `scrollY >= firstTransitionStartY - 1`.
     - Computes `--f-bg` via linear OKLab mixing + cubic smoothstep/cosine ease, switches `--f-fg` cleanly at `eased >= 0.5`, steps `--f-fg2` opacity until `wcagContrast(fg2, bg) >= 4.5`, interpolates `--f-rule`, `--f-card-bg`, `--f-stage-bg`, and updates `--f-inv` (`0.000`..`1.000`).
     - Also exports `initHeroScrollFade(heroEl)` which drives `--hero-fade` (`0..1`) between `3%` and `22%` scroll progress inside Hero (`prefers-reduced-motion` static `0`).
  3. `<ThemeBackdrop />` renders `<div className="f-page" aria-hidden="true" />` at page root and wires `mountMelonThemeEngine` inside `useLayoutEffect` keyed by pathname/contentVersion.

### Task 4: Shift Hero Vignette Into `src/lib/wavy-hero.js` Shader
- **Files:** `src/lib/wavy-hero.js`
- **Changes:**
  1. Inside `FS_BLUR` final pass (`uPass == 3`, lines 142–145), add gentle GPU edge attenuation & lower readability vignette (`vec2 edge = smoothstep(0.0, 0.22, uv) * smoothstep(1.0, 0.78, uv); float bottomShade = smoothstep(0.32, 0.0, uv.y) * 0.42;`) blended toward `vec3(0.039, 0.031, 0.031)` (`#0A0808`) so Hero manifesto & CTA text stay legible without CSS gradients.
  2. Delete `.hero-vignette` radial/linear gradient rules in `src/index.css` (keep clean solid video fallback tint `#0A0808` opacity `0.28` only when WebGL is inactive).

---

## Phase 2: Visual Assets & Identity Components

### Task 5: Generate Hero-Scarlet `f-face` Circular Portrait Asset (`public/assets/about-face-badge.png`)
- **Files:** `public/assets/about-face-badge.png` (new), `public/assets/portrait-hero.png` (read-only source)
- **Steps:**
  1. Run a Python Pillow script (saving no stray script inside `src/`) to crop the upper head-and-shoulders region of `public/assets/portrait-hero.png` onto a `512x512` transparent canvas centered slightly above geometric center so chin-to-hair sits balanced inside a circular aperture without clipping glasses or hair, preserving original warm amber rim light.
  2. Verify the generated PNG visually via `read_file`.

### Task 6: Create Geometric `VS` Identity Mark (`src/components/BrandMark.tsx`) & Uniform Media Stage (`src/components/ProjectMediaFrame.tsx`)
- **Files:** `src/components/BrandMark.tsx` (new), `src/components/ProjectMediaFrame.tsx` (new)
- **Changes:**
  1. `BrandMark.tsx`: Crisp inline SVG geometric `VS` monogram with `currentColor` strokes + a `5px` `--prim-hero-scarlet` (`#E41802`) corner/node accent. Accepts `size` prop; seamlessly renders dark-on-light (`#160D0B` + `#E41802`) and white-on-dark (`#FFFFFF` + `#E41802`) without `filter: invert()` raster artifacts.
  2. `ProjectMediaFrame.tsx`: Unified flat matte framing component with variants `'browser' | 'mobile' | 'clean'`:
     - Uses flat `--f-stage-bg` (`#EFE4DA` on light, `#14100F` on dark) + `border: 1px solid var(--f-rule)` (zero gradients).
     - `browser`: minimalist `22px` top chrome bar (`3` subtle dots in `--f-fg3`, `1px` hairline rule) wrapping web UI screenshots (`incident-response-live.png`, `aprixia-dashboard.png`, `kicks-editorial.png`).
     - `mobile`: centered dark-obsidian precision hairline phone silhouette (`border-radius: 22px`, `border: 2px solid #2A211E`) holding vertical screens (`sentinel-dashboard.png`, `margaura-nav.png`) so tall `9:19` screens never stretch or float awkwardly inside a wide `16:10` slot.
     - `clean`: rounded `8px` crisp hairline bezel for full compositions (`klyro-welcome.png`, `pulse-hero.png`, `netfuse-hero.png`, `radio-website-mockup.png`).

### Task 7: Curate Lead Covers & Strip Gradient Metadata in `src/data/portfolio.ts`
- **Files:** `src/data/portfolio.ts`
- **Changes:**
  1. Extend `ProjectSummary` interface with optional `mediaFrame?: 'browser' | 'mobile' | 'clean'` and keep `image` pointing to curated authentic UI captures:
     - `incident-response`: `/assets/projects/incident-response-live.png` (`mediaFrame: 'browser'`)
     - `aprixia`: `/assets/projects/aprixia-dashboard.png` (`mediaFrame: 'browser'`)
     - `sentinel-forensics`: `/assets/projects/sentinel-dashboard.png` (`mediaFrame: 'mobile'`)
     - `klyro`: `/assets/projects/klyro-welcome.png` (`mediaFrame: 'clean'`)
     - `margaura`: `/assets/projects/margaura-nav.png` (`mediaFrame: 'mobile'`)
     - `pulse`: `/assets/projects/pulse-hero.png` (`mediaFrame: 'clean'`)
     - `netfuse`: `/assets/projects/netfuse-hero.png` (`mediaFrame: 'clean'`)
     - `kicks`: `/assets/projects/kicks-editorial.png` (`mediaFrame: 'clean'`)
     - `kalasalingam-radio`: `/assets/projects/radio-website-mockup.png` (`mediaFrame: 'clean'`)
     *(Note: Original `aurora-sre-hero.png`, `sentinel-hero.png`, `kicks-hero.png`, `radio-hero.png` remain available inside their respective `/projects/:id` `screenshots[]` galleries if appropriate, ensuring no portfolio evidence is lost.)*
  2. Delete inline radial/linear gradient string `stageBackground` at `kicks-responsive.png` (`src/data/portfolio.ts:960-961`) and remove any unused `stageBackground` gradient overrides cleanly.

---

## Phase 3: Adaptive Navigation, Route Curtains & Home Section Refactor

### Task 8: Upgrade `HeroHeader.tsx` to Fixed Adaptive Topbar + Active Section Tracking
- **Files:** `src/components/HeroHeader.tsx`, `src/index.css`
- **Changes:**
  1. Render `<BrandMark />` + desktop links + `Contact` CTA inside a fixed `<header data-hero-header className="topbar">` (`position: fixed; top: 0; inset-inline: 0; z-index: 40;`).
  2. Synchronize appearance with `html.f-solid`:
     - When over Hero (`!f-solid`): transparent topbar, `#FFFFFF` ink, dark glass CTA pill (`#161110` solid + `1px` cream hairline).
     - When scrolled (`html.f-solid`): solid `background-color: var(--f-bg)`, `color: var(--f-fg)`, crisp `border-bottom: 1px solid var(--f-rule)`, smooth `0.24s` ease, Hero Crimson CTA (`#B71102` with `#FFFFFF` label) on light sections -> sharp `#FFFFFF` / Crimson contrast on dark sections.
  3. Add ScrollTrigger / IntersectionObserver active link highlight (`aria-current` underline in Hero Scarlet `#E41802`).
  4. Move `HeroHeader` from inside `HeroSection.tsx` out to shared layout usage (or mount fixed across `HomePage`, `ProjectDetailPage`, `ExperienceDetailPage`, `ContactPage`) so top navigation works continuously across every page without duplicating mobile drawers.

### Task 9: Hero-to-About Exit Wipe (`HeroSection.tsx`) & Light `AboutSection.tsx` (`f-face` Badge)
- **Files:** `src/components/HeroSection.tsx`, `src/components/AboutSection.tsx`, `src/index.css`
- **Changes:**
  1. `HeroSection.tsx`:
     - Wrap Hero root with `data-tone-section="dark"`.
     - Replace `.hero-vignette` CSS gradient overlay with clean shader shading (`wavy-hero.js`) + add a solid `#FAF1EA` opacity fade overlay (`className="hero-scroll-veil"` driven smoothly by `--hero-fade`, zero gradient) paired with the 5-column stepped `.hero-bg` curtain in `--prim-hero-alabaster` (`#FAF1EA`) so scrolling off Hero creates a smooth, unmistakable Dark-to-Light curtain transition into `About`.
  2. `AboutSection.tsx`:
     - Tag `<section id="about" data-tone-section="light">`.
     - Integrate Melon `f-face` inline circular badge (`/assets/about-face-badge.png`) styled on solid `#E41802` (`--prim-hero-scarlet`) inside the large editorial bio headline (placed cleanly after `"Venkata Sai"` -> `"I'm Venkata Sai [face] — a Full-Stack Developer..."`), paired with smooth scroll opacity word reveal (`#160D0B` Espresso ink on `#FAF1EA` Paper).
     - Calibrate `.about-reveal-word`, metric numerals (`tabular-nums`), and `HeroPalettePlusIcon` (`#B71102` / `#E41802`) for `#FAF1EA` contrast (`>= 4.5:1`).

### Task 10: Minimal Flat Card Refactor in `SelectedProjectsSection.tsx`, `ProjectDeck.tsx` & `ProjectCursorBubble.tsx`
- **Files:** `src/components/SelectedProjectsSection.tsx`, `src/components/ProjectDeck.tsx`, `src/components/ProjectCursorBubble.tsx`, `src/index.css`
- **Changes:**
  1. Tag `<section id="projects" data-tone-section="light">` (maintains Warm Hero-Cream `#FAF1EA`, separated from `#about` by `1px solid var(--f-rule)` architectural divider).
  2. Refactor `ProjectDeck.tsx`:
     - Replace all card gradient backgrounds with solid `--f-card-bg` (`#FFFFFF`), `1px solid var(--f-rule)`, subtle border-radius `14px`, clean 2-column grid (`minmax(280px, 0.42fr) 0.58fr`).
     - Left column: Tabular index (`01 / 09`), domain category (`--f-fg3`), crisp bold title (`--f-fg`), single concise impact statement (`--f-fg2`), compact Warm-Stone stack pills (`#EFE4DA`, max 4 pills), and interactive `View Case Study` arrow link with Crimson underline sweep.
     - Right column: `<ProjectMediaFrame src={project.image} alt={...} variant={project.mediaFrame ?? 'clean'} />` sitting inside `.wkc-img` (`background: var(--f-stage-bg)`, `1px solid var(--f-rule)` hairline, zero glow or gradient).
     - Calibrate desktop sticky stack dimming (`wkc-dim`): instead of darkening card faces muddy gray over white paper, gently reduce card opacity/veil subtly (`scale(0.94)` + subtle warm stone veil `rgba(239, 228, 218, 0.35)`) cleanly.
  3. `ProjectCursorBubble.tsx` + `index.css`: Replace `.project-cursor` radial gradient with flat `#160D0B` solid pill + `1px` cream rim + Scarlet `#E41802` pulse dot (`aria-hidden`).

### Task 11: Smooth OKLab Experience, Skills & Gallery Seam Completion + Footer Cleanup
- **Files:** `src/components/HomePage.tsx`, `src/components/SectionShells.tsx`, `src/components/ExperienceAchievementsSection.tsx`, `src/components/SkillsSection.tsx`, `src/components/GallerySection.tsx`, `src/components/PortfolioFooter.tsx`, `src/index.css`
- **Changes:**
  1. Mount `<ThemeBackdrop />` at root of `HomePage.tsx` (after preloader setup / inside shell). Ensure `html.f-page` does not conflict with `PreloaderOverlay.tsx` (`z-index: 9999`, solid `#0A0808`).
  2. `ExperienceAchievementsSection.tsx`: Tag `<section id="experience" data-tone-section="dark">` (`#0A0808`). Remove the abrupt `.exp-exit-bg` 5-column dark wipe element (which previously jumped into `#1B100E`) so `#projects (#FAF1EA)` -> `#experience (#0A0808)` -> `#skills (#1B100E)` transition continuously through the OKLab theme engine (`band: 0.60`), retaining only the clean `.hb-fill` Crimson/Ember hover wipes on rows and `1px` `--f-rule` hairlines!
  3. `SkillsSection.tsx`: Tag `<section id="skills" data-tone-section="ember">` (`#1B100E`). Ensure `.hb-fill` button/row accents and `.pfx` frame borders use solid tokens (`--prim-hero-crimson`, `--f-rule`).
  4. `GallerySection.tsx`: Tag `<section id="gallery" data-tone-section="dark">` (`#0A0808`). **Delete `.gallery-top-seam` JSX and CSS rule (`linear-gradient`)** — the OKLab theme engine smoothly cools `#1B100E -> #0A0808` across the chapter boundary automatically, paired with a single crisp `1px solid var(--f-rule)` top hairline! Replace `.gallery-cursor` radial gradient with solid Obsidian pill + hairline.
  5. `PortfolioFooter.tsx` + `index.css`: Delete `--footer-scrim` linear/radial gradients and `--footer-card-glow` radial gradients; render `.footer-scrim` as a clean flat semi-transparent `#0A0808` (`rgba(10, 8, 8, 0.72)`) and `.footer-card` as flat `#0D0B0B` with `1px solid rgba(255, 224, 198, 0.14)`. Swap text logo with `<BrandMark />`.

---

## Phase 4: Subpages, Global Zero-Gradient Audit & Route Transitions

### Task 12: Add Route Transitions (`PageTransitionCurtain.tsx`) & Wire `<ThemeBackdrop />` on Subpages
- **Files:** `src/components/PageTransitionCurtain.tsx` (new), `src/App.tsx`, `src/pages/ProjectDetailPage.tsx`, `src/pages/ExperienceDetailPage.tsx`, `src/pages/ContactPage.tsx`
- **Changes:**
  1. `PageTransitionCurtain.tsx`: Lightweight GSAP / CSS GPU settle on route switch (`0.32s cubic-bezier(0.18, 0.66, 0.18, 1)` translate + opacity under `overflow: clip`; disabled under `prefers-reduced-motion: reduce`).
  2. `ProjectDetailPage.tsx`:
     - Add `<ThemeBackdrop />` + shared `HeroHeader` (fixed topbar starting visible with `html.f-solid` on subpages!).
     - Band 1 (`data-tone-section="dark"`): Case Study Hero & Overview (`#0A0808`).
     - Band 2 (`data-tone-section="light"`): Visual Case Study Screens & Breakdown (`#FAF1EA` + `#FFFFFF` / `#EFE4DA` flat `<ProjectMediaFrame />`).
     - Band 3 (`data-tone-section="dark"`): Architecture & Verification (`#0A0808`) + Previous/Next Project navigation cards + Compact Footer.
  3. `ExperienceDetailPage.tsx`:
     - Add `<ThemeBackdrop />` + shared `HeroHeader`.
     - Band 1 (`data-tone-section="dark"`): Role Hero (`#0A0808`).
     - Band 2 (`data-tone-section="light"`): 4-Phase Interactive Timeline (`#FAF1EA`, flat `#FFFFFF` phase cards with `1px` borders & Hero Crimson `#B71102` active phase strip).
     - Band 3 (`data-tone-section="dark"`): Impact & Leadership Pillars (`#0A0808`) + Compact Footer.
  4. `ContactPage.tsx` + `ContactFunnelStage.tsx` + `ProjectUTrack.tsx`:
     - Add `<ThemeBackdrop />` + shared `HeroHeader`.
     - Band 1 (`data-tone-section="dark"`): Contact Hero (`#0A0808`).
     - Band 2 (`data-tone-section="light"`): Interactive 4-Step Contact Funnel (`#FAF1EA`, flat `#FFFFFF` form step surface, Crimson `#B71102` progress bar, remove `.contact-card-avatar` / `--funnel-horizon-glow` gradients).
     - Band 3 (`data-tone-section="dark"`): `ProjectUTrack` concave 3D showcase (`#0A0808`, remove `bg-gradient-to-t` from `ProjectUTrack.tsx:328` and `.ucurve-card-surface` radial gradients from `index.css`; replace caption footer overlay with crisp flat `bg-[#0A0808]/92 border-t border-[#FFE0C6]/14`).

### Task 13: Final Legacy Gradient Eradication Sweep Across `src/index.css`
- **Files:** `src/index.css`
- **Changes:**
  1. Replace `.obsidian-cta::before` radial gradient -> flat solid background + subtle Crimson/Scarlet hairline & `.hb-fill` motion wipe.
  2. Replace `.contact-card-avatar` radial gradient -> solid `--prim-hero-crimson` (`#B71102`) with `1px solid rgba(255, 224, 198, 0.28)`.
  3. Replace `.funnel-shell` & `.ucurve-card-surface` gradients -> flat semantic theme tokens (`var(--f-bg)`, `var(--f-stage-bg)`).
  4. Verify via regex search (`linear-gradient|radial-gradient|conic-gradient|bg-gradient-`) that **zero background paint gradients remain** in any CSS/TS/TSX file (note: retain only `mask-image: linear-gradient` pure alpha feathering on SVG/text blur edges where strictly transparent masking, or check every occurrence individually).

---

## Phase 5: Verification, Static Gates & Live Browser Visual Inspection

### Task 14: Automated Code & Style Verification
1. **Static Gradient Gate:** Run Python audit script confirming zero CSS background `*-gradient(` or Tailwind `bg-gradient-*` paint rules remain across `src/`.
2. **Typecheck & Production Build:** Run `npm run build` (`tsc -b && vite build`) — must pass with 0 errors.

### Task 15: Playwright End-to-End Theme, Transition & Visual Audit
- Start production preview (`npx vite preview --port 4173 --strictPort`).
- Run comprehensive headless Chromium script covering:
  1. **Theme Scroll Telemetry Check (`HomePage` @ `1440x900` & `390x844`):**
     - Sample computed `backgroundColor` on `.f-page`, `--f-bg`, `--f-fg`, `color` contrast ratios (`>= 4.5:1`), `html.f-solid`, and `header` contrast at Hero (`y=0`), Hero->About seam, `#about` (expect Warm Alabaster `#FAF1EA`), `#projects` (expect Light cards `#FFFFFF` with **zero** `backgroundImage: ...gradient`), `#experience` (expect Obsidian `#0A0808`), `#skills` (expect `#1B100E`), `#gallery` (expect `#0A0808`), `#footer`.
     - Capture screenshots into `<Artifact>/scratch/verify/` and visually inspect EVERY chapter with `read_file`.
  2. **Subpages Verification:**
     - Scroll and screenshot `/projects/incident-response`, `/projects/kicks`, `/experience/kare-acm-portals`, `/contact`. Verify OKLab Light<->Dark bands trigger, no console errors, no 404 images (`naturalWidth > 0` for every `<img>` including `about-face-badge.png`, `incident-response-live.png`, `kicks-editorial.png`, `radio-website-mockup.png`), zero horizontal overflow (`scrollWidth <= innerWidth`).
  3. **Reduced Motion Fallback Verification:**
     - Launch context with `reducedMotion: 'reduce'`; verify preloader is skipped cleanly, every `[data-tone-section]` displays its static light/dark background immediately, and all content is immediately visible (`opacity: 1`).
