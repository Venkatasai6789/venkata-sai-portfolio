import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCurtainTransition } from '../components/CurtainTransitionProvider';
import { HeroHeader } from '../components/HeroHeader';
import { HeroSection } from '../components/HeroSection';
import { PreloaderOverlay } from '../components/PreloaderOverlay';
import { SectionShells } from '../components/SectionShells';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import {
  clearPreloaderPendingGuard,
  createReadinessTracker,
  type GateSnapshot,
  lockPageScroll,
  type PreloaderGate,
  type PreloaderVisitKind,
  resolveVisitKind,
} from '../lib/preloader-readiness';
import { scrollToTarget } from '../lib/scroll';

export interface HomePageProps {
  allowPreloader?: boolean;
}

const INITIAL_SNAPSHOT: GateSnapshot = {
  progress: 0,
  gates: { dom: false, fonts: false, shader: false, portrait: false },
  allReady: false,
  timedOut: false,
};

export function HomePage({ allowPreloader = false }: HomePageProps) {
  const [visitKind] = useState<PreloaderVisitKind>(() => {
    if (!allowPreloader || typeof window === 'undefined') return 'skip';
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    return resolveVisitKind(window.location.pathname, false, reduced);
  });

  const [phase, setPhase] = useState<'loading' | 'revealing' | 'done'>(() =>
    visitKind === 'skip' ? 'done' : 'loading'
  );
  const [isScrollLocked, setIsScrollLocked] = useState(
    () => visitKind !== 'skip'
  );
  const [snapshot, setSnapshot] = useState<GateSnapshot>(INITIAL_SNAPSHOT);
  const { isTransitioning, navigateToSection } = useCurtainTransition();

  const trackerRef = useRef<ReturnType<typeof createReadinessTracker> | null>(
    null
  );
  const unlockScrollRef = useRef<(() => void) | null>(null);
  const pendingGatesRef = useRef<Set<PreloaderGate>>(new Set());

  // Synchronize preloader pending/active guards before paint
  useLayoutEffect(() => {
    if (visitKind === 'skip') {
      clearPreloaderPendingGuard();
      delete document.documentElement.dataset.preloaderActive;
      return;
    }

    if (phase !== 'done') {
      document.documentElement.dataset.preloaderActive = '1';
    } else {
      delete document.documentElement.dataset.preloaderActive;
    }

    return () => {
      delete document.documentElement.dataset.preloaderActive;
    };
  }, [visitKind, phase]);

  // Mount readiness tracker & scroll lock while preloader is active
  useEffect(() => {
    if (visitKind === 'skip') return;

    let cancelled = false;
    unlockScrollRef.current = lockPageScroll();

    const tracker = createReadinessTracker({
      onUpdate: (nextSnapshot) => {
        if (!cancelled) {
          setSnapshot(nextSnapshot);
        }
      },
      timeoutMs: 3000,
    });
    trackerRef.current = tracker;

    tracker.report('dom');

    for (const queuedGate of pendingGatesRef.current) {
      tracker.report(queuedGate);
    }
    pendingGatesRef.current.clear();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => tracker.report('fonts')).catch(() => {
        tracker.report('fonts');
      });
    } else {
      tracker.report('fonts');
    }

    return () => {
      cancelled = true;
      tracker.destroy();
      trackerRef.current = null;
      unlockScrollRef.current?.();
      unlockScrollRef.current = null;
    };
  }, [visitKind]);

  const handleGateSignal = useCallback((gate: 'shader' | 'portrait') => {
    if (trackerRef.current) {
      trackerRef.current.report(gate);
    } else {
      pendingGatesRef.current.add(gate);
    }
  }, []);

  const alignToHash = useCallback((behavior: ScrollBehavior) => {
    const rawHash = window.location.hash;
    if (!rawHash) return;
    const targetId = decodeURIComponent(rawHash.slice(1));
    const el = document.getElementById(targetId);
    if (!el) return;
    scrollToTarget(el, behavior === 'auto');
  }, []);

  const handleHideStart = useCallback(() => {
    unlockScrollRef.current?.();
    unlockScrollRef.current = null;
    setIsScrollLocked(false);
    delete document.documentElement.dataset.preloaderActive;

    if (window.location.hash) {
      requestAnimationFrame(() => {
        alignToHash('auto');
      });
    }
  }, [alignToHash]);

  const handleRevealStart = useCallback(() => {
    setPhase('revealing');
  }, []);

  const handleComplete = useCallback(() => {
    setPhase('done');
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (window.location.hash) {
        alignToHash('auto');
      }
    });
  }, [alignToHash]);

  const heroGateMode =
    visitKind === 'skip'
      ? 'ready'
      : phase === 'loading'
        ? 'waiting'
        : 'revealing';

  return (
    <>
      <ThemeBackdrop watchKey={`${visitKind}-${phase}`} />
      {visitKind !== 'skip' && phase !== 'done' ? (
        <PreloaderOverlay
          visitKind={visitKind}
          snapshot={snapshot}
          onHideStart={handleHideStart}
          onRevealStart={handleRevealStart}
          onComplete={handleComplete}
        />
      ) : null}

      <HeroHeader
        gateMode={heroGateMode}
        onSectionNavigate={navigateToSection}
        sectionTransitionActive={isTransitioning}
      />

      <main
        id="main-content"
        inert={isScrollLocked || isTransitioning || undefined}
      >
        <HeroSection gateMode={heroGateMode} onGateSignal={handleGateSignal} />
        <SectionShells />
      </main>
    </>
  );
}
