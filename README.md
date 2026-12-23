# Venkata Sai Portfolio

Personal engineering portfolio for Ponaka Venkata Sai — built with React 19, Vite, Tailwind CSS v4, TypeScript, Lenis smooth scrolling, GSAP ScrollTrigger, and WebGL2 shaders.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Navigation Bar Specification (Locked)

All header and navigation updates MUST strictly follow these rules across every route and future edit:

1. **Zero Background & Zero Border on `.topbar`:**
   - Never add a solid fill, gradient, backdrop blur, box-shadow, or bottom hairline border behind `.topbar` (`background-color: transparent` at all scroll positions).
   - Contrast across dark (`#0A0808` / `#1B100E`) and light (`#FAF1EA`) sections is handled purely by adaptive ink tokens (`--f-fg`, `--nav-link-color`, `--nav-link-hover-color`) driven by `src/lib/melon-theme.ts`.
   - Keep `pointer-events: none` on `.topbar` and `pointer-events: auto` on `.topbar-inner > *` so empty header space never blocks page interactions.
2. **Zero Nav-Item Underline, Highlight, or Halation:**
   - Never add active-state underlines, borders, glows, or halation (`::after` bars, background pills, or text shadows) to nav items (`About`, `Projects`, `Experience`, `Skills`, `Gallery`).
   - Current-section semantics are conveyed strictly via `aria-current` without visual underlines; hover interactivity stays exclusively in `.chr-hover` (`KineticNavLink`).
3. **Preserved Nav Items, Positions & Typography Scale:**
   - Do not alter the 5 primary nav items, their 3-column centered grid positions (`Venkata Sai.` left, nav centered, `Contact` CTA right), or the `.chr-hover` character-roll hover/entry animations.
   - Desktop nav items match `melon.studio`'s `.topbar__nav` typographic scale (`1.0625rem` / `1.125rem` [`18px`], `font-weight: 400`, `tracking-[-0.01em]`).
4. **Melon Studio Scroll Hide & Reappear Behavior (`src/lib/use-topbar-scroll.ts`):**
   - Mirrors `melon.studio`'s `f-nav` GSAP ScrollTrigger controller (`topZonePx: 80`, `downThresholdPx: 4`, `upThresholdPx: 24`, `durationSec: 0.3`, `ease: 'power1.out'`):
     - Always visible within the top `80px` of the document.
     - Slides cleanly upward above the viewport (`y <= -96px`) when scrolling down past `80px`.
     - Slides cleanly back into view (`y: 0`) when scrolling up by at least `24px`, or when focus enters the header (`focusin`), or while the mobile navigation drawer is open.
     - Remains stationary under `prefers-reduced-motion: reduce`.
5. **Subpage Header Consistency:**
   - **Selected Projects (`/projects/:id`):** Fixed, backgroundless floating header containing **only** `Venkata Sai.` (left) and `Back to Projects` (right), rendered outside `[data-tone-section]` so `--f-fg` adapts cleanly across Dark/Light/Dark bands and governed by `useTopbarScroll` (disappears on scroll down, returns on scroll up).
   - **Contact (`/contact`):** Remains stationary (no scroll hide/disappear) with its 3-zone positions unchanged, while `Back to Home` matches `Back to Projects` typography (`text-[1.0625rem] font-semibold tracking-[-0.015em] text-[var(--f-fg)] md:text-[1.125rem]`).
