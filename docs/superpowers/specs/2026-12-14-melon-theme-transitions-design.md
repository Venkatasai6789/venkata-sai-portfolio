# Design Spec: Melon Studio Scroll Theme Engine, Minimal Project Cards & Hero-Fitted Palette

**Date:** 2026-12-14  
**Repository:** `c:\Users\pvenk\Downloads\Venkata_Sai_Portfolio`  
**Rollback Baseline Commit:** `3b232eb` (`feat(preloader): add About-black preloader, stepped curtain outro, Hero reveal, and AGENTS.md rules`, clean working tree)  
**Target Status:** Approved Architecture Spec (No application edits applied yet)

---

## 1. Executive Summary & Constraints

This specification adapts the continuous OKLab scroll-driven Dark-to-Light-to-Dark theme engine, stylesheet token discipline, and editorial restraint reverse-engineered from `melon.studio` (`capture_browser_scenario` + JS/CSS extraction) onto Venkata Sai's portfolio, while locking every visual primitive to the Hero WebGL shader palette (`Cinematic_Red-Orange_Glow_Gradient.png`) and strictly enforcing `AGENTS.md`:

1. **100% Zero-Gradient Rule in UI CSS:** Remove every `linear-gradient(...)`, `radial-gradient(...)`, `conic-gradient(...)`, and Tailwind `bg-gradient-*` declaration across `src/styles/tokens.css`, `src/index.css`, `src/components/ProjectUTrack.tsx`, `src/components/CaseStudyMedia.tsx`, and `src/data/portfolio.ts`. Atmospheric glow remains strictly inside WebGL shaders (`src/lib/wavy-hero.js`, `src/lib/melon-burn.ts`) and the Hero/Footer motion video loop.
2. **Hero-Derived OKLab/OKLCH Palette:** Dark chapters anchor on Obsidian (`#0A0808`) and Ember Obsidian (`#1B100E`); Light chapters anchor on Warm Hero-Cream Alabaster (`#FAF1EA`, derived from `--prim-hero-cream: #FFE0C6` lifted to `95.9%` OKLCH lightness) with Warm-Stone matte frames (`#EFE4DA`) and Deep Espresso-Obsidian text (`#160D0B`).
3. **Complete Every Transition:** Synchronize Hero-to-About (`#hero -> #about` with `.hero-bg` stepped `#FAF1EA` curtain + solid scroll dissolve), `#about -> #projects -> #experience -> #skills -> #gallery -> #footer`, fixed adaptive `HeroHeader` (`html.f-solid` + contrast inversion), and route transitions across `/projects/:id`, `/experience/:id`, and `/contact` — all paired with `prefers-reduced-motion: reduce` fallbacks.
4. **Minimal Selected Projects & Unified Assets:** Eliminate every radial gradient cell (`.wkc-in`, `.wkc-img`, `.wkc-in--frameless`), transition Selected Projects to solid paper cards with `1px` architectural hairlines and matte Warm-Stone UI frames, curate clean authentic captures (`incident-response-live.png`, `kicks-editorial.png`, `radio-website-mockup.png`), add `<ProjectMediaFrame />` uniform bezels, and design an `f-face` Hero-Scarlet circular portrait badge (`portrait-hero.png`) + vector monogram system (`BrandMark.tsx`).
5. **Single Typography Family:** `'Archivo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (`400`–`900`) only, with `font-variant-numeric: tabular-nums` on indices, years, durations, and telemetry metrics.

---

## 2. Color Palette & Token Sheet (`src/styles/tokens.css`)

All color primitives trace directly to `public/assets/Cinematic_Red-Orange_Glow_Gradient.png` and mirror Melon Studio's semantic `--f-*` variable contract (`0u8ut-qxu6tn_.css` + `module 88718`):

| Token Layer | CSS Custom Property | Value (Hex / OKLCH) | Role |
|---|---|---|---|
| **Primitive Dark** | `--prim-obsidian` | `#0A0808` (`oklch(13.8% 0.008 25)`) | Page void, Preloader, Experience, Gallery, Footer slab |
| **Primitive Dark Elevated** | `--prim-obsidian-elevated` | `#0D0B0B` | Elevated flat card / bezel surface in Dark chapters |
| **Primitive Dark Hover** | `--prim-obsidian-hover` | `#161110` | Hover surface in Dark chapters |
| **Primitive Ember Dark** | `--prim-ember-dark` | `#1B100E` (`--skills-surface`) | Skills section ground matching `.pfx` 4:5 dark crimson 3D renders |
| **Primitive Light Paper** | `--prim-hero-alabaster` | `#FAF1EA` (`oklch(95.9% 0.012 49)`) | Warm Hero-Cream Alabaster light chapter background |
| **Primitive Light Matte** | `--prim-hero-stone` | `#EFE4DA` | Neutral inset UI stage for Selected Projects & Light cards |
| **Primitive Light Elevated** | `--prim-hero-card` | `#FFFFFF` | Crisp solid flat card fill on `#FAF1EA` Light chapters |
| **Primitive Light Hover** | `--prim-hero-stone-hover` | `#E7D8CB` | Subtle hover tint on `#FAF1EA` interactive rows/pills |
| **Primitive Light Ink** | `--prim-hero-espresso` | `#160D0B` (`>=16:1` vs `#FAF1EA`) | High-contrast primary foreground ink on Light chapters |
| **Primitive Hero Crimson** | `--prim-hero-crimson` | `#B71102` (`--accent-crimson`) | Progress fills, CTA primary fills, active border accents |
| **Primitive Hero Scarlet** | `--prim-hero-scarlet` | `#E41802` (`--accent-scarlet`) | `f-face` circle fill, hover underlines, active step rules |
| **Primitive Hero Ember** | `--prim-hero-ember` | `#EC4107` | High-energy ember accent & burn-edge highlights |
| **Primitive Hero Cream** | `--prim-hero-cream` | `#FFE0C6` | Warm eyebrow tint on dark (`rgba(255, 224, 198, 0.72)`) & dark hairlines |
| **Dynamic Theme Engine** | `--f-bg` | `#0A0808` <-> `#FAF1EA` <-> `#1B100E` | Live OKLab scroll-interpolated backdrop on `.f-page` / `body` |
| **Dynamic Theme Engine** | `--f-fg` | `#FFFFFF` <-> `#160D0B` | Clean perceptual-midpoint flip (never murky gray mid-transition) |
| **Dynamic Theme Engine** | `--f-fg2` | `oklch(from var(--f-fg) l c h / <0.62..0.92>)` | Secondary ink auto-stepped by JS engine until WCAG contrast `>= 4.5:1` |
| **Dynamic Theme Engine** | `--f-fg3` | `oklch(from var(--f-fg) l c h / 0.52)` | Tertiary micro-metadata ink (years, indices, hints) |
| **Dynamic Theme Engine** | `--f-rule` | `oklch(from var(--f-fg) l c h / 0.14)` | Crisp `1px` architectural divider hairline |
| **Dynamic Theme Engine** | `--f-card-bg` | Solid `#FFFFFF` (light) / `#0D0B0B` (dark) | Selected Project / Case Study card flat fill |
| **Dynamic Theme Engine** | `--f-stage-bg` | Solid `#EFE4DA` (light) / `#14100F` (dark) | Inner neutral mat around UI screenshots |
| **Dynamic Theme Engine** | `--f-inv` | `0.000` (dark) .. `1.000` (light) | Header contrast & SVG/logo inversion scalar |

**Deprecated Legacy Tokens to Delete:**
- `--project-card-bg-odd`, `--project-card-bg-even`
- `--project-stage-bg-odd`, `--project-stage-bg-even`
- `--funnel-horizon-glow`
- `--footer-card-glow`, `--footer-scrim`
- `--gallery-seam-from` (replaced by OKLab theme transition from `#1B100E` -> `#0A0808`)

---

## 3. Scroll-Driven OKLab Theme & Transition Engine

### 3.1 Core Engine (`src/lib/melon-theme.ts` + `src/components/ThemeBackdrop.tsx`)
Replicates `melon.studio`'s `module 88718` + `17811` / `56385` OKLab math with React lifecycle safety:

- **Fixed Backdrop Element (`<ThemeBackdrop />`):** Renders `<div className="f-page" aria-hidden="true" />` (`position: fixed; inset: 0; z-index: -1; background: var(--f-bg); pointer-events: none; visibility: hidden`). Becomes visible and toggles `html.f-solid` once scroll position crosses `firstTransitionStartY - 1px` (so Hero keeps its opaque `#0A0808` WebGL canvas underneath without interfering).
- **Section Registration Contract:** Any Home or Subpage section declares `data-tone-section="<dark|light|ember>"` (`dark` = `#0A0808`, `light` = `#FAF1EA`, `ember` = `#1B100E`).
- **Band Geometry & Timing (matching Melon parameters):**
  - Transition occurs at boundaries where adjacent `[data-tone-section]` tones differ (e.g., `#hero (dark) -> #about (light)`, `#projects (light) -> #experience (dark)`, `#experience (dark) -> #skills (ember)`, `#skills (ember) -> #gallery (dark)`).
  - Each boundary builds a transition band centered near `boundaryY - centre * viewportHeight` (`centre = 0.48`, `band = 0.60 * viewportHeight`, clamped safely on short sections).
  - Normalized progress `p` passes through cubic smoothstep + cosine ease (`0.5 - 0.5 * cos(pi * s)`) for silky acceleration/deceleration across scroll speed spikes.
- **OKLab Linear Color Morphing + WCAG Contrast Stepping:**
  - `rgb -> linear sRGB -> OKLab` interpolation (`from -> to`) ensures `#FAF1EA <-> #0A0808` and `#0A0808 <-> #1B100E` never clip through desaturated gray or muddy cyan.
  - `--f-fg` flips sharply when perceptual progress crosses `0.5` (always `#FFFFFF` or `#160D0B`).
  - `--f-fg2` opacity starts at base alpha (`0.68` on dark, `0.66` on light) and increments by `0.04` steps (`<= 0.96`) until relative luminance contrast `contrastRatio(fg2, currentBg) >= 4.5` (`aa: 4.5`), guaranteeing WCAG AA readability even mid-transition.
- **Responsive Layout Recalculation & Motion Safety:**
  - `ResizeObserver` on `document.body` and scroll-height listeners recompute section bands on lazy image load, accordion toggles (`SkillsSection`), or viewport resize.
  - Under `prefers-reduced-motion: reduce`, `html.motion-theme-live` is NOT added; each `[data-tone-section]` renders its own static background token (`var(--prim-hero-alabaster)` / `var(--prim-obsidian)` / `var(--prim-ember-dark)`), avoiding sudden full-screen color flashes while keeping crisp section contrast.

### 3.2 Complete Home Page Scroll Rhythm & Every Seam

```
[PreloaderOverlay] (#0A0808 Solid Obsidian, 5-column center-out wipe)
        │
        ▼
[HeroSection] (#hero — tone: "dark")
  - WebGL Wavy Glow Shader (Cinematic_Red-Orange_Glow_Gradient.png)
  - Vignette & edge darkening shifted into wavy-hero.js shader (zero CSS gradient!)
  - Bottom exit: 5-column stepped curtain (.hero-bg) painted in Warm Hero-Cream Alabaster (#FAF1EA)
    + optional solid alabaster opacity veil driven by --hero-fade (zero gradient)
        │  [Seam 1: Hero Dark -> Light Curtain + OKLab Lock-In]
        ▼
[AboutSection] (#about — tone: "light" #FAF1EA)
  - Solid #FAF1EA paper canvas, #160D0B espresso ink, 1px hairline separation
  - Inline Melon f-face circular Hero-Scarlet (#E41802) portrait badge inside lead statement
  - Scrubbed word reveal (.about-reveal-word opacity 0.2 -> 1.0)
  - 3-column borderless tabular metric strip
        │  [Seam 2: Continuous Light Paper + 1px --f-rule architectural divider]
        ▼
[SelectedProjectsSection] (#projects — tone: "light" #FAF1EA)
  - Sticky-stacking Deck of 9 Flat Minimal Cards (#FFFFFF fill + 1px hairline + #EFE4DA neutral stage)
  - Zero gradient cells; subtle elevation + scale(0.94) stack progression
  - Frosted solid Obsidian cursor pill (`View Case Study`)
        │  [Seam 3: OKLab Smooth Transition #FAF1EA Light -> #0A0808 Obsidian]
        ▼
[ExperienceAchievementsSection] (#experience — tone: "dark" #0A0808)
  - 3-col editorial list, Crimson (#B71102) hairline accents, directional .hb-fill row sweeps
  - Floating cursor preview photo frame (1px warm cream hairline)
        │  [Seam 4: OKLab Warm Shift #0A0808 Obsidian -> #1B100E Ember Dark]
        ▼
[SkillsSection] (#skills — tone: "ember" #1B100E)
  - Replaces previous .exp-exit-bg abrupt wipe with seamless OKLab shift + top 1px hairline
  - Preserves sticky 4:5 .pfx WebGL ember burn-through on the 6 dark 3D sculptural renders
  - Liquid SVG displacement reveals + accordion focus states
        │  [Seam 5: OKLab Cool-Back #1B100E -> #0A0808 Obsidian (Deletes .gallery-top-seam gradient!)]
        ▼
[GallerySection] (#gallery — tone: "dark" #0A0808)
  - 3D Helix canvas + zero-gradient stepped blur masks (opacity mask-image only, zero paint fills)
  - Lightbox in crisp #0A0808 Obsidian + 1px cream hairline chrome
        │  [Seam 6: Sticky Curtain Reveal onto Hero Shader Footer Slab]
        ▼
[PortfolioFooter] (#0A0808 Slab + looping Hero Wavy Video, solid scrims only)
```

### 3.3 Adaptive Fixed Header (`HeroHeader.tsx` + `.topbar`)
- Transitions from the current hero-only `<header data-hero-header>` to a **fixed top navigation shell (`position: fixed; inset-block-start: 0;`)**:
  - **At `scrollY = 0` (Over Hero):** Transparent background, `#FFFFFF` ink, crisp white `BrandMark`, `Contact` Obsidian CTA pill with subtle cream hairline.
  - **When `html.f-solid` activates (Scrolled past Hero):** Applies smooth `background-color: var(--f-bg)`, `color: var(--f-fg)`, and `border-bottom: 1px solid var(--f-rule)` (transitioned cleanly over `0.24s cubic-bezier(0.22, 1, 0.36, 1)` — **no CSS linear-gradient bottom tails**).
  - **Light Chapters (`#about`, `#projects`):** Ink becomes Deep Espresso (`#160D0B`), CTA becomes Hero Crimson (`#B71102`) with `#FFFFFF` label, active anchor indicator shifts to Hero Scarlet (`#E41802`).
  - **Dark Chapters (`#experience`, `#skills`, `#gallery`):** Ink stays `#FFFFFF`, CTA shifts to crisp `#FFFFFF` border / `#161110` fill or Crimson accent.
  - **Mobile Drawer:** Preserves existing fullscreen `.mobile-drawer` with `1px` hairlines and zero backdrop gradient clutter.

### 3.4 Route Transitions (`src/components/PageTransitionCurtain.tsx`)
Navigating between `/`, `/projects/:id`, `/experience/:id`, and `/contact` triggers a minimal lightweight GPU opacity/transform settle (`0.32s cubic-bezier(0.18, 0.66, 0.18, 1)` under `prefers-reduced-motion: no-preference`; instant under `reduce`) matching initial page tone so subpage transitions never flash white before painting.

---

## 4. Selected Projects Minimal Flat Card Redesign

**Files:** `src/styles/tokens.css`, `src/index.css`, `src/components/ProjectDeck.tsx`, `src/components/ProjectMediaFrame.tsx` (new), `src/components/ProjectCursorBubble.tsx`

### 4.1 Removal of Gradient Cells
- Strip `background-image: var(--project-card-bg-*)` from `.wkc-in` and `.wkc-img`.
- Strip all inline radial gradients from `.wkc-in--frameless` (`index.css:777-798`).
- Strip `--project-stage-bg-*` from `CaseStudyStageFigure` and `ProjectUTrack`.
- Replace `.project-cursor` and `.gallery-cursor` radial-gradients with a flat solid pill (`background: #160D0B; color: #FFFFFF; border: 1px solid rgba(255, 224, 198, 0.22);`) accented by a `6px` Hero Scarlet (`#E41802`) live dot.

### 4.2 Clean Editorial Flat Card Specification
- **Outer Container (`.wkc-in`):**
  - Solid `background-color: var(--f-card-bg)` (`#FFFFFF` on `#FAF1EA` section surface)
  - Crisp architectural border `1px solid var(--f-rule)`
  - Corner radius `14px`, internal padding `clamp(20px, 2.2vw, 32px)`
  - Desktop 2-column grid: `grid-template-columns: minmax(280px, 0.42fr) 0.58fr; gap: clamp(20px, 2.4vw, 36px);`
  - Hover affordance: Zero glow blobs! Subtle `border-color` shift toward `--prim-hero-crimson` (`#B71102`) + CTA underline swipe + arrow translate `(3px, -3px)`.
- **Left Editorial Metadata Column:**
  - Top row: Monospace-style tabular index (`01 / 09` in `Archivo` `tabular-nums`, `--f-fg3`) + compact domain category (`--f-fg2`).
  - Title: Clean `clamp(1.65rem, 2.5vw, 2.35rem)` `font-weight: 700`, tracking `-0.03em`, `--f-fg`.
  - Outcome summary: Single 2–3 line crisp engineering outcome in `--f-fg2`.
  - Tech Stack Strip: Maximum 3–4 flat warm-stone pills (`background: #EFE4DA`, `color: #160D0B`, `border: 1px solid rgba(22, 13, 11, 0.10)`, `font-size: 12px`).
  - Bottom action cue: `Case Study` + `ArrowDiagonalIcon` with animated Crimson underline.
- **Right Neutral Media Stage (`.wkc-img` via `<ProjectMediaFrame />`):**
  - Solid Warm-Stone matte container (`background-color: var(--f-stage-bg)` -> `#EFE4DA`) with `border: 1px solid rgba(22, 13, 11, 0.08)` and `border-radius: 10px`.
  - Uniform inner padding (`clamp(14px, 1.8vw, 26px)`) and centered `aspect-ratio: 16 / 10` containment so wide web dashboards, tall mobile flows (`Margaura`, `Sentinel`), and split-pane desktop UIs (`Klyro`, `Kalasalingam Radio`) align on an identical visual baseline without aspect clipping or mismatched poster glow.

---

## 5. Visual Asset Design Specifications & Manifest

### 5.1 Newly Designed / Processed Assets
1. **`public/assets/about-face-badge.png` (512x512 RGBA PNG — Melon `f-face` Circular Portrait Badge)**
   - **Source & Generation Method:** Deterministic centered tight portrait crop derived directly from `public/assets/portrait-hero.png` (preserves 100% authentic likeness and original amber/crimson Hero rim lighting, no AI facial regeneration distortion), centered faces-up inside a circular aperture.
   - **Styling in `AboutSection.tsx` (`.f-face`):**
     - Inline badge rendered inside the opening editorial statement (`width: 1.22em; height: 1.22em; border-radius: 9999px; background: var(--prim-hero-scarlet); border: 1.5px solid rgba(22, 13, 11, 0.14);`).
     - Subtle vertical parallax / scale settle (`0.85 -> 1.0`) synchronized with `.about-reveal-word`, or instant full visibility under `prefers-reduced-motion: reduce`.
2. **Custom Vector Component (`src/components/BrandMark.tsx`)**
   - Clean geometric SVG monogram (`VS` monogram inside `28x28` architectural hairline bounding box) inheriting `currentColor` + tiny `5px` Hero Scarlet (`#E41802`) focal node so the logo adapts cleanly in Header, Preloader, and Compact/Full Footer across Dark and Light surfaces.
3. **Uniform Screenshot Wrapper (`src/components/ProjectMediaFrame.tsx`)**
   - Minimalist architectural SVG/CSS framing supporting `browser` (subtle `1px` window chrome bar with 3 muted dots + flat frame), `mobile` (sleek neutral dark-charcoal/aluminum bezel flanking vertical mobile UIs like `margaura-nav.png` and `sentinel-dashboard.png`), and `clean` (crisp rounded `8px` elevation matte) — zero gradients, `1px` structural stroke only.

### 5.2 Curated Lead Cover Mapping for the 9 Selected Projects
Inspecting `public/assets/projects/` revealed cleaner authentic product captures already in the repo that eliminate poster/banner clutter on Selected Project cards (while preserving full screenshot galleries inside `/projects/:id`):

| # | Project ID | Current Card Cover | Updated Minimal Card Cover & Frame Mode | Rationale |
|---|---|---|---|---|
| 01 | `incident-response` (Aurora SRE) | `aurora-sre-hero.png` (dark promo banner) | `incident-response-live.png` (`browser` frame) | Crisp light-mode distributed mesh dashboard already exists; fits Light Warm-Stone stage natively |
| 02 | `aprixia` | `aprixia-dashboard.png` | `aprixia-dashboard.png` (`browser` frame) | Crisp bright clinical UI fits Light Warm-Stone stage cleanly |
| 03 | `sentinel-forensics` | `sentinel-hero.png` (light blue showcase) | `sentinel-dashboard.png` (`mobile` studio frame on `#EFE4DA`) | Removes outer light-blue promo margin; presents authentic app screen cleanly inside Warm-Stone mat |
| 04 | `klyro` | `klyro-welcome.png` | `klyro-welcome.png` (`clean` dark window inside `#EFE4DA` bezel) | Sharp crisp desktop app UI clearly framed inside the neutral Warm-Stone mat |
| 05 | `margaura` | `margaura-nav.png` | `margaura-nav.png` (`mobile` studio frame on `#EFE4DA`) | Vertical mobile map framed cleanly in matched aspect without awkward letterbox |
| 06 | `pulse` | `pulse-hero.png` | `pulse-hero.png` (`clean` full frame, warm parchment match) | Neutral cream multi-device UI matches `#FAF1EA` Warm Alabaster seamlessly |
| 07 | `netfuse` | `netfuse-hero.png` | `netfuse-hero.png` (`clean` rounded matte frame) | Cool neutral 3D hand mockup sits cleanly inside subtle Warm-Stone hairline border |
| 08 | `kicks` | `kicks-hero.png` ("WON ₹7,000" prize poster) | `kicks-editorial.png` (`browser` / `clean` frame) | Replaces loud trophy banner with pure minimalist sneaker storefront design showcase |
| 09 | `kalasalingam-radio` | `radio-hero.png` (font/swatch sheet) | `radio-website-mockup.png` (`clean` matte frame, keeping full site mockup) | Replaces color swatch guide with actual full website & broadcast schedule showcase |

### 5.3 Unchanged Harmonized Assets
- **`Skills` (`public/assets/skills/*.webp`):** Retain all 6 dark/crimson 4:5 sculptural posters (`languages.webp`, `backend.webp`, `ai-ml.webp`, `frontend-motion.webp`, `databases-devops.webp`, `security-iot.webp`) since `#skills` remains on Ember Dark (`#1B100E`).
- **`Experience` (`public/assets/experience/**/*.jpg`):** Retain all dark/ember achievement & phase visuals since `#experience` remains on Obsidian (`#0A0808`).

---

## 6. Subpage Parity & Global Zero-Gradient Refactor

Every subpage adopts `<ThemeBackdrop />`, adaptive fixed `HeroHeader`, Solid Flat Surfaces, and Melon OKLab section transitions:

1. **`/projects/:id` (`src/pages/ProjectDetailPage.tsx` + `CaseStudyMedia.tsx` + `src/data/portfolio.ts`):**
   - Band 1 (`dark` `#0A0808`): Case Study Hero Title, Role, Year, Live/Repo pills, and concise engineering abstract.
   - Band 2 (`light` `#FAF1EA`): Case Study Media Gallery & `CaseStudyStageFigure` refactored to use `<ProjectMediaFrame />` + flat solid `#EFE4DA` stage (`stageBg` radial/linear gradient props completely removed from `CaseStudyMedia.tsx` and `portfolio.ts:960-961`).
   - Band 3 (`dark` `#0A0808`): Architecture Highlights, Verification Notes, Next Project Prev/Next navigation cards.
   - Band 4 (`footer`): Compact Obsidian Footer.
2. **`/experience/:id` & `/experience` (`src/pages/ExperienceDetailPage.tsx`):**
   - Band 1 (`dark` `#0A0808`): Role Hero & Key Achievements Header.
   - Band 2 (`light` `#FAF1EA`): 4-Phase Interactive Chronological Timeline cards on flat `#FFFFFF` / `1px` hairline surfaces + Warm-Stone media frames.
   - Band 3 (`dark` `#0A0808`): Leadership Pillars & Cross-Nav links + Compact Footer.
3. **`/contact` (`src/pages/ContactPage.tsx` + `ContactFunnelStage.tsx` + `ProjectUTrack.tsx`):**
   - Band 1 (`dark` `#0A0808`): Header & Direct Intro.
   - Band 2 (`light` `#FAF1EA`): 4-Step Interactive Contact Funnel (`ContactFunnelStage.tsx`) — replace `--funnel-horizon-glow` and `.contact-card-avatar` radial gradients with clean flat `#FFFFFF` / `#EFE4DA` cards, Crimson (`#B71102`) step progress bar, and crisp `1px` borders.
   - Band 3 (`dark` `#0A0808`): Concave `ProjectUTrack` showcase — replace `bg-gradient-to-t` (`ProjectUTrack.tsx:328`) and `.ucurve-card-surface` stage gradients with a flat translucent Obsidian bar (`bg-[#0A0808]/92 border-t border-[#FFE0C6]/14`) and solid `#0D0B0B` surfaces.

**Complete Legacy CSS Gradient Audit Checklist:**
- `src/index.css`:
  - `.hero-vignette` -> remove CSS linear/radial gradients; apply subtle edge shading inside `wavy-hero.js` fragment shader (`FS_PRESENT` / composite pass).
  - `.obsidian-cta::before` -> solid Crimson/Obsidian fill + hover `.hb-fill` transform wipe (zero radial gradient).
  - `.contact-card-avatar` -> solid `#B71102` + `1px` cream hairline.
  - `.wkc-in`, `.wkc-img`, `.wkc-in--frameless` -> flat `#FFFFFF` & `#EFE4DA` solids + `1px` hairline.
  - `.project-cursor`, `.gallery-cursor` -> flat `#160D0B` solid pills with `1px` rim + Scarlet dot.
  - `.funnel-shell`, `.ucurve-card-surface` -> flat solid tokenized fills.
  - `.footer-scrim`, `.footer-card-glow` -> solid `#0A0808` alpha scrim (`rgba(10, 8, 8, 0.72)`) and flat bordered card (`#0D0B0B`).
  - `.gallery-top-seam` -> **deleted** (replaced by smooth OKLab scroll morph `#1B100E -> #0A0808`).
  - Note: Pure CSS `mask-image: linear-gradient(...)` used strictly as an alpha feather for typography wordmark/blur edge compositing (zero visible paint gradient fill) may remain only where no surface color gradient is painted, or be replaced if unnecessary.

---

## 7. Performance, Accessibility & Verification Plan

### 7.1 Performance & Accessibility Guardrails
- **WCAG Contrast Automation:** OKLab engine verifies `contrast >= 4.5:1` for `--f-fg2` and `>= 12:1` for `--f-fg` at both endpoints (`#FAF1EA` / `#160D0B` and `#0A0808` / `#FFFFFF`) and mid-band steps.
- **GPU-Only Animation:** Backdrop `--f-bg` paints only onto fixed single layer `.f-page`; cards animate only `transform` / `opacity`; curtains translate/scale inside `overflow: clip`.
- **`prefers-reduced-motion: reduce`:** Disables scrubbed ScrollTrigger transitions, continuous `.f-face` entrance scale, stepped curtain translations (switches to `0.2s` opacity crossfade), and continuous Hero/Helix motion; statically paints `[data-tone-section]` surfaces cleanly.

### 7.2 Automated & Visual Verification Gates
1. **Static Audit:** Zero `linear-gradient|radial-gradient|conic-gradient|bg-gradient-` background paint rules across `src/` (`python` regex gate).
2. **Build & Typecheck:** `npm run build` (`tsc -b && vite build`) passes cleanly with zero TypeScript errors.
3. **Browser E2E & Visual Matrix (Playwright / Headless Chromium against `npm run preview`):**
   - Desktop (`1440x900`) & Mobile (`390x844`) captures at every Home chapter (`#hero`, `Hero->About` seam, `#about` Light, `#projects` Light cards, `Projects->Experience` OKLab transition, `#experience` Dark, `Experience->Skills` OKLab ember shift, `#skills`, `#gallery` Dark, `#footer`).
   - Verify live computed styles (`--f-bg`, `--f-fg`, `contrastRatio >= 4.5`, `html.f-solid`, zero `radial-gradient` / `linear-gradient` on `.wkc-in` / `.wkc-img`).
   - Verify subpages (`/projects/incident-response`, `/projects/kicks`, `/experience/kare-acm-portals`, `/contact`) under scroll and zero console errors / zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Verify `prefers-reduced-motion: reduce` emulation renders static high-contrast sections immediately with preloader bypassed.
