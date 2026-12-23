import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { PORTFOLIO } from '../data/portfolio';
import {
  type GateSnapshot,
  markPreloaderSeen,
  registerMelonEases,
} from '../lib/preloader-readiness';

export interface PreloaderOverlayProps {
  visitKind: 'first' | 'repeat';
  snapshot: GateSnapshot;
  onHideStart: () => void;
  onRevealStart: () => void;
  onComplete: () => void;
}

const CURTAIN_COLUMNS = [0, 1, 2, 3, 4] as const;
const COLUMN_STAGGER_DELAYS = [0.11, 0.055, 0, 0.055, 0.11] as const;
const LOADING_CHARS = Array.from('Loading');
const READY_CHARS = Array.from('Ready');

export function PreloaderOverlay({
  visitKind,
  snapshot,
  onHideStart,
  onRevealStart,
  onComplete,
}: PreloaderOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);
  const markStageRef = useRef<HTMLDivElement>(null);
  const fillWordmarkRef = useRef<HTMLSpanElement>(null);
  const barTrackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRefEl = useRef<HTMLParagraphElement>(null);
  const countNumRef = useRef<HTMLSpanElement>(null);
  const loadingCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const readyCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const targetProxyRef = useRef({ v: 0 });
  const floorProxyRef = useRef({ v: 0 });
  const countRef = useRef(-1);
  const exitingRef = useRef(false);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const callbacksRef = useRef({ onHideStart, onRevealStart, onComplete });
  callbacksRef.current = { onHideStart, onRevealStart, onComplete };

  // Smoothly interpolate real readiness progress whenever gates or decoded assets advance
  useEffect(() => {
    if (exitingRef.current) return;
    gsap.to(targetProxyRef.current, {
      v: snapshot.progress,
      duration: snapshot.allReady ? 0.22 : 0.36,
      ease: snapshot.allReady ? 'power1.out' : 'power2.out',
      overwrite: true,
    });
  }, [snapshot.progress, snapshot.allReady]);

  // Main GSAP preloader ticker, editorial masked entrance & 5-column curtain outro
  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;

    registerMelonEases();
    exitingRef.current = false;
    countRef.current = -1;
    targetProxyRef.current.v = snapshotRef.current.progress;
    floorProxyRef.current.v = 0;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let exitTl: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const loadingChars = loadingCharsRef.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );
      const readyChars = readyCharsRef.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );
      const entranceTargets = [
        brandRef.current,
        yearRef.current,
        markStageRef.current,
        countRefEl.current,
      ].filter((el): el is HTMLElement => Boolean(el));

      if (reducedMotion) {
        floorProxyRef.current.v = 1;
        gsap.set(entranceTargets, { yPercent: 0, opacity: 1 });
        gsap.set(loadingChars, { yPercent: 0, opacity: 1 });
        gsap.set(readyChars, { yPercent: 0, opacity: 0 });
      } else {
        const fastMode = visitKind === 'repeat';
        const minFloorSec = fastMode ? 0.2 : 0.55;

        gsap.to(floorProxyRef.current, {
          v: 1,
          duration: minFloorSec,
          ease: fastMode ? 'power2.out' : 'power1.inOut',
        });

        if (!fastMode) {
          gsap.set(entranceTargets, { yPercent: 104, opacity: 0 });
          gsap.to(entranceTargets, {
            yPercent: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.045,
            ease: 'reveal',
            clearProps: 'transform',
          });
        } else {
          gsap.set(entranceTargets, { yPercent: 0, opacity: 1 });
        }

        gsap.set(loadingChars, { yPercent: fastMode ? 0 : 105, opacity: fastMode ? 1 : 0 });
        gsap.set(readyChars, { yPercent: 105, opacity: 0 });

        if (!fastMode) {
          gsap.to(loadingChars, {
            yPercent: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.015,
            delay: 0.06,
            ease: 'hesitate',
          });
        }
      }

      const paintProgress = (rawValue: number) => {
        const clamped = Math.min(1, Math.max(0, rawValue));
        if (barRef.current) {
          gsap.set(barRef.current, { scaleX: clamped });
        }
        if (fillWordmarkRef.current) {
          const rightInset = ((1 - clamped) * 100).toFixed(2);
          fillWordmarkRef.current.style.clipPath = `inset(0% ${rightInset}% 0% 0%)`;
        }
        const rounded = Math.min(100, Math.max(0, Math.round(clamped * 100)));
        const nextCount = Math.max(countRef.current, rounded);
        if (nextCount !== countRef.current) {
          countRef.current = nextCount;
          if (countNumRef.current) {
            countNumRef.current.textContent = String(nextCount).padStart(3, '0');
          }
          rootEl.setAttribute('aria-valuenow', String(nextCount));
        }
      };

      const startOutro = () => {
        if (exitingRef.current) return;
        exitingRef.current = true;
        paintProgress(1);
        gsap.ticker.remove(onTick);

        if (reducedMotion) {
          exitTl = gsap
            .timeline({
              onComplete: () => {
                markPreloaderSeen();
                callbacksRef.current.onComplete();
              },
            })
            .to(loadingChars, { opacity: 0, duration: 0.14, ease: 'power1.out' }, 0)
            .to(readyChars, { opacity: 1, duration: 0.16, ease: 'power1.out' }, 0.06)
            .call(() => callbacksRef.current.onHideStart(), undefined, 0.2)
            .call(() => callbacksRef.current.onRevealStart(), undefined, 0.2)
            .to(rootEl, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 0.2);
          return;
        }

        const fastMode = visitKind === 'repeat';
        const loadingOutDur = fastMode ? 0.12 : 0.16;
        const readyInDelay = fastMode ? 0.11 : 0.15;
        const readyInDur = fastMode ? 0.16 : 0.22;
        const hideAt = fastMode ? 0.32 : 0.5;
        const colDuration = fastMode ? 0.38 : 0.58;
        const revealOffset = fastMode ? 0.14 : 0.22;

        const exitMaskTargets = [
          brandRef.current,
          yearRef.current,
          markStageRef.current,
          countRefEl.current,
          ...readyChars,
        ].filter((el): el is HTMLElement => Boolean(el));

        exitTl = gsap.timeline({
          defaults: { ease: 'hesitate' },
          onComplete: () => {
            markPreloaderSeen();
            callbacksRef.current.onComplete();
          },
        });

        // Swap Loading -> Ready cleanly inside overflow clip with a settle beat before HUD exit
        exitTl
          .to(
            loadingChars,
            {
              yPercent: -108,
              opacity: 0,
              duration: loadingOutDur,
              stagger: 0.008,
              ease: 'power2.in',
            },
            0
          )
          .to(
            readyChars,
            {
              yPercent: 0,
              opacity: 1,
              duration: readyInDur,
              stagger: 0.01,
              ease: 'reveal',
            },
            readyInDelay
          )
          .addLabel('hide', hideAt)
          .call(() => callbacksRef.current.onHideStart(), undefined, 'hide')
          .to(
            exitMaskTargets,
            {
              yPercent: -108,
              opacity: 0,
              duration: fastMode ? 0.18 : 0.26,
              stagger: 0.012,
              ease: 'power3.in',
            },
            'hide'
          )
          .set(hudRef.current, { autoAlpha: 0 }, `hide+=${fastMode ? 0.2 : 0.28}`)
          .to(
            barTrackRef.current,
            {
              opacity: 0,
              duration: fastMode ? 0.22 : 0.3,
              ease: 'power2.out',
            },
            'hide'
          )
          .to(
            barRef.current,
            {
              scaleX: 0,
              transformOrigin: '100% 50%',
              duration: fastMode ? 0.26 : 0.36,
            },
            'hide'
          );

        const curtainStartOffset = fastMode ? 0.04 : 0.08;
        CURTAIN_COLUMNS.forEach((colIndex) => {
          const panel = panelRefs.current[colIndex];
          const delay =
            curtainStartOffset +
            (fastMode ? 0.55 : 1) * COLUMN_STAGGER_DELAYS[colIndex];

          if (panel) {
            exitTl!.to(
              panel,
              {
                yPercent: -101,
                duration: colDuration,
              },
              `hide+=${delay.toFixed(3)}`
            );
          }
        });

        exitTl
          .addLabel('reveal', `hide+=${(curtainStartOffset + revealOffset).toFixed(3)}`)
          .call(() => callbacksRef.current.onRevealStart(), undefined, 'reveal');
      };

      const onTick = () => {
        if (exitingRef.current) return;
        const current = Math.min(
          targetProxyRef.current.v,
          floorProxyRef.current.v
        );
        paintProgress(current);

        if (snapshotRef.current.allReady && current >= 0.994) {
          startOutro();
        }
      };

      gsap.ticker.add(onTick);
      onTick();

      return () => {
        gsap.ticker.remove(onTick);
        exitTl?.kill();
      };
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [visitKind]);

  return (
    <div
      ref={rootRef}
      className="pl-root"
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      {/* 5-Column Stepped About-Section Obsidian Curtain Layers */}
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

      {/* Minimal Editorial Preloader Stage */}
      <div ref={hudRef} className="pl-hud" aria-hidden="true">
        <div className="pl-top-row">
          <span className="pl-brand-clip">
            <span ref={brandRef} translate="no" className="pl-brand">
              {PORTFOLIO.brandMark}
            </span>
          </span>
        </div>

        <div className="pl-center">
          <span className="pl-year-clip">
            <p ref={yearRef} className="pl-year">
              {PORTFOLIO.yearStamp}
            </p>
          </span>
          <div className="pl-mark-clip">
            <div ref={markStageRef} className="pl-mark-stage" translate="no">
              <span className="pl-mark-ghost">{PORTFOLIO.displayWordmark}</span>
              <span ref={fillWordmarkRef} className="pl-mark-fill">
                {PORTFOLIO.displayWordmark}
              </span>
            </div>
          </div>
        </div>

        <div className="pl-bottom-row">
          <div className="pl-status-stack">
            <span className="pl-status-label">
              <span className="pl-status-clip">
                {LOADING_CHARS.map((ch, idx) => (
                  <span
                    key={`l-${idx}`}
                    ref={(el) => {
                      loadingCharsRef.current[idx] = el;
                    }}
                    className="pl-status-char"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </span>

            <span className="pl-status-label pl-status-label--ready">
              <span className="pl-status-clip">
                {READY_CHARS.map((ch, idx) => (
                  <span
                    key={`r-${idx}`}
                    ref={(el) => {
                      readyCharsRef.current[idx] = el;
                    }}
                    className="pl-status-char"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </span>
          </div>

          <div className="pl-count-clip">
            <p ref={countRefEl} className="pl-count">
              <span ref={countNumRef}>000</span>
              <span className="pl-pct">%</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Edge Hero-Crimson Progress Bar Over 1px Hairline Track */}
      <div className="pl-bar-rail" aria-hidden="true">
        <div ref={barTrackRef} className="pl-bar-track" />
        <div ref={barRef} className="pl-bar" />
      </div>
    </div>
  );
}
