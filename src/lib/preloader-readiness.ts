import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { scrollWindowToTopInstant } from './scroll';
import { setSmoothScrollPaused } from './smooth-scroll';

export type PreloaderGate = 'dom' | 'fonts' | 'shader' | 'portrait';
export type PreloaderVisitKind = 'first' | 'repeat' | 'skip';

export interface GateSnapshot {
  progress: number;
  gates: Record<PreloaderGate, boolean>;
  allReady: boolean;
  timedOut: boolean;
}

const PRELOADER_SESSION_KEY = 'vs_preloader_seen';

const GATE_WEIGHTS: Record<PreloaderGate, number> = {
  dom: 0.1,
  fonts: 0.25,
  shader: 0.3,
  portrait: 0.35,
};

const SCROLL_LOCK_KEYS = new Set([
  ' ',
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
]);

let easesRegistered = false;

/**
 * Registers Melon Studio's extracted `hesitate` and `reveal` cubic-bezier
 * curves once with GSAP CustomEase so both preloader and hero entrances share
 * identical motion grammar.
 */
export function registerMelonEases(): void {
  if (easesRegistered) return;
  gsap.registerPlugin(CustomEase);
  CustomEase.create('hesitate', '0.65, 0.01, 0.05, 0.99');
  CustomEase.create('reveal', '0.18, 0.66, 0.18, 1');
  easesRegistered = true;
}

/** Resolves whether `/` should run the full showcase, fast repeat pass, or skip. */
export function resolveVisitKind(
  pathname: string,
  hasNavigatedInApp: boolean,
  reducedMotion: boolean
): PreloaderVisitKind {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (hasNavigatedInApp || normalized !== '/') {
    return 'skip';
  }
  if (reducedMotion) {
    return 'repeat';
  }
  try {
    return window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === '1'
      ? 'repeat'
      : 'first';
  } catch {
    return 'first';
  }
}

/** Stamps session memory once the first-visit reveal begins. */
export function markPreloaderSeen(): void {
  try {
    window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

/** Clears the inline head FOUC guard attribute if still present. */
export function clearPreloaderPendingGuard(): void {
  delete document.documentElement.dataset.preloaderPending;
}

/**
 * Tracks weighted readiness across DOM, Archivo webfonts, WavyHero WebGL2
 * first-frame draw, and portrait image decode with a 3000ms hard ceiling.
 */
export function createReadinessTracker({
  onUpdate,
  timeoutMs = 3000,
}: {
  onUpdate: (snapshot: GateSnapshot) => void;
  timeoutMs?: number;
}): {
  report: (gate: PreloaderGate) => void;
  destroy: () => void;
} {
  const gates: Record<PreloaderGate, boolean> = {
    dom: false,
    fonts: false,
    shader: false,
    portrait: false,
  };
  let timedOut = false;
  let destroyed = false;

  const emit = () => {
    if (destroyed) return;
    const progress = timedOut
      ? 1
      : (Object.keys(GATE_WEIGHTS) as PreloaderGate[]).reduce(
          (sum, key) => sum + (gates[key] ? GATE_WEIGHTS[key] : 0),
          0
        );
    const allReady =
      timedOut || (gates.dom && gates.fonts && gates.shader && gates.portrait);
    onUpdate({
      progress: Math.min(1, Math.max(0, progress)),
      gates: { ...gates },
      allReady,
      timedOut,
    });
  };

  const report = (gate: PreloaderGate) => {
    if (destroyed || gates[gate]) return;
    gates[gate] = true;
    emit();
  };

  const watchdogId = window.setTimeout(() => {
    if (destroyed) return;
    timedOut = true;
    gates.dom = true;
    gates.fonts = true;
    gates.shader = true;
    gates.portrait = true;
    emit();
  }, timeoutMs);

  return {
    report,
    destroy() {
      destroyed = true;
      window.clearTimeout(watchdogId);
    },
  };
}

/**
 * Locks scroll via wheel/touch/keyboard capture while an overlay curtain is active
 * without toggling root scrollbar width. Defaults to resetting to the top for the
 * fullscreen preloader; pass `{ resetToTop: false }` for in-page section reveals.
 */
export function lockPageScroll(options: { resetToTop?: boolean } = {}): () => void {
  if (options.resetToTop !== false) {
    scrollWindowToTopInstant();
  }
  setSmoothScrollPaused(true);

  const onWheelOrTouch = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (SCROLL_LOCK_KEYS.has(event.key)) {
      event.preventDefault();
    }
  };

  window.addEventListener('wheel', onWheelOrTouch, {
    capture: true,
    passive: false,
  });
  window.addEventListener('touchmove', onWheelOrTouch, {
    capture: true,
    passive: false,
  });
  window.addEventListener('keydown', onKeyDown, { capture: true });

  return () => {
    setSmoothScrollPaused(false);
    window.removeEventListener('wheel', onWheelOrTouch, { capture: true });
    window.removeEventListener('touchmove', onWheelOrTouch, { capture: true });
    window.removeEventListener('keydown', onKeyDown, { capture: true });
  };
}
