import {
  type FormEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { PORTFOLIO } from '../data/portfolio';
import { KineticCharacters } from './KineticNavLink';

export interface FunnelFormState {
  name: string;
  focus: string;
  email: string;
  brief: string;
}

type StepId = keyof FunnelFormState;

interface StepConfig {
  id: StepId;
  label: string;
  headlineTop: (data: FunnelFormState) => string;
  headlineSub: string;
  placeholder: string;
  inputMode: 'text' | 'email';
  autoComplete: string;
  spellCheck: boolean;
  enterKeyHint: 'next' | 'send';
  ctaLabel: string;
  allowNewlines?: boolean;
  quickOptions?: readonly string[];
}

const STEPS: readonly StepConfig[] = [
  {
    id: 'name',
    label: 'Your Name',
    headlineTop: () => 'Start a conversation.',
    headlineSub: 'Who’s reaching out?',
    placeholder: 'your name',
    inputMode: 'text',
    autoComplete: 'name',
    spellCheck: true,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
  },
  {
    id: 'focus',
    label: 'Inquiry Focus',
    headlineTop: (data) => {
      const first = data.name.trim().split(/\s+/)[0];
      return first ? `Good to meet you, ${first}.` : 'Good to meet you.';
    },
    headlineSub: 'What brings you here?',
    placeholder: 'your focus',
    inputMode: 'text',
    autoComplete: 'off',
    spellCheck: true,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
    quickOptions: [
      'AI / LLM Internship',
      'Backend / Full-Stack',
      'Security / Embedded IoT',
      'Collaboration',
    ],
  },
  {
    id: 'email',
    label: 'Email Address',
    headlineTop: () => 'Where should I reply?',
    headlineSub: 'Best email to reach you.',
    placeholder: 'your email',
    inputMode: 'email',
    autoComplete: 'email',
    spellCheck: false,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
  },
  {
    id: 'brief',
    label: 'Project Brief',
    headlineTop: () => 'One last detail.',
    headlineSub: 'Share a quick brief.',
    placeholder: 'your brief',
    inputMode: 'text',
    autoComplete: 'off',
    spellCheck: true,
    enterKeyHint: 'send',
    ctaLabel: 'Submit',
    allowNewlines: true,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAILTO_REDIRECT_DELAY_MS = 960;

function validateStep(stepId: StepId, rawValue: string): string {
  const value = rawValue.trim();
  if (!value) {
    switch (stepId) {
      case 'name':
        return 'Enter your name before moving forward.';
      case 'focus':
        return 'Select a focus option or type your inquiry.';
      case 'email':
        return 'Enter your email address so Venkata Sai can reply.';
      case 'brief':
        return 'Share a brief note about the role, project, or timeline.';
    }
  }

  if (stepId === 'email' && !EMAIL_PATTERN.test(value)) {
    return 'Enter a valid email address (for example, name@company.com).';
  }

  return '';
}

function resolveTypeTier(value: string, stepId: StepId): 0 | 1 | 2 {
  const len = value.length;
  const lineBreaks = (value.match(/\n/g) ?? []).length;

  if (stepId === 'brief') {
    if (lineBreaks >= 2 || len > 82) return 2;
    if (lineBreaks >= 1 || len > 26) return 1;
    return 0;
  }

  if (stepId === 'email') {
    if (len > 44) return 2;
    if (len > 22) return 1;
    return 0;
  }

  if (len > 64) return 2;
  if (len > 24) return 1;
  return 0;
}

function StepIcon({ stepId }: { stepId: StepId }) {
  switch (stepId) {
    case 'name':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.1" r="3.6" fill="currentColor" />
          <path
            d="M5.2 18.85C5.2 15.45 8.2 13.5 12 13.5C15.8 13.5 18.8 15.45 18.8 18.85"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'focus':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4.2L14.1 9.9L19.8 12L14.1 14.1L12 19.8L9.9 14.1L4.2 12L9.9 9.9L12 4.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'email':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3.6 7.5C3.6 6.34 4.54 5.4 5.7 5.4H18.3C19.46 5.4 20.4 6.34 20.4 7.5V16.5C20.4 17.66 19.46 18.6 18.3 18.6H5.7C4.54 18.6 3.6 17.66 3.6 16.5V7.5Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M4.5 6.9L12 12.6L19.5 6.9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'brief':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.3 8.4C4.3 7.24 5.24 6.3 6.4 6.3H17.6C18.76 6.3 19.7 7.24 19.7 8.4V15.6C19.7 16.76 18.76 17.7 17.6 17.7H9.5L5.3 20.4V17.7H6.4C5.24 17.7 4.3 16.76 4.3 15.6V8.4Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function SweepLine({
  text,
  className,
}: {
  text: string;
  className: string;
}) {
  return (
    <span className={`block ${className}`} aria-hidden="true">
      {Array.from(text).map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          data-accept-char
          className="funnel-accept-char"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

interface ContactFunnelStageProps {
  onSubmittedChange?: (submitted: boolean) => void;
  onStepAdvance?: () => void;
}

/**
 * Clean Obsidian (#0A0808) + Hero Crimson (#B71102) conversational Contact funnel.
 * - Zero orange/peach tints, zero gradients, zero boxed inputs, zero arrow icons on form buttons.
 * - Frameless centered inline display input smoothly expands & wraps across lines with
 *   top-aligned icon alignment and optical typography scale adaptation.
 * - Minimal Oddy-faithful "Submission accepted." sweep + automatic mailto handoff.
 */
export function ContactFunnelStage({
  onSubmittedChange,
  onStepAdvance,
}: ContactFunnelStageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FunnelFormState>({
    name: '',
    focus: '',
    email: '',
    brief: '',
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [redirectTriggered, setRedirectTriggered] = useState(false);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepFieldWrapRef = useRef<HTMLDivElement>(null);
  const sizerWrapRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const acceptedRef = useRef<HTMLElement>(null);
  const checkPathRef = useRef<SVGPathElement>(null);

  const hasNavigatedStepRef = useRef(false);
  const advancingFromStepRef = useRef<number | null>(null);
  const redirectTimerRef = useRef<number | null>(null);
  const prevHeightRef = useRef<number>(0);

  const activeStep = STEPS[stepIndex];
  const currentValue = form[activeStep.id];
  const hasTyped = currentValue.trim().length > 0;
  const typeTier = resolveTypeTier(currentValue, activeStep.id);
  const hasAnyDraft = Boolean(
    form.name.trim() || form.focus.trim() || form.email.trim() || form.brief.trim(),
  );

  // Build mailto payload from sanitized trimmed entries
  const { mailtoHref, plainSummaryText } = useMemo(() => {
    const trimmedName = form.name.trim();
    const trimmedFocus = form.focus.trim();
    const trimmedEmail = form.email.trim();
    const trimmedBrief = form.brief.trim();

    const subject = encodeURIComponent(
      `Portfolio Inquiry [${trimmedFocus || 'Contact'}] from ${trimmedName || 'Visitor'}`,
    );
    const rawBody = [
      `Name: ${trimmedName}`,
      `Focus: ${trimmedFocus}`,
      `Email: ${trimmedEmail}`,
      '',
      trimmedBrief,
    ].join('\n');

    return {
      mailtoHref: `${PORTFOLIO.contact.mailto}?subject=${subject}&body=${encodeURIComponent(rawBody)}`,
      plainSummaryText: `To: ${PORTFOLIO.contact.email}\n${rawBody}`,
    };
  }, [form.brief, form.email, form.focus, form.name]);

  const launchMailClient = useCallback((href: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  // Cleanup any pending automatic redirect on unmount
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Warn only when unsaved edits exist before final submission
  useEffect(() => {
    if (!hasAnyDraft || isSubmitted) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasAnyDraft, isSubmitted]);

  // Smooth animated height sync as lines wrap onto 2, 3, ... rows
  useLayoutEffect(() => {
    if (isSubmitted) return;
    const wrapEl = sizerWrapRef.current;
    const mirrorEl = mirrorRef.current;
    const fieldEl = textareaRef.current;
    if (!wrapEl || !mirrorEl || !fieldEl) return;

    const maxPx = Math.min(232, Math.max(132, Math.round(window.innerHeight * 0.28)));
    const nextHeight = Math.min(mirrorEl.offsetHeight, maxPx);
    fieldEl.style.overflowY = mirrorEl.offsetHeight > maxPx ? 'auto' : 'hidden';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prevHeightRef.current === 0 || reducedMotion) {
      wrapEl.style.height = `${nextHeight}px`;
      prevHeightRef.current = nextHeight;
      return;
    }

    if (Math.abs(nextHeight - prevHeightRef.current) > 1.5) {
      const fromHeight = prevHeightRef.current;
      prevHeightRef.current = nextHeight;
      gsap.killTweensOf(wrapEl);
      gsap.fromTo(
        wrapEl,
        { height: fromHeight },
        {
          height: nextHeight,
          duration: 0.24,
          ease: 'power3.out',
          overwrite: 'auto',
        },
      );
    } else {
      wrapEl.style.height = `${nextHeight}px`;
      prevHeightRef.current = nextHeight;
    }
  }, [activeStep.id, currentValue, isSubmitted, typeTier]);

  // Re-sync mirror height on viewport resize, font-size transitions, & webfont load
  useEffect(() => {
    if (isSubmitted) return;
    const syncOnResize = () => {
      const wrapEl = sizerWrapRef.current;
      const mirrorEl = mirrorRef.current;
      const fieldEl = textareaRef.current;
      if (!wrapEl || !mirrorEl || !fieldEl) return;
      const maxPx = Math.min(232, Math.max(132, Math.round(window.innerHeight * 0.28)));
      const nextHeight = Math.min(mirrorEl.offsetHeight, maxPx);
      gsap.killTweensOf(wrapEl);
      wrapEl.style.height = `${nextHeight}px`;
      fieldEl.style.overflowY = mirrorEl.offsetHeight > maxPx ? 'auto' : 'hidden';
      prevHeightRef.current = nextHeight;
    };

    const mirrorEl = mirrorRef.current;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && mirrorEl
        ? new ResizeObserver(() => syncOnResize())
        : null;
    if (mirrorEl) resizeObserver?.observe(mirrorEl);

    window.addEventListener('resize', syncOnResize);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) syncOnResize();
    });
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncOnResize);
    };
  }, [isSubmitted, stepIndex]);

  // Initial GSAP stage entrance
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || isSubmitted) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('[data-funnel-progress]', {
          opacity: 0,
          y: 6,
          duration: 0.42,
          clearProps: 'transform,opacity',
        })
          .from(
            '[data-funnel-line]',
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
              stagger: 0.07,
              clearProps: 'transform,opacity',
            },
            0.05,
          )
          .from(
            '[data-funnel-field]',
            {
              y: 14,
              opacity: 0,
              duration: 0.54,
              clearProps: 'transform,opacity',
            },
            0.14,
          );
      });
    }, stageRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Oddy-faithful headline blur & dim when typing so focus locks onto entered text
  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl || isSubmitted) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.to(headingEl, {
        opacity: hasTyped ? 0.5 : 1,
        duration: 0.2,
        overwrite: 'auto',
      });
      return;
    }

    gsap.to(headingEl, {
      filter: hasTyped ? 'blur(5px)' : 'blur(0px)',
      opacity: hasTyped ? 0.28 : 1,
      y: hasTyped ? -8 : 0,
      scale: hasTyped ? 0.985 : 1,
      duration: 0.42,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [hasTyped, isSubmitted]);

  // Smooth step-change reveal on input field
  useLayoutEffect(() => {
    const fieldEl = stepFieldWrapRef.current;
    if (!fieldEl || isSubmitted || !hasNavigatedStepRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fieldEl,
        { opacity: 0, y: 12, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.38,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        },
      );
    }, stepFieldWrapRef);

    return () => ctx.revert();
  }, [isSubmitted, stepIndex]);

  // Smooth pill reveal inside reserved slot (zero layout shift)
  useEffect(() => {
    const ctaEl = ctaRef.current;
    if (!ctaEl || isSubmitted) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(ctaEl, { opacity: hasTyped ? 1 : 0, y: 0, filter: 'none' });
      return;
    }

    gsap.to(ctaEl, {
      opacity: hasTyped ? 1 : 0,
      y: hasTyped ? 0 : 10,
      filter: hasTyped ? 'blur(0px)' : 'blur(4px)',
      duration: hasTyped ? 0.32 : 0.18,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [hasTyped, isSubmitted, stepIndex]);

  // Move focus cleanly to incoming input after user-triggered step progression on desktop
  useEffect(() => {
    advancingFromStepRef.current = null;
    if (isSubmitted || !hasNavigatedStepRef.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const frame = requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [activeStep.id, isSubmitted, stepIndex]);

  // Refined, minimal "Submission accepted." reveal + SVG check draw + single crimson halo ring
  useLayoutEffect(() => {
    const acceptedEl = acceptedRef.current;
    if (!isSubmitted || !acceptedEl) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const pathEl = checkPathRef.current;
        if (pathEl) {
          const pathLen = pathEl.getTotalLength();
          gsap.set(pathEl, {
            strokeDasharray: pathLen,
            strokeDashoffset: pathLen,
          });
        }

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('[data-accept-badge]', {
          scale: 0.56,
          opacity: 0,
          duration: 0.42,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
        })
          .fromTo(
            '[data-accept-ring]',
            { scale: 0.92, opacity: 0.55 },
            {
              scale: 1.82,
              opacity: 0,
              duration: 0.78,
              ease: 'power2.out',
            },
            0.08,
          );

        if (pathEl) {
          tl.to(
            pathEl,
            {
              strokeDashoffset: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            0.14,
          );
        }

        tl.fromTo(
          '[data-accept-char]',
          {
            opacity: 0,
            x: -6,
            filter: 'blur(8px)',
          },
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            duration: 0.4,
            stagger: 0.024,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
          },
          0.12,
        ).from(
          '[data-accept-fade]',
          {
            y: 10,
            opacity: 0,
            filter: 'blur(4px)',
            duration: 0.44,
            stagger: 0.075,
            clearProps: 'transform,opacity,filter',
          },
          0.44,
        );
      });
    }, acceptedRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Automatic redirect to the user's email client right after the reveal settles
  useEffect(() => {
    if (!isSubmitted) return;

    redirectTimerRef.current = window.setTimeout(() => {
      redirectTimerRef.current = null;
      setRedirectTriggered(true);
      launchMailClient(mailtoHref);
    }, MAILTO_REDIRECT_DELAY_MS);

    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, [isSubmitted, launchMailClient, mailtoHref]);

  const sanitizeStepInput = (step: StepConfig, rawValue: string) =>
    step.allowNewlines ? rawValue : rawValue.replace(/\r?\n/g, '');

  const updateCurrentValue = (rawValue: string) => {
    const fieldId = activeStep.id;
    const nextValue = sanitizeStepInput(activeStep, rawValue);
    setForm((prev) => ({ ...prev, [fieldId]: nextValue }));
    if (errorMessage) {
      const nextErr = validateStep(fieldId, nextValue);
      if (!nextErr) setErrorMessage('');
    }
  };

  const transitionStep = (nextIdx: number, isForward = false) => {
    const fieldEl = stepFieldWrapRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hasNavigatedStepRef.current = true;
    prevHeightRef.current = 0;
    setErrorMessage('');

    if (isForward) {
      onStepAdvance?.();
    }

    if (!fieldEl || reducedMotion) {
      setStepIndex(nextIdx);
      return;
    }

    gsap.killTweensOf(fieldEl);
    gsap.to(fieldEl, {
      opacity: 0,
      y: isForward ? -10 : 10,
      filter: 'blur(4px)',
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => {
        setStepIndex(nextIdx);
      },
    });
  };

  const advanceOrSubmit = () => {
    if (advancingFromStepRef.current === stepIndex) return;

    const validationError = validateStep(activeStep.id, currentValue);
    if (validationError) {
      setErrorMessage(validationError);
      textareaRef.current?.focus();
      return;
    }

    advancingFromStepRef.current = stepIndex;
    setErrorMessage('');

    if (stepIndex < STEPS.length - 1) {
      transitionStep(stepIndex + 1, true);
      return;
    }

    const stageEl = stageRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    onSubmittedChange?.(true);

    if (!stageEl || reducedMotion) {
      setRedirectTriggered(false);
      setIsSubmitted(true);
      return;
    }

    gsap.killTweensOf(stageEl);
    gsap.to(stageEl, {
      opacity: 0,
      y: -14,
      filter: 'blur(6px)',
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        setRedirectTriggered(false);
        setIsSubmitted(true);
      },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    advanceOrSubmit();
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter') return;
    if (activeStep.allowNewlines && event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    advanceOrSubmit();
  };

  const handleChipSelect = (option: string) => {
    setForm((prev) => ({ ...prev, [activeStep.id]: option }));
    setErrorMessage('');
    if (window.matchMedia('(pointer: fine)').matches) {
      textareaRef.current?.focus();
    }
  };

  const handleCopyInquiry = async () => {
    try {
      await navigator.clipboard.writeText(plainSummaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3200);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    hasNavigatedStepRef.current = true;
    advancingFromStepRef.current = null;
    prevHeightRef.current = 0;
    setIsSubmitted(false);
    setRedirectTriggered(false);
    setCopied(false);
    setErrorMessage('');
    setStepIndex(0);
    setForm({ name: '', focus: '', email: '', brief: '' });
    onSubmittedChange?.(false);
  };

  if (isSubmitted) {
    const summaryRows = [
      { key: 'name', value: form.name.trim() },
      { key: 'focus', value: form.focus.trim() },
      { key: 'email', value: form.email.trim() },
      { key: 'brief', value: form.brief.trim() },
    ];

    return (
      <section
        key="stage-accepted"
        ref={acceptedRef}
        aria-live="polite"
        aria-labelledby="submission-accepted-heading"
        className="mx-auto flex w-full max-w-[460px] flex-col items-center px-1 py-6 text-center"
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span
            data-accept-ring
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-[var(--funnel-accent-red)] opacity-0"
          />
          <div
            data-accept-badge
            aria-hidden="true"
            className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[var(--funnel-accent-red)] text-[var(--prim-white-100)]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                ref={checkPathRef}
                d="M5.5 12.5L10 17L18.5 8"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <h1
          id="submission-accepted-heading"
          className="mt-7 text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.03] tracking-[-0.04em]"
        >
          <span className="sr-only">Submission accepted.</span>
          <SweepLine text="Submission" className="font-bold text-[var(--prim-white-100)]" />
          <SweepLine
            text="accepted."
            className="font-normal text-[var(--funnel-heading-secondary)]"
          />
        </h1>

        <p
          data-accept-fade
          className="mt-4 text-[0.96875rem] font-normal text-[rgba(255,255,255,0.68)]"
        >
          {redirectTriggered
            ? 'Opening your email app.'
            : 'Preparing your email…'}
        </p>

        {/* Ultra-minimal floating summary directly on #0A0808 */}
        <dl
          data-accept-fade
          className="mt-7 flex w-full max-w-[380px] flex-col gap-1.5 text-[0.8125rem]"
        >
          {summaryRows.map((row) => (
            <div
              key={row.key}
              className="grid grid-cols-[50px_minmax(0,1fr)] items-baseline gap-3 text-left"
            >
              <dt className="text-[rgba(255,255,255,0.38)]">{row.key}</dt>
              <dd className="min-w-0 whitespace-pre-wrap break-words font-medium text-[rgba(255,255,255,0.9)]">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div
          data-accept-fade
          className="mt-8 flex flex-wrap items-center justify-center gap-5"
        >
          <a
            href={mailtoHref}
            aria-label="Open Email App"
            className="chr-hover funnel-pill-btn"
          >
            <KineticCharacters label="Open Email App" />
          </a>

          <button
            type="button"
            aria-label={copied ? 'Copied' : 'Copy Message'}
            onClick={handleCopyInquiry}
            className="chr-hover funnel-kinetic-btn inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[0.875rem] font-medium"
          >
            <KineticCharacters label={copied ? 'Copied' : 'Copy'} />
          </button>

          <button
            type="button"
            aria-label="New message"
            onClick={handleReset}
            className="chr-hover funnel-kinetic-btn inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[0.875rem] font-medium"
          >
            <KineticCharacters label="New message" />
          </button>
        </div>
      </section>
    );
  }

  const mirrorDisplay = currentValue.length > 0 ? `${currentValue}\u200B` : activeStep.placeholder;

  return (
    <section
      key="stage-active"
      ref={stageRef}
      aria-labelledby="funnel-step-heading"
      className="mx-auto flex w-full max-w-[920px] flex-col items-center text-center"
    >
      {/* Quiet 4-Step Hairline Progress Indicator (Hero crimson active bar) */}
      <div
        data-funnel-progress
        role="group"
        aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}
        className="mb-7 flex items-center gap-2"
      >
        {STEPS.map((step, idx) => {
          const isCurrent = idx === stepIndex;
          const isPast = idx < stepIndex;
          return (
            <button
              key={step.id}
              type="button"
              disabled={!isPast}
              aria-label={`Step ${idx + 1}: ${step.label}`}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => {
                if (isPast) transitionStep(idx, false);
              }}
              className={`h-[2px] border-0 p-0 transition-all duration-300 ${
                isCurrent
                  ? 'w-7 bg-[var(--funnel-accent-red)]'
                  : isPast
                    ? 'w-5 cursor-pointer bg-[rgba(255,255,255,0.44)] hover:bg-[var(--prim-white-100)]'
                    : 'w-5 cursor-default bg-[rgba(255,255,255,0.14)]'
              }`}
            />
          );
        })}
      </div>

      {/* Two-Line Centered Editorial Headline (Single Font: Archivo, zero orange) */}
      <h1
        ref={headingRef}
        id="funnel-step-heading"
        className="text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.08] tracking-[-0.036em] text-balance will-change-[transform,opacity,filter]"
      >
        <span data-funnel-line className="block font-bold text-[var(--funnel-heading-primary)]">
          {activeStep.headlineTop(form)}
        </span>
        <span data-funnel-line className="block font-normal text-[var(--funnel-heading-secondary)]">
          {activeStep.headlineSub}
        </span>
      </h1>

      {/* Frameless Centered Display Form (Zero Boxes, Zero Borders, Multi-Line Wrapping) */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-9 flex w-full flex-col items-center sm:mt-11"
      >
        <div
          ref={stepFieldWrapRef}
          data-funnel-field
          key={activeStep.id}
          className="flex w-full flex-col items-center will-change-[transform,opacity,filter]"
        >
          <label htmlFor={`funnel-input-${activeStep.id}`} className="sr-only">
            {activeStep.label}
          </label>

          <div
            data-tier={typeTier}
            data-empty={!currentValue.length ? 'true' : 'false'}
            onClick={() => textareaRef.current?.focus()}
            className="funnel-grow-group"
          >
            <span
              aria-hidden="true"
              className={`funnel-grow-icon${hasTyped ? ' funnel-grow-icon--active' : ''}`}
            >
              <StepIcon stepId={activeStep.id} />
            </span>

            <div ref={sizerWrapRef} className="funnel-grow-sizer-wrap">
              <span
                ref={mirrorRef}
                aria-hidden="true"
                className={`funnel-grow-mirror${
                  activeStep.id === 'email' ? ' funnel-grow-mirror--anywhere' : ''
                }`}
              >
                {mirrorDisplay}
              </span>

              <textarea
                ref={textareaRef}
                id={`funnel-input-${activeStep.id}`}
                name={activeStep.id}
                rows={1}
                cols={1}
                inputMode={activeStep.inputMode}
                autoComplete={activeStep.autoComplete}
                spellCheck={activeStep.spellCheck}
                enterKeyHint={activeStep.enterKeyHint}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? 'funnel-field-error' : undefined}
                value={currentValue}
                onChange={(event) => updateCurrentValue(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={activeStep.placeholder}
                className={`funnel-field-control funnel-textarea${
                  activeStep.id === 'email' ? ' funnel-textarea--anywhere' : ''
                }`}
              />
            </div>
          </div>

          {/* Borderless Flat Hero-Shadow Quick-Pick Options on Inquiry Focus Step */}
          {activeStep.quickOptions && (
            <div
              role="group"
              aria-label="Suggested inquiry focus options"
              className="mt-7 flex flex-wrap items-center justify-center gap-2"
            >
              {activeStep.quickOptions.map((option) => {
                const isSelected = currentValue.trim() === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleChipSelect(option)}
                    className={`press-tactile inline-flex min-h-[38px] cursor-pointer items-center rounded-[var(--radius-md)] border-0 px-4 text-[0.8125rem] font-medium transition-colors duration-200 ${
                      isSelected
                        ? 'bg-[var(--funnel-chip-selected-bg)] text-[var(--funnel-chip-selected-ink)]'
                        : 'bg-[var(--funnel-chip-bg)] text-[rgba(255,255,255,0.78)] hover:bg-[var(--funnel-chip-bg-hover)] hover:text-[var(--prim-white-100)]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Inline Field Validation Error */}
        {errorMessage && (
          <p
            id="funnel-field-error"
            role="alert"
            className="mt-4 text-[0.875rem] font-medium text-[var(--funnel-error-ink)]"
          >
            {errorMessage}
          </p>
        )}

        {/* Reserved Action Slot — Clean Pill Button (NO arrow icon), Zero Vertical Jump */}
        <div className="relative mt-8 flex min-h-[52px] w-full flex-col items-center justify-start sm:mt-9">
          <div
            ref={ctaRef}
            inert={!hasTyped || undefined}
            className={`flex flex-wrap items-center justify-center gap-5 ${
              hasTyped ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
            aria-hidden={!hasTyped || undefined}
          >
            {stepIndex > 0 && (
              <button
                type="button"
                aria-label="Back"
                onClick={() => transitionStep(stepIndex - 1, false)}
                className="chr-hover funnel-kinetic-btn inline-flex min-h-[46px] cursor-pointer items-center px-2 text-[0.9375rem] font-medium tracking-[-0.01em]"
              >
                <KineticCharacters label="← Back" />
              </button>
            )}

            <button
              type="submit"
              aria-label={activeStep.ctaLabel}
              className="chr-hover funnel-pill-btn"
            >
              <KineticCharacters label={activeStep.ctaLabel} />
            </button>
          </div>

          {!hasTyped && stepIndex > 0 && (
            <button
              type="button"
              aria-label="Back"
              onClick={() => transitionStep(stepIndex - 1, false)}
              className="chr-hover funnel-kinetic-btn absolute top-0 left-1/2 inline-flex min-h-[44px] -translate-x-1/2 cursor-pointer items-center px-2 text-[0.9375rem] font-medium tracking-[-0.01em]"
            >
              <KineticCharacters label="← Back" />
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
