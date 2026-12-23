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
import { LetsTalkActionButton } from './LetsTalkCard';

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
  inputType: 'text' | 'email';
  autoComplete: string;
  spellCheck: boolean;
  enterKeyHint: 'next' | 'send';
  ctaLabel: string;
  hintText: string;
  quickOptions?: readonly string[];
}

const STEPS: readonly StepConfig[] = [
  {
    id: 'name',
    label: 'Your Name',
    headlineTop: () => 'Start a conversation.',
    headlineSub: 'Who’s reaching out?',
    placeholder: 'your name',
    inputType: 'text',
    autoComplete: 'name',
    spellCheck: true,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
    hintText: 'Press Enter ↵ to continue',
  },
  {
    id: 'focus',
    label: 'Inquiry Focus',
    headlineTop: (data) => {
      const first = data.name.trim().split(/\s+/)[0];
      return first ? `Good to meet you, ${first}.` : 'Good to meet you.';
    },
    headlineSub: 'What brings you here?',
    placeholder: 'role or project focus',
    inputType: 'text',
    autoComplete: 'off',
    spellCheck: true,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
    hintText: 'Press Enter ↵ to continue',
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
    placeholder: 'name@company.com',
    inputType: 'email',
    autoComplete: 'email',
    spellCheck: false,
    enterKeyHint: 'next',
    ctaLabel: 'Okay, next',
    hintText: 'Press Enter ↵ to continue',
  },
  {
    id: 'brief',
    label: 'Project Brief',
    headlineTop: () => 'One last detail.',
    headlineSub: 'Share a quick brief.',
    placeholder: 'role, timeline, or idea…',
    inputType: 'text',
    autoComplete: 'off',
    spellCheck: true,
    enterKeyHint: 'send',
    ctaLabel: 'Submit',
    hintText: 'Enter ↵ to send · Shift + Enter for new line',
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateStep(stepId: StepId, rawValue: string): string {
  const value = rawValue.trim();
  if (!value) {
    switch (stepId) {
      case 'name':
        return 'Enter your name before moving forward.';
      case 'focus':
        return 'Select a focus option or type your role / inquiry.';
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

function StepBadgeIcon({ stepId }: { stepId: StepId }) {
  switch (stepId) {
    case 'name':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3.6" fill="currentColor" />
          <path
            d="M5.25 19.15C5.25 15.95 8.27 13.85 12 13.85C15.73 13.85 18.75 15.95 18.75 19.15"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'focus':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.25L14.35 9.65L20.75 12L14.35 14.35L12 20.75L9.65 14.35L3.25 12L9.65 9.65L12 3.25Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'email':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect
            x="3.5"
            y="5.75"
            width="17"
            height="12.5"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M4.5 7.25L12 12.75L19.5 7.25"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'brief':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.5 6.5C4.5 5.395 5.395 4.5 6.5 4.5H17.5C18.605 4.5 19.5 5.395 19.5 6.5V14.5C19.5 15.605 18.605 16.5 17.5 16.5H9.5L5.25 19.75V16.5H6.5C5.395 16.5 4.5 15.605 4.5 14.5V6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

interface ContactFunnelStageProps {
  onSubmittedChange?: (submitted: boolean) => void;
}

export function ContactFunnelStage({ onSubmittedChange }: ContactFunnelStageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FunnelFormState>({
    name: '',
    focus: '',
    email: '',
    brief: '',
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepFieldWrapRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const acceptedRef = useRef<HTMLElement>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasNavigatedStepRef = useRef(false);
  const advancingFromStepRef = useRef<number | null>(null);

  const activeStep = STEPS[stepIndex];
  const currentValue = form[activeStep.id];
  const hasTyped = currentValue.trim().length > 0;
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

  // Responsive auto-height measurement for multi-line brief textarea
  const syncBriefTextareaHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const maxPx = Math.min(240, Math.max(132, Math.round(window.innerHeight * 0.3)));
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, maxPx);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxPx ? 'auto' : 'hidden';
  }, []);

  useLayoutEffect(() => {
    if (activeStep.id !== 'brief' || isSubmitted) return;
    syncBriefTextareaHeight();

    const el = textareaRef.current;
    if (!el) return;

    const handleResize = () => syncBriefTextareaHeight();
    window.addEventListener('resize', handleResize);
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncBriefTextareaHeight())
        : null;
    observer?.observe(el);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) syncBriefTextareaHeight();
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [activeStep.id, form.brief, isSubmitted, syncBriefTextareaHeight]);

  // Warn only when unsaved edits exist before final submission
  useEffect(() => {
    if (!hasAnyDraft || isSubmitted) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasAnyDraft, isSubmitted]);

  // Initial GSAP stage entrance
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || isSubmitted) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('[data-funnel-counter]', {
          y: 8,
          opacity: 0,
          duration: 0.44,
          clearProps: 'transform,opacity',
        })
          .from(
            '[data-funnel-line]',
            {
              y: 18,
              opacity: 0,
              duration: 0.62,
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
              duration: 0.56,
              clearProps: 'transform,opacity',
            },
            0.14,
          );
      });
    }, stageRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Gentle headline softening when typing to keep focus on the active input
  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl || isSubmitted) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.to(headingEl, {
        opacity: hasTyped ? 0.55 : 1,
        duration: 0.2,
        overwrite: 'auto',
      });
      return;
    }

    gsap.to(headingEl, {
      filter: hasTyped ? 'blur(3.5px)' : 'blur(0px)',
      opacity: hasTyped ? 0.34 : 1,
      y: hasTyped ? -6 : 0,
      scale: hasTyped ? 0.99 : 1,
      duration: 0.4,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [hasTyped, isSubmitted]);

  // Smooth step-change transition
  useLayoutEffect(() => {
    const fieldEl = stepFieldWrapRef.current;
    if (!fieldEl || isSubmitted || !hasNavigatedStepRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fieldEl,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, stepFieldWrapRef);

    return () => ctx.revert();
  }, [isSubmitted, stepIndex]);

  // Smooth CTA reveal inside reserved height slot (zero layout shift)
  useEffect(() => {
    const ctaEl = ctaRef.current;
    if (!ctaEl || isSubmitted) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(ctaEl, { opacity: hasTyped ? 1 : 0, y: 0 });
      return;
    }

    gsap.to(ctaEl, {
      opacity: hasTyped ? 1 : 0,
      y: hasTyped ? 0 : 8,
      duration: hasTyped ? 0.3 : 0.18,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [hasTyped, isSubmitted, stepIndex]);

  // Submission Accepted entrance
  useLayoutEffect(() => {
    const acceptedEl = acceptedRef.current;
    if (!isSubmitted || !acceptedEl) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('[data-accept-badge]', {
          scale: 0.78,
          opacity: 0,
          duration: 0.44,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity',
        })
          .from(
            '[data-accept-sweep]',
            {
              y: 16,
              opacity: 0,
              duration: 0.56,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            '[data-accept-card]',
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            0.22,
          );
      });
    }, acceptedRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Move focus cleanly to incoming input after user-triggered step progression on desktop
  useEffect(() => {
    advancingFromStepRef.current = null;
    if (isSubmitted || !hasNavigatedStepRef.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const frame = requestAnimationFrame(() => {
      if (activeStep.id === 'brief') {
        textareaRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [activeStep.id, isSubmitted, stepIndex]);

  const updateCurrentValue = (nextValue: string) => {
    const fieldId = activeStep.id;
    setForm((prev) => ({ ...prev, [fieldId]: nextValue }));
    if (errorMessage) {
      const nextErr = validateStep(fieldId, nextValue);
      if (!nextErr) setErrorMessage('');
    }
  };

  const transitionStep = (nextIdx: number) => {
    const fieldEl = stepFieldWrapRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hasNavigatedStepRef.current = true;
    setErrorMessage('');

    if (!fieldEl || reducedMotion) {
      setStepIndex(nextIdx);
      return;
    }

    gsap.killTweensOf(fieldEl);
    gsap.to(fieldEl, {
      opacity: 0,
      y: -10,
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
      if (activeStep.id === 'brief') {
        textareaRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
      return;
    }

    advancingFromStepRef.current = stepIndex;
    setErrorMessage('');

    if (stepIndex < STEPS.length - 1) {
      transitionStep(stepIndex + 1);
      return;
    }

    const stageEl = stageRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!stageEl || reducedMotion) {
      setIsSubmitted(true);
      onSubmittedChange?.(true);
      return;
    }

    gsap.killTweensOf(stageEl);
    gsap.to(stageEl, {
      opacity: 0,
      y: -12,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        setIsSubmitted(true);
        onSubmittedChange?.(true);
      },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    advanceOrSubmit();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      event.preventDefault();
    }
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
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
      inputRef.current?.focus();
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
    hasNavigatedStepRef.current = true;
    advancingFromStepRef.current = null;
    setIsSubmitted(false);
    setCopied(false);
    setErrorMessage('');
    setStepIndex(0);
    setForm({ name: '', focus: '', email: '', brief: '' });
    onSubmittedChange?.(false);
  };

  if (isSubmitted) {
    const summaryRows = [
      { key: 'Name', value: form.name.trim() },
      { key: 'Focus', value: form.focus.trim() },
      { key: 'Email', value: form.email.trim() },
      { key: 'Brief', value: form.brief.trim() },
    ];

    return (
      <section
        key="stage-accepted"
        ref={acceptedRef}
        aria-live="polite"
        aria-labelledby="submission-accepted-heading"
        className="mx-auto flex w-full max-w-[580px] flex-col items-center px-1 py-4 text-center"
      >
        <div
          data-accept-badge
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--prim-hero-espresso)] text-[var(--prim-hero-alabaster)]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M5.5 12.5L10 17L18.5 8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1
          id="submission-accepted-heading"
          className="mt-6 text-[clamp(2.1rem,4.6vw,3.5rem)] leading-[1.03] tracking-[-0.038em] text-balance"
        >
          <span data-accept-sweep className="block font-bold text-[var(--prim-hero-espresso)]">
            Submission
          </span>
          <span data-accept-sweep className="block font-medium text-[var(--funnel-heading-secondary)]">
            accepted.
          </span>
        </h1>

        <p
          data-accept-card
          className="mt-4 max-w-[44ch] text-[0.96875rem] leading-relaxed text-[var(--f-fg2)] text-balance"
        >
          Your inquiry is ready — send it directly to {PORTFOLIO.contact.email} or copy below.
        </p>

        {/* Flat Borderless White Summary Card on Light Alabaster */}
        <div
          data-accept-card
          className="mt-8 w-full rounded-[var(--radius-md)] bg-[var(--prim-hero-card)] p-6 text-left sm:p-7"
        >
          <dl className="divide-y divide-[rgba(22,13,11,0.09)]">
            {summaryRows.map((row) => (
              <div
                key={row.key}
                className="grid grid-cols-[72px_minmax(0,1fr)] items-baseline gap-4 py-3.5 first:pt-0 last:pb-0 text-[0.9375rem]"
              >
                <dt className="text-[0.75rem] font-medium uppercase tracking-[0.12em] text-[var(--f-fg3)]">
                  {row.key}
                </dt>
                <dd className="min-w-0 whitespace-pre-wrap break-words font-medium leading-snug text-[var(--prim-hero-espresso)]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(22,13,11,0.09)] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <LetsTalkActionButton
                href={mailtoHref}
                label="Send via Email"
                ariaLabel="Send via Email"
                labelVariant="characters"
                direction="ne"
                size="default"
              />

              <button
                type="button"
                aria-label={copied ? 'Copied' : 'Copy Message'}
                onClick={handleCopyInquiry}
                className="chr-hover funnel-stone-btn press-tactile inline-flex min-h-[46px] cursor-pointer items-center justify-center px-5 text-[0.875rem] font-semibold tracking-[-0.015em]"
              >
                <KineticCharacters label={copied ? 'Copied' : 'Copy Message'} />
              </button>
            </div>

            <button
              type="button"
              aria-label="New message"
              onClick={handleReset}
              className="chr-hover funnel-kinetic-btn inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[0.875rem] font-medium tracking-[-0.01em]"
            >
              <KineticCharacters label="New message" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      key="stage-active"
      ref={stageRef}
      aria-labelledby="funnel-step-heading"
      className="mx-auto flex w-full max-w-[820px] flex-col items-center text-center"
    >
      {/* Quiet Tabular Step Counter */}
      <p
        data-funnel-counter
        aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}
        className="mb-4 text-[0.75rem] font-medium tracking-[0.16em] text-[rgba(22,13,11,0.44)] tabular-nums"
      >
        {String(stepIndex + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
      </p>

      {/* Two-Line Editorial Display Headline */}
      <h1
        ref={headingRef}
        id="funnel-step-heading"
        className="text-[clamp(2rem,4.5vw,3.65rem)] leading-[1.04] tracking-[-0.038em] text-balance will-change-[transform,opacity,filter]"
      >
        <span data-funnel-line className="block font-bold text-[var(--funnel-heading-primary)]">
          {activeStep.headlineTop(form)}
        </span>
        <span data-funnel-line className="block font-medium text-[var(--funnel-heading-secondary)]">
          {activeStep.headlineSub}
        </span>
      </h1>

      {/* Minimal Borderless Interactive Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 flex w-full flex-col items-center sm:mt-10"
      >
        <div
          ref={stepFieldWrapRef}
          data-funnel-field
          key={activeStep.id}
          className="flex w-full flex-col items-center will-change-[transform,opacity]"
        >
          <label htmlFor={`funnel-input-${activeStep.id}`} className="sr-only">
            {activeStep.label}
          </label>

          {activeStep.id === 'brief' ? (
            /* Refined Borderless Flat Surface + Responsive Auto-Growing Multi-Line Textarea */
            <div className="funnel-field-surface flex w-full max-w-[600px] cursor-text items-start gap-3.5 px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4">
              <span
                aria-hidden="true"
                className={`funnel-field-icon mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-250 sm:h-10 sm:w-10 ${
                  hasTyped
                    ? 'bg-[var(--funnel-icon-active-bg)] text-[var(--funnel-icon-active-ink)]'
                    : 'bg-[rgba(22,13,11,0.06)] text-[var(--funnel-icon-idle-ink)]'
                }`}
              >
                <StepBadgeIcon stepId={activeStep.id} />
              </span>

              <textarea
                ref={textareaRef}
                id={`funnel-input-${activeStep.id}`}
                name={activeStep.id}
                rows={1}
                autoComplete={activeStep.autoComplete}
                spellCheck={activeStep.spellCheck}
                enterKeyHint={activeStep.enterKeyHint}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? 'funnel-field-error' : undefined}
                value={currentValue}
                onChange={(event) => updateCurrentValue(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={activeStep.placeholder}
                className="funnel-field-control funnel-textarea w-full min-w-0 flex-1 resize-none border-0 bg-transparent px-0 py-1 text-left text-[clamp(1.0625rem,1.65vw,1.3125rem)] font-semibold leading-[1.52] tracking-[-0.015em] text-[var(--prim-hero-espresso)] caret-[var(--prim-hero-espresso)] break-words sm:py-1.5"
              />
            </div>
          ) : (
            /* Refined Borderless Flat Surface Input for Name / Focus / Email */
            <div
              onClick={() => inputRef.current?.focus()}
              className="funnel-field-surface flex w-full max-w-[540px] cursor-text items-center gap-3.5 px-4 py-3 sm:gap-4 sm:px-5 sm:py-3.5"
            >
              <span
                aria-hidden="true"
                className={`funnel-field-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-250 sm:h-10 sm:w-10 ${
                  hasTyped
                    ? 'bg-[var(--funnel-icon-active-bg)] text-[var(--funnel-icon-active-ink)]'
                    : 'bg-[rgba(22,13,11,0.06)] text-[var(--funnel-icon-idle-ink)]'
                }`}
              >
                <StepBadgeIcon stepId={activeStep.id} />
              </span>

              <input
                ref={inputRef}
                id={`funnel-input-${activeStep.id}`}
                name={activeStep.id}
                type={activeStep.inputType}
                autoComplete={activeStep.autoComplete}
                spellCheck={activeStep.spellCheck}
                enterKeyHint={activeStep.enterKeyHint}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? 'funnel-field-error' : undefined}
                value={currentValue}
                onChange={(event) => updateCurrentValue(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={activeStep.placeholder}
                className="funnel-field-control w-full min-w-0 flex-1 border-0 bg-transparent px-0 py-1 text-left text-[clamp(1.1875rem,1.9vw,1.5rem)] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--prim-hero-espresso)] caret-[var(--prim-hero-espresso)]"
              />
            </div>
          )}

          {/* Borderless Flat Stone Quick-Pick Options on Inquiry Focus Step */}
          {activeStep.quickOptions && (
            <div
              role="group"
              aria-label="Suggested inquiry focus options"
              className="mt-6 flex flex-wrap items-center justify-center gap-2"
            >
              {activeStep.quickOptions.map((option) => {
                const isSelected = currentValue.trim() === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleChipSelect(option)}
                    className={`press-tactile inline-flex min-h-[40px] cursor-pointer items-center rounded-[var(--radius-sm)] border-0 px-4 text-[0.84375rem] font-medium transition-colors duration-200 ${
                      isSelected
                        ? 'bg-[var(--funnel-chip-selected-bg)] text-[var(--funnel-chip-selected-ink)]'
                        : 'bg-[var(--funnel-chip-bg)] text-[var(--prim-hero-espresso)] hover:bg-[var(--funnel-chip-bg-hover)]'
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

        {/* Reserved Action Slot — Eliminates Vertical Layout Jump When Typing Begins */}
        <div className="relative mt-7 flex min-h-[82px] w-full flex-col items-center justify-start">
          <div
            ref={ctaRef}
            inert={!hasTyped || undefined}
            className={`flex flex-col items-center gap-2.5 ${
              hasTyped ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
            aria-hidden={!hasTyped || undefined}
          >
            <div className="flex flex-wrap items-center justify-center gap-4">
              {stepIndex > 0 && (
                <button
                  type="button"
                  aria-label="Back"
                  onClick={() => transitionStep(stepIndex - 1)}
                  className="chr-hover funnel-kinetic-btn inline-flex min-h-[46px] cursor-pointer items-center px-2 text-[0.9375rem] font-medium tracking-[-0.01em]"
                >
                  <KineticCharacters label="← Back" />
                </button>
              )}

              <LetsTalkActionButton
                type="submit"
                label={activeStep.ctaLabel}
                labelVariant="characters"
                direction="ne"
                size="default"
                ariaLabel={activeStep.ctaLabel}
              />
            </div>

            <span className="text-[0.75rem] font-medium text-[rgba(22,13,11,0.48)]">
              {activeStep.hintText}
            </span>
          </div>

          {/* Always-Accessible Back Control While Empty on Steps > 0 */}
          {!hasTyped && stepIndex > 0 && (
            <button
              type="button"
              aria-label="Back"
              onClick={() => transitionStep(stepIndex - 1)}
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
