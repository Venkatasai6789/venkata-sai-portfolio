import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCurtainTransition } from '../components/CurtainTransitionProvider';
import { HeroHeader } from '../components/HeroHeader';
import { HeroSection } from '../components/HeroSection';
import { PreloaderOverlay } from '../components/PreloaderOverlay';
import { SectionShells } from '../components/SectionShells';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import {
  getHomePageAssetUrls,
  preloadAnimationModules,
  preloadHomePageAssets,
  scheduleDeferredAssetPrefetch,
} from '../lib/asset-preloader';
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

const INITIAL_ASSET_TOTAL = getHomePageAssetUrls().length;

const INITIAL_SNAPSHOT: GateSnapshot = {
  progress: 0,
  gates: {
    dom: false,
    fonts: false,
    shader: false,
    portrait: false,
    animations: false,
  },
  assetsLoaded: 0,
  assetsTotal: INITIAL_ASSET_TOTAL,
  assetsReady: false,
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

  // Mount real readiness tracker, preload all images/textures & animation chunks, lock scroll
  useEffect(() => {
    if (visitKind === 'skip') {
      void preloadAnimationModules();
      void preloadHomePageAssets({ concurrency: 4 }).then(() => {
        scheduleDeferredAssetPrefetch();
      });
      return;
    }

    let cancelled = false;
    const abortController = new AbortController();
    unlockScrollRef.current = lockPageScroll();

    const tracker = createReadinessTracker({
      onUpdate: (nextSnapshot) => {
        if (!cancelled) {
          setSnapshot(nextSnapshot);
        }
      },
      timeoutMs: 20000,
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

    preloadAnimationModules()
      .then(() => tracker.report('animations'))
      .catch(() => tracker.report('animations'));

    tracker.reportAssetProgress(0, INITIAL_ASSET_TOTAL, false);
    preloadHomePageAssets({
      concurrency: 6,
      signal: abortController.signal,
      onProgress: ({ loaded, total }) => {
        tracker.reportAssetProgress(loaded, total, loaded >= total);
      },
    })
      .then(() => {
        tracker.reportAssetProgress(INITIAL_ASSET_TOTAL, INITIAL_ASSET_TOTAL, true);
      })
      .catch(() => {
        tracker.reportAssetProgress(INITIAL_ASSET_TOTAL, INITIAL_ASSET_TOTAL, true);
      });

    return () => {
      cancelled = true;
      abortController.abort();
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
    scheduleDeferredAssetPrefetch();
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
