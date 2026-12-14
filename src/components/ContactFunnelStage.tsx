import { type FormEvent, type KeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { PORTFOLIO } from '../data/portfolio';
import { ArrowDiagonalIcon } from './ArrowDiagonalIcon';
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
    inputType: 'email',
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
    placeholder: 'role, timeline, or idea…',
    inputType: 'text',
    autoComplete: 'off',
    spellCheck: true,
    enterKeyHint: 'send',
    ctaLabel: 'Submit',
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
          <circle cx="12" cy="8.5" r="3.75" fill="currentColor" />
          <path
            d="M5 19.25C5 15.9 8.134 13.75 12 13.75C15.866 13.75 19 15.9 19 19.25"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'focus':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.25L14.35 9.65L20.75 12L14.35 14.35L12 20.75L9.65 14.35L3.25 12L9.65 9.65L12 3.25Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'email':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect
            x="3.5"
            y="5.75"
            width="17"
            height="12.5"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <path
            d="M4.5 7.25L12 12.75L19.5 7.25"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'brief':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.5 6.5C4.5 5.395 5.395 4.5 6.5 4.5H17.5C18.605 4.5 19.5 5.395 19.5 6.5V14.5C19.5 15.605 18.605 16.5 17.5 16.5H9.5L5.25 19.75V16.5H6.5C5.395 16.5 4.5 15.605 4.5 14.5V6.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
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
    form.name.trim() || form.focus.trim() || form.email.trim() || form.brief.trim()
  );

  // Build mailto payload from sanitized trimmed entries
  const { mailtoHref, plainSummaryText } = useMemo(() => {
    const trimmedName = form.name.trim();
    const trimmedFocus = form.focus.trim();
    const trimmedEmail = form.email.trim();
    const trimmedBrief = form.brief.trim();

    const subject = encodeURIComponent(
      `Portfolio Inquiry [${trimmedFocus || 'Contact'}] from ${trimmedName || 'Visitor'}`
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
        tl.from('[data-funnel-line]', {
          y: 22,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.7,
          stagger: 0.08,
          clearProps: 'transform,opacity,filter',
        }).from(
          '[data-funnel-field]',
          {
            y: 16,
            opacity: 0,
            filter: 'blur(6px)',
            duration: 0.62,
            clearProps: 'transform,opacity,filter',
          },
          0.14
        );
      });
    }, stageRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // GSAP headline focus-blur when typing vs crisp when resting
  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl || isSubmitted) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.to(headingEl, {
        opacity: hasTyped ? 0.45 : 1,
        duration: 0.2,
        overwrite: 'auto',
      });
      return;
    }

    gsap.to(headingEl, {
      filter: hasTyped ? 'blur(10px)' : 'blur(0px)',
      opacity: hasTyped ? 0.22 : 1,
      y: hasTyped ? -8 : 0,
      scale: hasTyped ? 0.985 : 1,
      duration: 0.44,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [hasTyped, isSubmitted]);

  // GSAP step-change cross-blur & CTA smooth reveal
  useLayoutEffect(() => {
    const fieldEl = stepFieldWrapRef.current;
    if (!fieldEl || isSubmitted || !hasNavigatedStepRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fieldEl,
        { opacity: 0, filter: 'blur(10px)', y: 12, scale: 0.985 },
        {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
        }
      );
    }, stepFieldWrapRef);

    return () => ctx.revert();
  }, [isSubmitted, stepIndex]);

  // GSAP CTA pill reveal
  useEffect(() => {
    const ctaEl = ctaRef.current;
    if (!ctaEl || isSubmitted) return;
    if (!hasTyped) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.fromTo(
      ctaEl,
      { opacity: 0, y: 10, scale: 0.94, filter: 'blur(5px)' },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.34,
        ease: 'power3.out',
        clearProps: 'transform,filter',
      }
    );
  }, [hasTyped, isSubmitted, stepIndex]);

  // GSAP Submission Accepted choreography
  useLayoutEffect(() => {
    const acceptedEl = acceptedRef.current;
    if (!isSubmitted || !acceptedEl) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('[data-accept-badge]', {
          scale: 0.72,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.48,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity,filter',
        })
          .fromTo(
            '[data-accept-sweep]',
            {
              opacity: 0,
              filter: 'blur(12px)',
              clipPath: 'inset(0 100% 0 0)',
              x: -8,
            },
            {
              opacity: 1,
              filter: 'blur(0px)',
              clipPath: 'inset(0 0% 0 0)',
              x: 0,
              duration: 0.68,
              stagger: 0.12,
              clearProps: 'transform,opacity,filter,clipPath',
            },
            0.1
          )
          .from(
            '[data-accept-card]',
            {
              y: 18,
              opacity: 0,
              filter: 'blur(6px)',
              duration: 0.52,
              stagger: 0.08,
              clearProps: 'transform,opacity,filter',
            },
            0.28
          );
      });
    }, acceptedRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Move focus cleanly to the incoming input after user-triggered step progression on desktop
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

  const transitionStepWithBlur = (nextIdx: number) => {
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
      filter: 'blur(10px)',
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
      transitionStepWithBlur(stepIndex + 1);
      return;
    }

    // Final step submission: reveal editorial confirmation card with email dispatch & copy actions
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
      filter: 'blur(10px)',
      y: -12,
      duration: 0.22,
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
        className="mx-auto flex w-full max-w-[580px] flex-col items-center px-2 py-6 text-center"
      >
        <div
          data-accept-badge
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0A0808] shadow-[0_0_40px_rgba(224,68,18,0.36)]"
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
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
          className="mt-6 text-[clamp(2rem,4.5vw,3.35rem)] leading-[1.04] tracking-[-0.035em] text-balance"
        >
          <span data-accept-sweep className="block font-bold text-white">
            Submission
          </span>
          <span data-accept-sweep className="block font-medium text-[var(--about-eyebrow-ink)]">
            accepted.
          </span>
        </h1>

        <p
          data-accept-card
          className="mt-4 max-w-[44ch] text-[0.96875rem] leading-relaxed text-[var(--project-ink-body)] text-balance"
        >
          Your inquiry is prepared — send it directly to {PORTFOLIO.contact.email} or copy below.
        </p>

        {/* Elevated Obsidian Summary Card matching Portfolio Case Study & Hero Surfaces */}
        <div
          data-accept-card
          className="mt-7 w-full rounded-[var(--radius-md)] border border-white/12 bg-[#0D0B0B]/92 p-5 text-left shadow-[var(--contact-card-shadow)] backdrop-blur-md sm:p-6"
        >
          <dl className="divide-y divide-white/10">
            {summaryRows.map((row) => (
              <div
                key={row.key}
                className="grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-4 py-3 first:pt-0 last:pb-0 text-[0.9rem]"
              >
                <dt className="text-[0.75rem] font-medium uppercase tracking-[0.12em] text-[var(--about-eyebrow-ink)]">
                  {row.key}
                </dt>
                <dd className="min-w-0 break-words font-medium leading-snug text-white">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <LetsTalkActionButton
                href={mailtoHref}
                label="Send via Email"
                direction="ne"
                size="default"
              />

              <button
                type="button"
                onClick={handleCopyInquiry}
                className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] border border-white/16 bg-[var(--surface-elevated-hover)] px-4 text-[0.875rem] font-semibold text-white transition-colors duration-200 hover:border-white/32 hover:bg-[#211917]"
              >
                <span>{copied ? 'Copied' : 'Copy Message'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center px-2 text-[0.84375rem] font-medium text-[var(--about-eyebrow-ink)] transition-colors duration-200 hover:text-white"
            >
              New message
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
      {/* Two-Line Display Headline — Blurs & Dims While Typing to Center Focus on Input */}
      <h1
        ref={headingRef}
        id="funnel-step-heading"
        className="text-[clamp(1.85rem,3.9vw,3.35rem)] leading-[1.06] tracking-[-0.035em] text-balance will-change-[transform,opacity,filter]"
      >
        <span data-funnel-line className="block font-bold text-[var(--funnel-heading-primary)]">
          {activeStep.headlineTop(form)}
        </span>
        <span data-funnel-line className="block font-medium text-[var(--funnel-heading-secondary)]">
          {activeStep.headlineSub}
        </span>
      </h1>

      {/* Centered Single-Field Interactive Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex w-full flex-col items-center sm:mt-8"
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

          {/* Auto-centering inline badge + size={1} grid-hug input/textarea */}
          <div className="flex max-w-full items-center justify-center gap-3 px-2 sm:gap-4">
            <span
              aria-hidden="true"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-300 sm:h-12 sm:w-12 ${
                hasTyped
                  ? 'bg-[var(--funnel-icon-active-bg)] text-[var(--funnel-icon-active-ink)] shadow-[0_0_28px_rgba(246,118,36,0.28)]'
                  : 'bg-[var(--funnel-icon-idle-bg)] text-[var(--funnel-icon-idle-ink)]'
              }`}
            >
              <StepBadgeIcon stepId={activeStep.id} />
            </span>

            {activeStep.id === 'brief' ? (
              <div className="inline-grid max-w-[min(80vw,680px)] items-center">
                <span
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1 min-w-[8ch] whitespace-pre-wrap break-words pr-1 text-left text-[clamp(1.25rem,2.7vw,2.2rem)] font-semibold leading-[1.22] tracking-[-0.025em]"
                >
                  {(currentValue || activeStep.placeholder) + '\u00A0'}
                </span>

                <textarea
                  ref={textareaRef}
                  id={`funnel-input-${activeStep.id}`}
                  name={activeStep.id}
                  rows={1}
                  cols={1}
                  autoComplete={activeStep.autoComplete}
                  spellCheck={activeStep.spellCheck}
                  enterKeyHint={activeStep.enterKeyHint}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? 'funnel-field-error' : undefined}
                  value={currentValue}
                  onChange={(event) => updateCurrentValue(event.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder={activeStep.placeholder}
                  className="col-start-1 row-start-1 w-full min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 text-left text-[clamp(1.25rem,2.7vw,2.2rem)] font-semibold leading-[1.22] tracking-[-0.025em] text-white caret-[var(--prim-ember-400)] placeholder:text-[var(--funnel-input-placeholder)] focus:outline-none"
                />
              </div>
            ) : (
              <div className="inline-grid max-w-[min(78vw,680px)] items-center">
                <span
                  aria-hidden="true"
                  className={`invisible col-start-1 row-start-1 whitespace-pre pr-1 font-semibold leading-[1.15] tracking-[-0.03em] ${
                    currentValue.length > 22
                      ? 'text-[clamp(1.35rem,3.2vw,2.6rem)]'
                      : 'text-[clamp(1.65rem,4.1vw,3.35rem)]'
                  }`}
                >
                  {currentValue || activeStep.placeholder}
                </span>

                <input
                  ref={inputRef}
                  id={`funnel-input-${activeStep.id}`}
                  name={activeStep.id}
                  type={activeStep.inputType}
                  size={1}
                  autoComplete={activeStep.autoComplete}
                  spellCheck={activeStep.spellCheck}
                  enterKeyHint={activeStep.enterKeyHint}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? 'funnel-field-error' : undefined}
                  value={currentValue}
                  onChange={(event) => updateCurrentValue(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={activeStep.placeholder}
                  className={`col-start-1 row-start-1 w-full min-w-0 border-0 bg-transparent p-0 font-semibold leading-[1.15] tracking-[-0.03em] text-white caret-[var(--prim-ember-400)] placeholder:text-[var(--funnel-input-placeholder)] focus:outline-none ${
                    currentValue.length > 22
                      ? 'text-[clamp(1.35rem,3.2vw,2.6rem)]'
                      : 'text-[clamp(1.65rem,4.1vw,3.35rem)]'
                  }`}
                />
              </div>
            )}
          </div>

          {/* Optional Quick-Pick Chips on Inquiry Focus step */}
          {activeStep.quickOptions && (
            <div
              role="group"
              aria-label="Suggested inquiry focus options"
              className="mt-5 flex flex-wrap items-center justify-center gap-2"
            >
              {activeStep.quickOptions.map((option) => {
                const isSelected = currentValue.trim() === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleChipSelect(option)}
                    className={`press-tactile inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-3.5 text-[0.8125rem] font-medium transition-colors duration-200 ${
                      isSelected
                        ? 'border-[var(--prim-ember-400)] bg-[var(--funnel-chip-bg-hover)] text-white'
                        : 'border-[var(--funnel-chip-border)] bg-[var(--funnel-chip-bg)] text-[var(--about-eyebrow-ink)] hover:border-white/30 hover:text-white'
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
            className="mt-3 text-[0.875rem] font-medium text-[var(--prim-ember-400)]"
          >
            {errorMessage}
          </p>
        )}

        {/* Progressive CTA Pill Reveal ("Okay, next" / "Submit") */}
        {hasTyped && (
          <div ref={ctaRef} className="mt-5 flex flex-col items-center gap-2.5 p-1">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => transitionStepWithBlur(stepIndex - 1)}
                  className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-white/12 bg-transparent px-4 text-[0.875rem] font-medium text-[var(--about-eyebrow-ink)] transition-colors duration-200 hover:border-white/28 hover:text-white"
                >
                  &larr; Back
                </button>
              )}

              <button
                type="submit"
                className="press-tactile group inline-flex min-h-[46px] cursor-pointer items-center gap-3 rounded-full border border-[var(--funnel-pill-border)] bg-[var(--funnel-pill-bg)] py-1.5 pl-5 pr-1.5 text-[0.9375rem] font-semibold tracking-[-0.01em] text-white shadow-[var(--contact-card-shadow)] transition-[background-color,border-color,transform] duration-200 hover:border-[var(--funnel-pill-border-hover)] hover:bg-[var(--funnel-pill-bg-hover)]"
              >
                <span>{activeStep.ctaLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[var(--ink-on-light)] transition-transform duration-200 group-hover:scale-105"
                >
                  <ArrowDiagonalIcon size={14} />
                </span>
              </button>
            </div>

            <span className="text-[0.75rem] font-medium text-[var(--about-eyebrow-ink)]/85">
              Press Enter &crarr; to continue
            </span>
          </div>
        )}

        {/* Always-accessible Back action when empty on step > 0 */}
        {!hasTyped && stepIndex > 0 && (
          <button
            type="button"
            onClick={() => transitionStepWithBlur(stepIndex - 1)}
            className="press-tactile mt-5 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-white/10 px-4 text-[0.8125rem] font-medium text-[var(--about-eyebrow-ink)] transition-colors duration-200 hover:border-white/25 hover:text-white"
          >
            &larr; Back
          </button>
        )}
      </form>
    </section>
  );
}
