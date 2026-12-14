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
