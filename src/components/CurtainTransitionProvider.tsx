import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNavigate } from 'react-router-dom';
import { lockPageScroll, registerMelonEases } from '../lib/preloader-readiness';
import {
  scrollToElementInstant,
  scrollToYInstant,
  scrollWindowToTopInstant,
} from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

interface CurtainTask {
  id: number;
  label: string;
  onSwap: () => Promise<void> | void;
}

interface CurtainTransitionContextValue {
  isTransitioning: boolean;
  navigateToSection: (href: string, label: string) => void;
  navigateToRoute: (to: string, label: string) => void;
  navigateToProjectCard: (projectId?: string) => void;
}

const CurtainTransitionContext = createContext<CurtainTransitionContextValue | null>(
  null
);

const CURTAIN_COLUMNS = [0, 1, 2, 3, 4] as const;
const ENTER_STAGGER_DELAYS = [0.08, 0.04, 0, 0.04, 0.08] as const;
const EXIT_STAGGER_DELAYS = [0.11, 0.055, 0, 0.055, 0.11] as const;

function waitForElement(selector: string, maxFrames = 30): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    let attempts = 0;
    const check = () => {
      const found = document.querySelector<HTMLElement>(selector);
      if (found) {
        resolve(found);
        return;
      }
      attempts += 1;
      if (attempts >= maxFrames) {
        resolve(null);
        return;
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Snaps numeric-scrubbed ScrollTriggers to their current scroll progress while
 * the Obsidian curtain covers the viewport. Prevents GSAP's `ScrollTrigger.refresh()`
 * from pausing an in-flight `scrubTween` at its pre-jump progress when jumping
 * straight to a boundary like `y = 0` (`start: 'top top'`).
 */
function snapScrubbedScrollTriggers(): void {
  ScrollTrigger.update();
  for (const st of ScrollTrigger.getAll()) {
    const scrub = st.vars.scrub;
    if (typeof scrub === 'number' && scrub > 0 && st.animation) {
      const scrubTween = st.getTween();
      if (scrubTween) {
        scrubTween.vars.totalProgress = st.progress;
        scrubTween.pause(0);
      }
      st.animation.totalProgress(st.progress, true);
    }
  }
}

function CurtainOverlay({
  task,
  onComplete,
}: {
  task: CurtainTask;
  onComplete: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const taskRef = useRef(task);
  const onCompleteRef = useRef(onComplete);
  taskRef.current = task;
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;

    registerMelonEases();
    document.documentElement.dataset.curtainActive = '1';
    const unlockScroll = lockPageScroll({ resetToTop: false });
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let cancelled = false;
    let enterTl: gsap.core.Timeline | null = null;
    let exitTl: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const panels = CURTAIN_COLUMNS.map((idx) => panelRefs.current[idx]);
      const labelEl = labelRef.current;

      const finish = () => {
        if (cancelled) return;
        delete document.documentElement.dataset.curtainActive;
        onCompleteRef.current();
      };

      const runExit = () => {
        if (cancelled) return;

        if (reducedMotion) {
          exitTl = gsap
            .timeline({ onComplete: finish })
            .to(rootEl, { autoAlpha: 0, duration: 0.2, ease: 'power1.out' }, 0.04);
          return;
        }

        const exitCurtainStart = 0.08;
        const exitDuration = 0.56;

        exitTl = gsap.timeline({
          defaults: { ease: 'hesitate' },
          onComplete: finish,
        });

        if (labelEl) {
          exitTl.to(
            labelEl,
            {
              yPercent: -108,
              opacity: 0,
              duration: 0.22,
              ease: 'power3.in',
            },
            0
          );
        }

        CURTAIN_COLUMNS.forEach((colIndex) => {
          const panel = panels[colIndex];
          if (!panel) return;
          exitTl!.to(
            panel,
            {
              yPercent: -101,
              duration: exitDuration,
            },
            exitCurtainStart + EXIT_STAGGER_DELAYS[colIndex]
          );
        });
      };

      const performSwapAndReveal = async () => {
        try {
          await taskRef.current.onSwap();
        } catch {
          // Ensure the curtain always opens even if a swap target fails.
        }
        if (cancelled) return;
        await nextFrame();
        if (cancelled) return;
        snapScrubbedScrollTriggers();
        await nextFrame();
        if (cancelled) return;
        runExit();
      };

      if (reducedMotion) {
        gsap.set(rootEl, { autoAlpha: 0 });
        gsap.set(
          panels.filter((el): el is HTMLDivElement => Boolean(el)),
          { yPercent: 0 }
        );
        if (labelEl) {
          gsap.set(labelEl, { yPercent: 0, opacity: 1 });
        }

        enterTl = gsap
          .timeline({
            onComplete: () => {
              void performSwapAndReveal();
            },
          })
          .to(rootEl, { autoAlpha: 1, duration: 0.14, ease: 'power1.out' }, 0);
        return;
      }

      gsap.set(rootEl, { autoAlpha: 1 });
      panels.forEach((panel) => {
        if (panel) {
          gsap.set(panel, { yPercent: 101 });
        }
      });
      if (labelEl) {
        gsap.set(labelEl, { yPercent: 108, opacity: 0 });
      }

      const enterDuration = 0.42;
      const enterMaxDelay = Math.max(...ENTER_STAGGER_DELAYS);
      const swapAt = enterDuration + enterMaxDelay + 0.04;

      enterTl = gsap.timeline({
        defaults: { ease: 'hesitate' },
        onComplete: () => {
          void performSwapAndReveal();
        },
      });

      CURTAIN_COLUMNS.forEach((colIndex) => {
        const panel = panels[colIndex];
        if (!panel) return;
        enterTl!.to(
          panel,
          {
            yPercent: 0,
            duration: enterDuration,
          },
          ENTER_STAGGER_DELAYS[colIndex]
        );
      });

      if (labelEl) {
        enterTl.to(
          labelEl,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.34,
            ease: 'reveal',
          },
          0.18
        );
      }

      // Brief settle beat after panels close so swap happens under full Obsidian cover
      enterTl.to({}, { duration: 0.08 }, swapAt - 0.08);
    }, rootRef);

    return () => {
      cancelled = true;
      enterTl?.kill();
      exitTl?.kill();
      ctx.revert();
      unlockScroll();
      delete document.documentElement.dataset.curtainActive;
    };
  }, [task.id]);

  return (
    <div
      ref={rootRef}
      className="sr-curtain-root"
      role="status"
      aria-live="polite"
      aria-label={`Navigating to ${task.label}`}
    >
      <div className="pl-curtains" aria-hidden="true">
        {CURTAIN_COLUMNS.map((colIndex) => (
          <div key={colIndex} className="pl-col">
            <div
              ref={(el) => {
                panelRefs.current[colIndex] = el;
              }}
              className="pl-col-panel"
            />
          </div>
        ))}
      </div>

      <div className="sr-curtain-stage" aria-hidden="true">
        <span className="sr-curtain-clip">
          <span ref={labelRef} className="sr-curtain-label">
            {task.label}
          </span>
        </span>
      </div>
    </div>
  );
}

export function CurtainTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [activeTask, setActiveTask] = useState<CurtainTask | null>(null);
  const seqRef = useRef(0);
  const activeRef = useRef(false);

  const enqueue = useCallback(
    (label: string, onSwap: () => Promise<void> | void) => {
      if (activeRef.current) return;
      if (document.documentElement.dataset.preloaderActive === '1') return;

      activeRef.current = true;
      seqRef.current += 1;
      setActiveTask({
        id: seqRef.current,
        label,
        onSwap,
      });
    },
    []
  );

  const navigateToSection = useCallback(
    (href: string, label: string) => {
      if (!href.startsWith('#')) return;
      const targetId = decodeURIComponent(href.slice(1));
      if (!document.getElementById(targetId)) return;

      enqueue(label, () => {
        const el = document.getElementById(targetId);
        if (!el) return;
        const nextHash = `#${targetId}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, '', nextHash);
        }
        scrollToElementInstant(el);
      });
    },
    [enqueue]
  );

  const navigateToRoute = useCallback(
    (to: string, label: string) => {
      enqueue(label, async () => {
        navigate(to);
        await nextFrame();
        scrollWindowToTopInstant();
        ScrollTrigger.refresh();
      });
    },
    [enqueue, navigate]
  );

  const navigateToProjectCard = useCallback(
    (projectId?: string) => {
      enqueue('Projects', async () => {
        navigate('/#projects');
        await nextFrame();
        scrollWindowToTopInstant();

        if (projectId) {
          const cardEl = await waitForElement(
            `[data-project-id="${CSS.escape(projectId)}"]`,
            30
          );
          if (cardEl) {
            ScrollTrigger.refresh();
            // Guarantee cards are un-stuck before measuring natural layout offset
            scrollWindowToTopInstant();
            await nextFrame();
            const cardRectTop = cardEl.getBoundingClientRect().top;
            const stickyTop =
              Number.parseFloat(getComputedStyle(cardEl).top) || 88;
            const clearance = Math.max(88, stickyTop);
            scrollToYInstant(cardRectTop - clearance);
            ScrollTrigger.update();
            return;
          }
        }

        const projectsEl = await waitForElement('#projects', 30);
        if (projectsEl) {
          ScrollTrigger.refresh();
          scrollToElementInstant(projectsEl);
        }
      });
    },
    [enqueue, navigate]
  );

  const handleComplete = useCallback(() => {
    activeRef.current = false;
    setActiveTask(null);
    requestAnimationFrame(() => {
      ScrollTrigger.update();
    });
  }, []);

  const value = useMemo<CurtainTransitionContextValue>(
    () => ({
      isTransitioning: activeTask !== null,
      navigateToSection,
      navigateToRoute,
      navigateToProjectCard,
    }),
    [activeTask, navigateToSection, navigateToRoute, navigateToProjectCard]
  );

  return (
    <CurtainTransitionContext.Provider value={value}>
      {children}
      {activeTask ? (
        <CurtainOverlay
          key={activeTask.id}
          task={activeTask}
          onComplete={handleComplete}
        />
      ) : null}
    </CurtainTransitionContext.Provider>
  );
}

export function useCurtainTransition(): CurtainTransitionContextValue {
  const ctx = useContext(CurtainTransitionContext);
  if (!ctx) {
    throw new Error(
      'useCurtainTransition must be used within CurtainTransitionProvider'
    );
  }
  return ctx;
}
