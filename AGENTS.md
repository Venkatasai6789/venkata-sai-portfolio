# Portfolio Design System & Engineering Rules

Mandatory style and motion constraints for `Venkata_Sai_Portfolio`. Apply these rules to every new component, refactor, token update, and animation pass.

## 1. Zero-Gradient Rule (Locked Portfolio-Wide)

- **Avoid CSS gradient styling across the portfolio.** Do NOT use `linear-gradient(...)`, `radial-gradient(...)`, `conic-gradient(...)`, or Tailwind `bg-gradient-*` classes on backgrounds, preloader overlays, curtain transitions, buttons, cards, progress bars, or UI accents.
- Always use **flat, solid tokenized fills** combined with sharp `1px` architectural hairlines (`rgba(255, 224, 198, ...)` / `--border-subtle`) and masked typography motion for depth and separation.
- Atmospheric light depth is provided exclusively by the Hero WebGL shader canvas (`src/lib/wavy-hero.js` / `Cinematic_Red-Orange_Glow_Gradient.png`) and typography hierarchy — never duplicate gradient paint in UI CSS.
- Note: Legacy gradient tokens or rules that predate this lock (`tokens.css` project/funnel/footer glows, `index.css` scrollbar/grid gradients, `ProjectUTrack.tsx`, `portfolio.ts`) must not be propagated to new code and should be replaced with solid tokens whenever those modules are refactored.

## 2. Locked Palette & Surface Hierarchy

Derived from `src/styles/tokens.css`:

- **Primary Surface & About-Section Black:** `#0A0808` (`--about-surface` / `--surface-page`) — used for page surfaces, the Preloader background (`--preloader-bg`), and 5-column stepped curtain exits (`--hero-exit-wipe-bg`, `--preloader-curtain`). Do NOT tint preloader or curtain panels with red gradients or translucent crimson washes.
- **Elevated Dark Surfaces:** `#0D0B0B` (`--surface-elevated`), `#161110` (`--surface-elevated-hover`).
- **Hero-Derived Accent Solids (Flat Only):**
  - `--prim-hero-crimson`: `#B71102` (solid horizontal progress bars, highlight blocks, Experience/Skills fills)
  - `--prim-hero-scarlet`: `#E41802` (structural accents / editorial marks; avoid covering full-viewport curtains with bright flat red sheets)
  - `--prim-hero-cream`: `#FFE0C6` (`--about-eyebrow-ink` at `0.72` alpha; subtle `0.08` alpha hairline tracks like `--preloader-bar-track`)
- **Typography Ink:** `#FFFFFF` (`--ink-primary`), `rgba(255, 255, 255, 0.88)` (`--ink-secondary`), `rgba(255, 224, 198, 0.72)` (`--about-eyebrow-ink`).

## 3. Typography

- **Single Font Family:** `'Archivo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (`400`–`900`). Do NOT introduce monospace system fallbacks, secondary serifs, or decorative web fonts.
- Use `font-variant-numeric: tabular-nums` on counters (`000%`–`100%`), timestamps (`©2026`), and metrics.
- Keep headers and preloader corner zones quiet and minimal — no telemetry checklists, dot indicators, or unnecessary eyebrow labels in the top-right preloader slot.

## 4. Motion & Outro Architecture

- **Preloader Outro:** Stepped 5-column symmetric center-out reveal (`[2]` -> `[1,3]` -> `[0,4]`) using About-section solid Obsidian (`#0A0808`) panels paired with Melon Studio's `hesitate` curve (`cubic-bezier(0.65, 0.01, 0.05, 0.99)`) and `reveal` curve (`cubic-bezier(0.18, 0.66, 0.18, 1)`).
- Always pair every animated overlay with `prefers-reduced-motion: reduce` fallbacks (opacity crossfade, zero curtain translation, zero continuous idle animation).
- Animate GPU-composited properties (`transform`, `opacity`, `clip-path`) cleanly inside `overflow: clip` masks.
- Never apply overlapping GSAP ScrollTrigger `scale` reveals and continuous `scrub` or CSS `:hover` `transform` animations to the same DOM wrapper — isolate reveal (`containerRef`), scroll parallax (`parallaxRef`), and subtle GPU `:hover` zoom (`.cs-hover-zoom`) onto dedicated child wrappers so images never pop outwards or inwards mid-scroll.

## 5. Borderless, Shadowless Media & Flat Obsidian CTA Rule (Locked Portfolio-Wide)

- **Zero border strokes and zero drop shadows on cards, images, and CTAs.** Follow the Hero `"Let's Talk"`, `"Download Resume"`, and `"Contact"` controls: `border: 0`, `box-shadow: none`, clean black/obsidian fills (`#0D0B0B` / `#161110` on dark surfaces, `#FFFFFF` on `#FAF1EA` light surfaces), and kinetic label/icon rolls on hover — never paint red hover fills (`--prim-hero-crimson`) or heavy elevation shadows over buttons or project cards.
- **Fit every image flush edge-to-edge inside its aspect container.** Never leave empty matte container padding (`p-*`) or `object-contain` bars exposed around UI, hardware, or mobile screenshots — match container aspect ratios cleanly (including flush `3-column` horizontal spreads for vertical `mobile-trio` screens) so zero empty frame shows around any image.
- Keep Selected Projects and Explore cards clean without redundant bottom `"Case study ↗"` direction cues (relying on the card link and hover cursor bubble). Reserve `1px` hairline rules (`--f-rule`) strictly for typographic section dividers, metadata tables, and nav/list structural separators — never wrap media blocks in outline strokes.

## 6. Navigation Bar Architecture (Locked Portfolio-Wide)

- **Zero background & zero underline/halation on `.topbar`:** Never add a solid fill, gradient, backdrop blur, shadow, or bottom border behind `.topbar` (`background-color: transparent` at all scroll positions), and never add active-item underlines, glows, or halation (`::after` bars or highlight pills) to navigation items (`About`, `Projects`, `Experience`, `Skills`, `Gallery`).
- **Preserve items, positions & `.chr-hover` roll animation:** Keep the 5 nav items, the 3-column grid positions (`Venkata Sai.` left, nav centered, `Contact` CTA right), and the `KineticNavLink` character-roll animations unchanged; render desktop nav links at `melon.studio`'s `1.125rem` (`18px`) scale (`text-[1.0625rem] font-normal tracking-[-0.01em] lg:text-[1.125rem]`).
- **Scroll hide/reappear parity (`src/lib/use-topbar-scroll.ts`):** Home and Selected Projects Case Study headers must slide out on downward scroll (`> 80px`, `delta >= 4px`) and return on upward scroll (`delta <= -24px`) via `f-nav` (`0.3s`, `power1.out`), adapting ink via `--f-fg` with zero background. Selected Projects renders **only** `Venkata Sai.` (left) and `Back to Projects` (right) outside `[data-tone-section]`. Contact page header remains stationary (no scroll hide) with `Back to Home` matching `Back to Projects` typography (`text-[1.0625rem] font-semibold tracking-[-0.015em] text-[var(--f-fg)] md:text-[1.125rem]`). See [README.md](./README.md) for full lock details.
