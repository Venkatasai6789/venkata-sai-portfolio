import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * OKLab scroll-driven Dark <-> Light <-> Ember theme engine replicated from
 * melon.studio (module 88718 + 17811/56385), tuned to the Hero shader palette
 * and synchronized with Lenis + GSAP ScrollTrigger.
 */

export type ToneKind = 'dark' | 'light' | 'ember';

interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

interface OklabTuple {
  L: number;
  a: number;
  b: number;
}

interface TonePaletteSpec {
  bg: RgbTuple;
  bgLab: OklabTuple;
  fg: RgbTuple;
  fgBaseAlpha: number;
  fg3Alpha: number;
  ruleAlpha: number;
  cardBg: RgbTuple;
  cardLab: OklabTuple;
  stageBg: RgbTuple;
  stageLab: OklabTuple;
  chipBg: RgbTuple;
  chipLab: OklabTuple;
  chipAlpha: number;
  chipInk: RgbTuple;
  inv: number;
}

interface TransitionBand {
  fromY: number;
  toY: number;
  fromTone: ToneKind;
  toTone: ToneKind;
}

const DESKTOP_BAND_CONFIG = {
  band: 0.96,
  centre: 0.48,
  pace: 0.05,
  aa: 4.5,
};

const PHONE_BAND_CONFIG = {
  band: 1.0,
  centre: 0.48,
  pace: 0.04,
  aa: 4.5,
};

function srgbToLinear(c: number): number {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  const encoded =
    clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(255, encoded * 255)));
}

function rgbToOklab(rgb: RgbTuple): OklabTuple {
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);

  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

function oklabToRgb(lab: OklabTuple): RgbTuple {
  const l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
  const m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
  const s_ = lab.L - 0.0894841775 * lab.a - 1.291485548 * lab.b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return {
    r: linearToSrgb(r),
    g: linearToSrgb(g),
    b: linearToSrgb(b),
  };
}

function mixOklab(fromLab: OklabTuple, toLab: OklabTuple, t: number): RgbTuple {
  return oklabToRgb({
    L: fromLab.L + (toLab.L - fromLab.L) * t,
    a: fromLab.a + (toLab.a - fromLab.a) * t,
    b: fromLab.b + (toLab.b - fromLab.b) * t,
  });
}

function relativeLuminance(rgb: RgbTuple): number {
  return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
}

function contrastRatio(fg: RgbTuple, bg: RgbTuple, alpha = 1): number {
  const blended: RgbTuple =
    alpha >= 0.999
      ? fg
      : {
          r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
          g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
          b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
        };
  const l1 = relativeLuminance(blended);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function makeToneSpec(
  bg: RgbTuple,
  fg: RgbTuple,
  cardBg: RgbTuple,
  stageBg: RgbTuple,
  chipBg: RgbTuple,
  chipAlpha: number,
  chipInk: RgbTuple,
  inv: number,
): TonePaletteSpec {
  return {
    bg,
    bgLab: rgbToOklab(bg),
    fg,
    fgBaseAlpha: 0.72,
    fg3Alpha: 0.56,
    ruleAlpha: 0.14,
    cardBg,
    cardLab: rgbToOklab(cardBg),
    stageBg,
    stageLab: rgbToOklab(stageBg),
    chipBg,
    chipLab: rgbToOklab(chipBg),
    chipAlpha,
    chipInk,
    inv,
  };
}

const TONE_PALETTES: Record<ToneKind, TonePaletteSpec> = {
  // #0A0808 Obsidian
  dark: makeToneSpec(
    { r: 10, g: 8, b: 8 },
    { r: 255, g: 255, b: 255 },
    { r: 19, g: 15, b: 14 },
    { r: 20, g: 16, b: 15 },
    { r: 255, g: 224, b: 198 },
    0.085,
    { r: 255, g: 255, b: 255 },
    0,
  ),
  // #FAF1EA Warm Hero-Cream Alabaster + #160D0B Deep Espresso + #FFFFFF Cards + #EFE4DA Stone Matte
  light: makeToneSpec(
    { r: 250, g: 241, b: 234 },
    { r: 22, g: 13, b: 11 },
    { r: 255, g: 255, b: 255 },
    { r: 239, g: 228, b: 218 },
    { r: 239, g: 228, b: 218 },
    1,
    { r: 22, g: 13, b: 11 },
    1,
  ),
  // Unified #0A0808 Obsidian for Skills + Gallery (Zero Reddish Wash)
  ember: makeToneSpec(
    { r: 10, g: 8, b: 8 },
    { r: 255, g: 255, b: 255 },
    { r: 19, g: 15, b: 14 },
    { r: 20, g: 16, b: 15 },
    { r: 255, g: 224, b: 198 },
    0.085,
    { r: 255, g: 255, b: 255 },
    0,
  ),
};

function formatRgb(rgb: RgbTuple): string {
  return `rgb(${rgb.r} ${rgb.g} ${rgb.b})`;
}

function formatRgba(rgb: RgbTuple, alpha: number): string {
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
}

function melonEase(rawU: number, isPhone: boolean): number {
  const cfg = isPhone ? PHONE_BAND_CONFIG : DESKTOP_BAND_CONFIG;
  const clamped = Math.max(0, Math.min(1, rawU));
  const span = Math.max(0.01, 1 - 2 * cfg.pace);
  const paced = Math.max(0, Math.min(1, (clamped - cfg.pace) / span));
  const shaped = isPhone ? paced : paced * paced * (3 - 2 * paced);
  return 0.5 - 0.5 * Math.cos(Math.PI * shaped);
}

export interface MountMelonThemeOptions {
  onSolidChange?: (isSolid: boolean) => void;
}

export function mountMelonThemeEngine(options: MountMelonThemeOptions = {}): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const rootEl = document.documentElement;
  const bodyEl = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pageBackdrop = document.querySelector<HTMLElement>('.f-page');

  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('[data-tone-section]'),
  );
  if (!sections.length) {
    return () => {};
  }

  const readSectionTone = (el: HTMLElement): ToneKind => {
    const raw = el.dataset.toneSection;
    if (raw === 'light' || raw === 'ember' || raw === 'dark') return raw;
    return 'dark';
  };

  // Under prefers-reduced-motion: no continuous backdrop interpolation, only crisp instant header tone matching at top y=36px
  if (reducedMotion || !pageBackdrop) {
    rootEl.classList.remove('motion-theme-live');
    if (pageBackdrop) pageBackdrop.style.visibility = 'hidden';

    let lastReducedSolid: boolean | null = null;
    const syncStaticTopbar = () => {
      const heroEl = document.getElementById('hero');
      const headerProbeY = 36;
      let activeTone: ToneKind = readSectionTone(sections[0]);

      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= headerProbeY && rect.bottom > headerProbeY) {
          activeTone = readSectionTone(sec);
          break;
        }
      }

      const spec = TONE_PALETTES[activeTone];
      rootEl.style.setProperty('--f-bg', formatRgb(spec.bg));
      rootEl.style.setProperty('--f-fg', formatRgb(spec.fg));
      rootEl.style.setProperty('--f-fg2', formatRgba(spec.fg, spec.fgBaseAlpha));
      rootEl.style.setProperty('--f-fg3', formatRgba(spec.fg, spec.fg3Alpha));
      rootEl.style.setProperty('--f-rule', formatRgba(spec.fg, spec.ruleAlpha));

      const heroRect = heroEl?.getBoundingClientRect();
      const pastHero = !heroRect || heroRect.bottom <= 68;
      if (pastHero !== lastReducedSolid) {
        lastReducedSolid = pastHero;
        rootEl.classList.toggle('f-solid', pastHero);
        options.onSolidChange?.(pastHero);
      }
    };

    syncStaticTopbar();
    window.addEventListener('scroll', syncStaticTopbar, { passive: true });
    window.addEventListener('resize', syncStaticTopbar, { passive: true });

    return () => {
      window.removeEventListener('scroll', syncStaticTopbar);
      window.removeEventListener('resize', syncStaticTopbar);
      rootEl.classList.remove('f-solid');
      for (const prop of ['--f-bg', '--f-fg', '--f-fg2', '--f-fg3', '--f-rule']) {
        rootEl.style.removeProperty(prop);
      }
    };
  }

  let bands: TransitionBand[] = [];
  let initialTone: ToneKind = readSectionTone(sections[0]);
  let solidThresholdY = 0;
  let rafId = 0;
  let lastSolid: boolean | null = null;
  let lastFooterExposed: boolean | null = null;
  let lastEdgeFg = '';
  let lastPageVisible: boolean | null = null;
  let lastBgCss = '';
  let lastFgCss = '';
  let lastFg2Css = '';
  let lastFg3Css = '';
  let lastRuleCss = '';
  let lastRootTone: ToneKind | null = null;
  let toneTrigger: ScrollTrigger | null = null;

  // Cached DOM references & document geometry to eliminate per-frame getBoundingClientRect thrashing
  let heroEl: HTMLElement | null = document.getElementById('hero');
  let aboutEl: HTMLElement | null = document.getElementById('about');
  let topbarEl: HTMLElement | null = document.querySelector<HTMLElement>('.topbar');
  let upperCurtain: HTMLElement | null = document.querySelector<HTMLElement>('.upper-curtain-wrapper');
  let upperBottomDoc = Number.POSITIVE_INFINITY;
  let footerShell: HTMLElement | null = document.querySelector<HTMLElement>('footer.footer-shell');
  let footerTopDoc = Number.POSITIVE_INFINITY;
  let footerBottomDoc = Number.NEGATIVE_INFINITY;
  let expEl: HTMLElement | null = document.getElementById('experience');
  let expOuterCol: HTMLElement | null = expEl?.querySelector<HTMLElement>('.exp-bg > [data-item-1]') ?? null;
  let expTopDoc = Number.POSITIVE_INFINITY;
  let expBottomDoc = Number.NEGATIVE_INFINITY;
  let achEl: HTMLElement | null = document.getElementById('achievements');
  let skillsEl: HTMLElement | null = document.getElementById('skills');
  let skillsOuterCol: HTMLElement | null = skillsEl?.querySelector<HTMLElement>('.skills-bg > [data-item-1]') ?? null;
  let skillsTopDoc = Number.POSITIVE_INFINITY;
  let skillsBottomDoc = Number.NEGATIVE_INFINITY;
  let galleryStickyEl: HTMLElement | null = document.querySelector<HTMLElement>('.gallery-sticky');
  let galleryTrackEl: HTMLElement | null = document.getElementById('gallery');
  let csDarkEl: HTMLElement | null = document.querySelector<HTMLElement>('.cs-dark-stage');
  let csLightEl: HTMLElement | null = document.querySelector<HTMLElement>('.cs-light-stage');
  let wipeContainers: HTMLElement[] = [];

  const isPhoneViewport = () => window.innerWidth < 810;

  const refreshCachedNodes = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    heroEl = document.getElementById('hero');
    aboutEl = document.getElementById('about');
    topbarEl = document.querySelector<HTMLElement>('.topbar');

    upperCurtain = document.querySelector<HTMLElement>('.upper-curtain-wrapper');
    upperBottomDoc = upperCurtain
      ? upperCurtain.getBoundingClientRect().bottom + scrollY
      : Number.POSITIVE_INFINITY;

    footerShell = document.querySelector<HTMLElement>('footer.footer-shell');
    if (footerShell) {
      const fRect = footerShell.getBoundingClientRect();
      footerTopDoc = fRect.top + scrollY;
      footerBottomDoc = fRect.bottom + scrollY;
    } else {
      footerTopDoc = Number.POSITIVE_INFINITY;
      footerBottomDoc = Number.NEGATIVE_INFINITY;
    }

    expEl = document.getElementById('experience');
    expOuterCol = expEl?.querySelector<HTMLElement>('.exp-bg > [data-item-1]') ?? null;
    if (expEl) {
      const eRect = expEl.getBoundingClientRect();
      expTopDoc = eRect.top + scrollY;
      expBottomDoc = eRect.bottom + scrollY;
    } else {
      expTopDoc = Number.POSITIVE_INFINITY;
      expBottomDoc = Number.NEGATIVE_INFINITY;
    }

    achEl = document.getElementById('achievements');

    skillsEl = document.getElementById('skills');
    skillsOuterCol = skillsEl?.querySelector<HTMLElement>('.skills-bg > [data-item-1]') ?? null;
    if (skillsEl) {
      const sRect = skillsEl.getBoundingClientRect();
      skillsTopDoc = sRect.top + scrollY;
      skillsBottomDoc = sRect.bottom + scrollY;
    } else {
      skillsTopDoc = Number.POSITIVE_INFINITY;
      skillsBottomDoc = Number.NEGATIVE_INFINITY;
    }

    galleryTrackEl = document.getElementById('gallery');
    galleryStickyEl = galleryTrackEl?.querySelector<HTMLElement>('.gallery-sticky') ?? null;
    csDarkEl = document.querySelector<HTMLElement>('.cs-dark-stage');
    csLightEl = document.querySelector<HTMLElement>('.cs-light-stage');
    wipeContainers = Array.from(
      document.querySelectorAll<HTMLElement>('.hero-bg:not(.cs-leading-wipe), .exp-bg, .skills-bg'),
    );
  };

  const computeBands = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vh = Math.max(320, window.innerHeight || 900);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    const cfg = isPhoneViewport() ? PHONE_BAND_CONFIG : DESKTOP_BAND_CONFIG;
    const bandPx = cfg.band * vh;
    const halfBand = bandPx * 0.5;
    const centerOffset = cfg.centre * vh;

    refreshCachedNodes();

    initialTone = readSectionTone(sections[0]);
    const nextBands: TransitionBand[] = [];

    for (let i = 1; i < sections.length; i++) {
      const prevEl = sections[i - 1];
      const currEl = sections[i];
      const prevTone = readSectionTone(prevEl);
      const currTone = readSectionTone(currEl);
      if (prevTone === currTone) continue;

      const boundaryDocY = currEl.getBoundingClientRect().top + scrollY;
      let fromY = boundaryDocY - centerOffset - halfBand;
      let toY = boundaryDocY - centerOffset + halfBand;

      if (i === 1 && prevEl.id === 'hero') {
        const heroBottom = prevEl.getBoundingClientRect().bottom + scrollY;
        fromY = Math.max(0, heroBottom - vh * 0.9);
        toY = Math.max(fromY + Math.max(280, vh * 0.65), heroBottom + vh * 0.04);
      } else if (prevEl.id === 'experience' || prevEl.id === 'skills') {
        const prevTop = prevEl.getBoundingClientRect().top + scrollY;
        fromY = Math.max(prevTop + 40, boundaryDocY - vh * 0.96);
        toY = Math.max(fromY + Math.max(260, vh * 0.56), boundaryDocY - vh * 0.32);
      } else if (prevEl.classList.contains('cs-dark-stage')) {
        // Mirror Home's mobile OKLab cadence: stay crisp Obsidian at landing, breathe smoothly across the Band 1->2 seam
        fromY = Math.max(0, boundaryDocY - vh * 0.88);
        toY = Math.max(fromY + Math.max(260, vh * 0.56), boundaryDocY - vh * 0.14);
      }

      if (maxScroll > 0 && toY > maxScroll) {
        fromY = Math.max(0, fromY - (toY - maxScroll));
        toY = maxScroll;
      }

      if (nextBands.length > 0) {
        const prevBand = nextBands[nextBands.length - 1];
        if (fromY < prevBand.toY) {
          const mid = (prevBand.toY + fromY) * 0.5;
          prevBand.toY = Math.max(prevBand.fromY + 60, mid);
          fromY = Math.min(toY - 60, mid);
        }
      }

      nextBands.push({
        fromY: Math.max(0, fromY),
        toY: Math.max(Math.max(0, fromY) + 40, toY),
        fromTone: prevTone,
        toTone: currTone,
      });
    }

    bands = nextBands;
    const hasHero = sections[0]?.id === 'hero';
    if (hasHero) {
      const heroRect = sections[0].getBoundingClientRect();
      solidThresholdY = Math.max(40, heroRect.bottom + scrollY - 84);
    } else {
      solidThresholdY = 0;
    }
  };

  const applyThemeAtScroll = (explicitScroll?: number) => {
    const scrollY =
      typeof explicitScroll === 'number'
        ? explicitScroll
        : window.scrollY || window.pageYOffset || 0;
    const phone = isPhoneViewport();

    let fromTone: ToneKind = initialTone;
    let toTone: ToneKind = initialTone;
    let progress = 0;

    if (bands.length > 0) {
      if (scrollY <= bands[0].fromY) {
        fromTone = bands[0].fromTone;
        toTone = bands[0].fromTone;
        progress = 0;
      } else if (scrollY >= bands[bands.length - 1].toY) {
        const last = bands[bands.length - 1];
        fromTone = last.toTone;
        toTone = last.toTone;
        progress = 0;
      } else {
        for (let i = 0; i < bands.length; i++) {
          const b = bands[i];
          if (scrollY >= b.fromY && scrollY <= b.toY) {
            fromTone = b.fromTone;
            toTone = b.toTone;
            progress = melonEase(
              (scrollY - b.fromY) / Math.max(1, b.toY - b.fromY),
              phone
            );
            break;
          }
          if (i < bands.length - 1 && scrollY > b.toY && scrollY < bands[i + 1].fromY) {
            fromTone = b.toTone;
            toTone = b.toTone;
            progress = 0;
            break;
          }
        }
      }
    }

    const fromSpec = TONE_PALETTES[fromTone];
    const toSpec = TONE_PALETTES[toTone];

    const bg = progress === 0 ? fromSpec.bg : mixOklab(fromSpec.bgLab, toSpec.bgLab, progress);

    // Pick cleaner contrasting foreground ink against interpolated background
    const activeFgSpec =
      contrastRatio(fromSpec.fg, bg) >= contrastRatio(toSpec.fg, bg) ? fromSpec : toSpec;
    const fg = activeFgSpec.fg;

    // Auto-step secondary ink alpha cleanly at 0.01 precision until WCAG AA >= 4.5
    let fg2Alpha = activeFgSpec.fgBaseAlpha;
    while (fg2Alpha < 0.99 && contrastRatio(fg, bg, fg2Alpha) < DESKTOP_BAND_CONFIG.aa) {
      fg2Alpha = Math.min(1, fg2Alpha + 0.01);
    }

    const ruleAlpha =
      fromSpec.ruleAlpha + (toSpec.ruleAlpha - fromSpec.ruleAlpha) * progress;

    const firstBandStart = bands[0]?.fromY ?? 0;
    const pageVisible = !heroEl || scrollY >= Math.max(0, firstBandStart - 1);
    if (pageVisible !== lastPageVisible) {
      lastPageVisible = pageVisible;
      pageBackdrop.style.visibility = pageVisible ? 'visible' : 'hidden';
    }

    // Flip topbar solid smoothly when Hero clears topbar OR OKLab curtain crosses into dark-ink tone
    const isSolid =
      !heroEl || scrollY >= solidThresholdY || activeFgSpec === TONE_PALETTES.light;
    if (isSolid !== lastSolid) {
      lastSolid = isSolid;
      rootEl.classList.toggle('f-solid', isSolid);
      options.onSolidChange?.(isSolid);
    }

    // Keep topbar brand, nav links, and mobile menu icon readable when the dark atmospheric footer is under the header
    const probeFooterDocY = scrollY + 24;
    const footerExposedAtTop =
      Boolean(footerShell) &&
      footerTopDoc <= probeFooterDocY &&
      footerBottomDoc > probeFooterDocY &&
      upperBottomDoc <= probeFooterDocY;
    if (footerExposedAtTop !== lastFooterExposed) {
      lastFooterExposed = footerExposedAtTop;
      rootEl.classList.toggle('f-over-footer', footerExposedAtTop);
    }

    let nextEdgeFg = '';
    let nextEdgeFg2 = '';
    if (isSolid && !footerExposedAtTop && !phone && window.innerWidth >= 992) {
      const probeEdgeDocY = scrollY + 48;
      if (
        expEl?.classList.contains('exp-light-stage') &&
        expTopDoc <= probeEdgeDocY &&
        expBottomDoc > probeEdgeDocY &&
        expOuterCol
      ) {
        if (expOuterCol.getBoundingClientRect().top > 48) {
          nextEdgeFg = 'rgb(22 13 11)';
          nextEdgeFg2 = 'rgba(22, 13, 11, 0.72)';
        }
      } else if (
        skillsEl?.classList.contains('skills-dark-stage') &&
        skillsTopDoc <= probeEdgeDocY &&
        skillsBottomDoc > probeEdgeDocY &&
        skillsOuterCol
      ) {
        if (skillsOuterCol.getBoundingClientRect().top > 48) {
          nextEdgeFg = 'rgb(255 255 255)';
          nextEdgeFg2 = 'rgba(255, 255, 255, 0.86)';
        }
      }
    }
    if (nextEdgeFg !== lastEdgeFg) {
      lastEdgeFg = nextEdgeFg;
      if (topbarEl) {
        if (nextEdgeFg) {
          topbarEl.style.setProperty('--topbar-edge-fg', nextEdgeFg);
          topbarEl.style.setProperty('--topbar-edge-fg2', nextEdgeFg2);
        } else {
          topbarEl.style.removeProperty('--topbar-edge-fg');
          topbarEl.style.removeProperty('--topbar-edge-fg2');
        }
      }
    }

    const bgCss = formatRgb(bg);
    const fgCss = formatRgb(fg);
    const fg2Css = formatRgba(fg, fg2Alpha);
    const fg3Css = formatRgba(fg, Math.max(activeFgSpec.fg3Alpha, fg2Alpha - 0.14));
    const ruleCss = formatRgba(fg, ruleAlpha);
    const activeTone: ToneKind = activeFgSpec === TONE_PALETTES.light ? 'light' : 'dark';

    // Paint background directly on surface targets instead of invalidating all 1,600+ nodes via :root --f-bg
    if (bgCss !== lastBgCss) {
      lastBgCss = bgCss;
      pageBackdrop.style.backgroundColor = bgCss;
      rootEl.style.backgroundColor = bgCss;
      if (upperCurtain) upperCurtain.style.backgroundColor = bgCss;
      if (galleryTrackEl) galleryTrackEl.style.backgroundColor = bgCss;
      if (galleryStickyEl) galleryStickyEl.style.backgroundColor = bgCss;
      for (const wipe of wipeContainers) {
        wipe.style.setProperty('--hero-exit-wipe-bg', bgCss);
      }
    }

    // Scope live foreground/rule interpolation strictly to transitioning nodes instead of :root (cuts 1,600-node recalcs to ~40 nodes).
    // On desktop Case Study pages, CaseStudySubpageHeader (.cs-topbar--dark/light) owns topbar ink so inline vars never override it.
    const isDesktopWipeMode = !phone && window.innerWidth >= 992;
    const inkTargets: (HTMLElement | null)[] = isDesktopWipeMode
      ? [csDarkEl ? null : topbarEl, aboutEl, achEl]
      : [topbarEl, aboutEl, expEl, achEl, skillsEl, csDarkEl, csLightEl];

    if (fgCss !== lastFgCss) {
      lastFgCss = fgCss;
      for (const el of inkTargets) {
        el?.style.setProperty('--f-fg', fgCss);
      }
    }
    if (fg2Css !== lastFg2Css) {
      lastFg2Css = fg2Css;
      for (const el of inkTargets) {
        el?.style.setProperty('--f-fg2', fg2Css);
      }
    }
    if (fg3Css !== lastFg3Css) {
      lastFg3Css = fg3Css;
      for (const el of inkTargets) {
        el?.style.setProperty('--f-fg3', fg3Css);
      }
    }
    if (ruleCss !== lastRuleCss) {
      lastRuleCss = ruleCss;
      for (const el of inkTargets) {
        el?.style.setProperty('--f-rule', ruleCss);
      }
    }

    // Keep :root fallback tokens synced strictly when the discrete tone polarity flips (once per band, never per frame)
    if (activeTone !== lastRootTone) {
      lastRootTone = activeTone;
      rootEl.style.setProperty('--f-fg', formatRgb(activeFgSpec.fg));
      rootEl.style.setProperty('--f-fg2', formatRgba(activeFgSpec.fg, activeFgSpec.fgBaseAlpha));
      rootEl.style.setProperty('--f-fg3', formatRgba(activeFgSpec.fg, activeFgSpec.fg3Alpha));
      rootEl.style.setProperty('--f-rule', formatRgba(activeFgSpec.fg, activeFgSpec.ruleAlpha));
      rootEl.style.setProperty('--f-card-bg', formatRgb(activeFgSpec.cardBg));
      rootEl.style.setProperty('--f-stage-bg', formatRgb(activeFgSpec.stageBg));
      rootEl.style.setProperty(
        '--f-chip-bg',
        activeFgSpec.chipAlpha >= 0.99
          ? formatRgb(activeFgSpec.chipBg)
          : formatRgba(activeFgSpec.chipBg, activeFgSpec.chipAlpha),
      );
      rootEl.style.setProperty('--f-chip-ink', formatRgb(activeFgSpec.fg));
      rootEl.style.setProperty('--f-inv', activeFgSpec.inv.toFixed(3));
    }
  };

  const resetLastStyles = () => {
    lastPageVisible = null;
    lastBgCss = '';
    lastFgCss = '';
    lastFg2Css = '';
    lastFg3Css = '';
    lastRuleCss = '';
    lastRootTone = null;
    for (const el of [topbarEl, expEl, achEl, skillsEl, csDarkEl, csLightEl]) {
      if (!el) continue;
      for (const prop of ['--f-fg', '--f-fg2', '--f-fg3', '--f-rule']) {
        el.style.removeProperty(prop);
      }
    }
  };

  const scheduleUpdate = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      applyThemeAtScroll();
    });
  };

  const onResize = () => {
    computeBands();
    resetLastStyles();
    applyThemeAtScroll();
  };

  rootEl.classList.add('motion-theme-live', 'has-theme-backdrop');
  computeBands();
  applyThemeAtScroll();

  // Single lockstep ScrollTrigger driver (no duplicate window scroll listener overhead)
  toneTrigger = ScrollTrigger.create({
    id: 'f-tone',
    start: 0,
    end: 'max',
    onUpdate: (self) => applyThemeAtScroll(self.scroll()),
    onRefresh: (self) => {
      computeBands();
      applyThemeAtScroll(self.scroll());
    },
  });

  window.addEventListener('resize', onResize, { passive: true });

  let resizeRafId = 0;
  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (resizeRafId) return;
          resizeRafId = window.requestAnimationFrame(() => {
            resizeRafId = 0;
            computeBands();
            scheduleUpdate();
          });
        })
      : null;
  resizeObserver?.observe(bodyEl);

  const settleTimerA = window.setTimeout(onResize, 350);
  const settleTimerB = window.setTimeout(onResize, 1200);

  return () => {
    window.clearTimeout(settleTimerA);
    window.clearTimeout(settleTimerB);
    if (rafId) window.cancelAnimationFrame(rafId);
    if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
    toneTrigger?.kill();
    toneTrigger = null;
    window.removeEventListener('resize', onResize);
    resizeObserver?.disconnect();
    rootEl.classList.remove('motion-theme-live', 'has-theme-backdrop', 'f-solid', 'f-over-footer');
    rootEl.style.removeProperty('--topbar-edge-fg');
    rootEl.style.removeProperty('background-color');
    if (topbarEl) {
      topbarEl.style.removeProperty('--topbar-edge-fg');
      topbarEl.style.removeProperty('--topbar-edge-fg2');
    }
    for (const el of [topbarEl, aboutEl, expEl, achEl, skillsEl, csDarkEl, csLightEl]) {
      if (!el) continue;
      for (const prop of ['--f-fg', '--f-fg2', '--f-fg3', '--f-rule']) {
        el.style.removeProperty(prop);
      }
    }
    for (const prop of [
      '--f-bg',
      '--f-fg',
      '--f-fg2',
      '--f-fg3',
      '--f-rule',
      '--f-card-bg',
      '--f-stage-bg',
      '--f-chip-bg',
      '--f-chip-ink',
      '--f-inv',
    ]) {
      rootEl.style.removeProperty(prop);
    }
    pageBackdrop.style.visibility = 'hidden';
    pageBackdrop.style.removeProperty('background-color');
    if (upperCurtain) upperCurtain.style.removeProperty('background-color');
    if (galleryTrackEl) galleryTrackEl.style.removeProperty('background-color');
    if (galleryStickyEl) galleryStickyEl.style.removeProperty('background-color');
    for (const wipe of wipeContainers) {
      wipe.style.removeProperty('--hero-exit-wipe-bg');
    }
  };
}
