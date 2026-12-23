/**
 * Melon Studio — Directional Edge-Aware Row Fill & Liquid SVG Heading Reveal
 *
 * Extracted and typed from `portfolio/Melon/insights.js` (modules 95643, 15877,
 * 60740, 12171) with full unmount teardown for React 19 StrictMode.
 */

import { runMelonTween, type TweenHandle } from './melon-burn';

type Edge = 'top' | 'right' | 'bottom' | 'left';
type ClipTuple = [number, number, number, number];

const CLIP: Record<'full' | Edge, ClipTuple> = {
  full: [0, 0, 0, 0],
  top: [0, 0, 100, 0],
  bottom: [100, 0, 0, 0],
  left: [0, 100, 0, 0],
  right: [0, 0, 0, 100],
};

const OPPOSITE: Record<Edge, Edge> = {
  top: 'bottom',
  bottom: 'top',
  left: 'left',
  right: 'right',
};

const HORIZONTAL_WEIGHT = 4;

const fmtInset = ([t, r, b, l]: ClipTuple) =>
  `inset(${t.toFixed(3)}% ${r.toFixed(3)}% ${b.toFixed(3)}% ${l.toFixed(3)}%)`;

function detectEdge(rect: DOMRect, x: number, y: number): Edge {
  if (!Number.isFinite(x) || !Number.isFinite(y) || rect.width <= 0 || rect.height <= 0) {
    return 'left';
  }
  const dists: [Edge, number][] = [
    ['top', (y - rect.top) / rect.height],
    ['bottom', (rect.bottom - y) / rect.height],
    ['left', ((x - rect.left) / rect.width) * HORIZONTAL_WEIGHT],
    ['right', ((rect.right - x) / rect.width) * HORIZONTAL_WEIGHT],
  ];
  dists.sort((a, b) => a[1] - b[1]);
  return dists[0][0];
}

interface FillState {
  el: HTMLElement;
  clip: ClipTuple;
  opacity: number;
  tween: TweenHandle | null;
}

export function createDirectionalFillController(
  rows: HTMLElement[],
  reducedMotion: boolean
): { destroy: () => void } {
  if (!rows.length) return { destroy: () => {} };

  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!canHoverFine.matches) {
    return { destroy: () => {} };
  }
  const fills = new Map<HTMLElement, FillState>();
  const cleanups: (() => void)[] = [];

  for (const row of rows) {
    let fill = row.querySelector<HTMLElement>(':scope > .hb-fill');
    if (!fill) {
      fill = document.createElement('span');
      fill.className = 'hb-fill';
      fill.setAttribute('aria-hidden', 'true');
      row.prepend(fill);
    }
    const state: FillState = {
      el: fill,
      clip: reducedMotion ? [...CLIP.full] : [...CLIP.left],
      opacity: reducedMotion ? 0 : 1,
      tween: null,
    };
    fill.style.clipPath = fmtInset(state.clip);
    fill.style.opacity = reducedMotion ? '0' : '1';
    fills.set(row, state);
  }

  const hotSet = new Set<HTMLElement>();
  let currentHot: HTMLElement | null = null;
  let ptrX = NaN;
  let ptrY = NaN;

  function animateFill(row: HTMLElement, entering: boolean, edge: Edge) {
    const st = fills.get(row);
    if (!st) return;
    row.classList.toggle('is-hot', entering);
    if (entering) hotSet.add(row);
    else hotSet.delete(row);

    st.tween?.kill();

    if (reducedMotion) {
      const fromOp = st.opacity;
      const toOp = entering ? 1 : 0;
      st.tween = runMelonTween({
        duration: 0.25,
        ease: 'power1.inOut',
        onUpdate: (v) => {
          st.opacity = fromOp + (toOp - fromOp) * v;
          st.el.style.opacity = st.opacity.toFixed(4);
        },
        onComplete: () => {
          st.tween = null;
        },
      });
      return;
    }

    const fromClip: ClipTuple = entering ? [...CLIP[edge]] : [...st.clip];
    const toClip: ClipTuple = entering ? [...CLIP.full] : [...CLIP[edge]];
    if (entering) {
      st.clip = [...fromClip];
      st.el.style.clipPath = fmtInset(st.clip);
    }

    st.tween = runMelonTween({
      duration: entering ? 0.38 : 0.3,
      ease: entering ? 'power3.out' : 'power2.inOut',
      onUpdate: (v) => {
        for (let i = 0; i < 4; i++) {
          st.clip[i] = fromClip[i] + (toClip[i] - fromClip[i]) * v;
        }
        st.el.style.clipPath = fmtInset(st.clip);
      },
      onComplete: () => {
        st.clip = [...toClip];
        st.el.style.clipPath = fmtInset(st.clip);
        st.tween = null;
      },
    });
  }

  function enterRow(row: HTMLElement, edge: Edge) {
    if (currentHot && currentHot !== row) {
      animateFill(currentHot, false, OPPOSITE[edge]);
    }
    currentHot = row;
    if (!hotSet.has(row)) animateFill(row, true, edge);
  }

  function leaveRow(row: HTMLElement, edge: Edge) {
    if (hotSet.has(row)) animateFill(row, false, edge);
    if (currentHot === row) currentHot = null;
  }

  for (const row of rows) {
    const onEnter = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse' || !canHoverFine.matches) return;
      const x = Number.isFinite(ptrX) ? ptrX : ev.clientX;
      const y = Number.isFinite(ptrY) ? ptrY : ev.clientY;
      enterRow(row, detectEdge(row.getBoundingClientRect(), x, y));
    };
    const onLeave = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse' || row.matches(':focus-visible')) return;
      leaveRow(row, detectEdge(row.getBoundingClientRect(), ev.clientX, ev.clientY));
    };
    const onFocus = () => {
      if (row.matches(':focus-visible')) enterRow(row, 'left');
    };
    const onBlur = () => {
      leaveRow(row, 'right');
    };

    row.addEventListener('pointerenter', onEnter);
    row.addEventListener('pointerleave', onLeave);
    row.addEventListener('focus', onFocus);
    row.addEventListener('blur', onBlur);
    cleanups.push(() => {
      row.removeEventListener('pointerenter', onEnter);
      row.removeEventListener('pointerleave', onLeave);
      row.removeEventListener('focus', onFocus);
      row.removeEventListener('blur', onBlur);
    });
  }

  const onWindowMove = (ev: PointerEvent) => {
    ptrX = ev.clientX;
    ptrY = ev.clientY;
  };
  const onWindowScroll = () => {
    if (!currentHot || currentHot.matches(':focus-visible')) return;
    const r = currentHot.getBoundingClientRect();
    if (ptrX >= r.left && ptrX <= r.right && ptrY >= r.top && ptrY <= r.bottom) return;
    leaveRow(currentHot, ptrY < r.top ? 'top' : ptrY > r.bottom ? 'bottom' : 'right');
  };

  window.addEventListener('pointermove', onWindowMove, { passive: true });
  window.addEventListener('scroll', onWindowScroll, { passive: true });

  return {
    destroy() {
      for (const fn of cleanups) fn();
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('scroll', onWindowScroll);
      for (const [row, st] of fills) {
        st.tween?.kill();
        row.classList.remove('is-hot');
        st.el.style.clipPath = fmtInset(CLIP.left);
      }
      fills.clear();
      hotSet.clear();
      currentHot = null;
    },
  };
}

/* ---------- Liquid SVG Blur Heading Reveal ---------- */

export function runLiquidHeadingReveal(
  heading: HTMLElement,
  filterId: string,
  reducedMotion: boolean
): () => void {
  if (reducedMotion) return () => {};

  // Skip CPU/GPU-heavy SVG feGaussianBlur animation on narrow or coarse-pointer mobile devices
  const isMobileLike =
    window.matchMedia('(max-width: 767px)').matches ||
    window.matchMedia('(pointer: coarse)').matches;
  if (isMobileLike) {
    heading.style.opacity = '0';
    heading.style.transform = 'translate3d(0, 14px, 0)';
    let tween: TweenHandle | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        tween = runMelonTween({
          duration: 0.42,
          ease: 'ui',
          onUpdate: (p) => {
            heading.style.opacity = p.toFixed(3);
            heading.style.transform = `translate3d(0, ${(14 * (1 - p)).toFixed(2)}px, 0)`;
          },
          onComplete: () => {
            heading.style.opacity = '';
            heading.style.transform = '';
            tween = null;
          },
        });
      },
      { threshold: 0.14 }
    );
    observer.observe(heading);
    return () => {
      observer.disconnect();
      tween?.kill();
      heading.style.opacity = '';
      heading.style.transform = '';
    };
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const LIQ_MAX_REF = 40;
  const LIQ_EXP = 1.6;
  const LIQ_WHITE = 8;
  const LIQ_EM = 0.12;
  const LIQ_MIN = 2;
  const LIQ_CAP = 14;
  const LIQ_THRESH = 0.25;
  const isSafari = navigator.vendor === 'Apple Computer, Inc.';

  heading.dataset.liquidHead = String(LIQ_EM);

  function colorMatrixFor(blur: number, maxBlur: number): string {
    const o = Math.min(
      0.42,
      0.5 * Math.min(1, 0.19 + 5.3 / Math.max(blur * (LIQ_MAX_REF / maxBlur), 0.01))
    );
    const slope = 24 - 18 * Math.min(1, blur / maxBlur);
    const intercept = 0.5 - slope * o;
    return `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${slope.toFixed(3)} ${intercept.toFixed(3)}`;
  }

  function liquidColorMix(blur: number, maxBlur: number): string {
    const ratio = Math.min(1, blur / ((LIQ_WHITE * maxBlur) / LIQ_MAX_REF));
    return `color-mix(in srgb, var(--skills-liquid-from) ${(100 * ratio).toFixed(1)}%, currentColor)`;
  }

  let svgEl: SVGSVGElement | null = null;
  let svgFilter: SVGFilterElement | null = null;
  let feBlur: SVGFEGaussianBlurElement | null = null;
  let feMat: SVGFEColorMatrixElement | null = null;
  let filterActive = false;
  let activeTween: TweenHandle | null = null;
  let hasPlayed = false;

  if (!isSafari) {
    svgEl = document.createElementNS(SVG_NS, 'svg');
    svgEl.setAttribute('class', 'fx-defs');
    svgEl.setAttribute('width', '0');
    svgEl.setAttribute('height', '0');
    svgEl.setAttribute('aria-hidden', 'true');
    svgEl.setAttribute('focusable', 'false');

    svgFilter = document.createElementNS(SVG_NS, 'filter');
    svgFilter.id = filterId;
    svgFilter.setAttribute('color-interpolation-filters', 'sRGB');

    feBlur = document.createElementNS(SVG_NS, 'feGaussianBlur');
    feBlur.setAttribute('in', 'SourceGraphic');
    feBlur.setAttribute('stdDeviation', '0');
    feBlur.setAttribute('result', 'b');

    feMat = document.createElementNS(SVG_NS, 'feColorMatrix');
    feMat.setAttribute('in', 'b');
    feMat.setAttribute('type', 'matrix');
    feMat.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10');

    svgFilter.append(feBlur, feMat);
    svgEl.append(svgFilter);
    document.body.append(svgEl);
  }

  const fontSize = parseFloat(getComputedStyle(heading).fontSize) || 72;
  const maxBlur = Math.max(LIQ_MIN, Math.min(LIQ_CAP, LIQ_EM * fontSize));

  if (svgFilter) {
    const pad = maxBlur * 3;
    const w = Math.max(1, heading.offsetWidth);
    const h = Math.max(1, heading.offsetHeight);
    svgFilter.setAttribute('x', (-pad / w).toFixed(4));
    svgFilter.setAttribute('width', (1 + (2 * pad) / w).toFixed(4));
    svgFilter.setAttribute('y', (-pad / h).toFixed(4));
    svgFilter.setAttribute('height', (1 + (2 * pad) / h).toFixed(4));
  }

  function applyBlur(val: number) {
    const r = val < LIQ_THRESH ? 0 : Math.min(maxBlur, val);
    heading.style.setProperty('--liquid', r.toFixed(2));
    if (isSafari) {
      heading.style.filter = r === 0 ? '' : `blur(${(r * 0.3).toFixed(2)}px)`;
      heading.style.color = r === 0 ? '' : liquidColorMix(r, maxBlur);
      return;
    }
    if (r === 0) {
      heading.style.filter = 'none';
      heading.style.color = '';
      filterActive = false;
    } else if (svgFilter && feBlur && feMat) {
      if (!filterActive) {
        heading.style.filter = `url(#${svgFilter.id})`;
        filterActive = true;
      }
      feBlur.setAttribute('stdDeviation', r.toFixed(2));
      feMat.setAttribute('values', colorMatrixFor(r, maxBlur));
      heading.style.color = liquidColorMix(r, maxBlur);
    }
  }

  const play = () => {
    if (hasPlayed) return;
    hasPlayed = true;
    applyBlur(maxBlur);
    heading.style.willChange = 'filter';

    activeTween = runMelonTween({
      duration: 0.55,
      ease: 'ui',
      onUpdate: (sp) => {
        const v = sp >= 1 ? 0 : maxBlur * Math.pow(1 - sp, LIQ_EXP);
        applyBlur(v);
      },
      onComplete: () => {
        applyBlur(0);
        heading.style.willChange = '';
        activeTween = null;
      },
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        play();
      }
    },
    { threshold: 0.18 }
  );
  observer.observe(heading);

  return () => {
    observer.disconnect();
    activeTween?.kill();
    heading.style.filter = '';
    heading.style.color = '';
    heading.style.willChange = '';
    heading.style.removeProperty('--liquid');
    svgEl?.remove();
  };
}
