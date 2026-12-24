import { useEffect, useRef } from 'react';
import type { GalleryItem } from '../data/portfolio';
import { setSmoothScrollPaused } from '../lib/smooth-scroll';
import { LetsTalkActionButton } from './LetsTalkCard';

interface GalleryLightboxProps {
  item: GalleryItem | null;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * Accessible native <dialog> lightbox modal for inspecting any Gallery item
 * with keyboard navigation (Escape, ArrowLeft, ArrowRight), focus restoration,
 * and optional route linking to featured Project case studies.
 */
export function GalleryLightbox({
  item,
  totalCount,
  onClose,
  onPrev,
  onNext,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item) {
      setSmoothScrollPaused(true);
      if (!dialog.open) {
        previousFocusRef.current = document.activeElement as HTMLElement | null;
        dialog.showModal();
      }
      return () => {
        setSmoothScrollPaused(false);
      };
    }

    if (dialog.open) {
      dialog.close();
      previousFocusRef.current?.focus();
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onNext, onPrev]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={item ? 'gallery-lightbox-title' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      data-lenis-prevent
      className="gallery-dialog"
    >
      {item && (
        <div className="gallery-dialog-card">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] font-medium text-[var(--about-eyebrow-ink)] tabular-nums">
              <span className="font-semibold text-[var(--prim-ember-400)]">
                {item.indexLabel} / {String(totalCount).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{item.projectTitle}</span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{item.year}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery preview"
              className="press-tactile inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border border-white/16 bg-white/5 text-white transition-colors duration-200 hover:border-white/32 hover:bg-white/10"
            >
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M3.5 3.5L14.5 14.5M14.5 3.5L3.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          </div>

          {/* Media Stage */}
          <div className="relative flex max-h-[56svh] min-h-[240px] w-full items-center justify-center overflow-hidden bg-[#060404]">
            <img
              src={item.image.src}
              alt={item.image.alt}
              width={item.image.width}
              height={item.image.height}
              loading="eager"
              decoding="sync"
              className="max-h-[52svh] w-auto max-w-full object-contain"
            />
          </div>

          {/* Editorial Caption & Navigation */}
          <div className="flex flex-col gap-5 border-t border-white/10 px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="min-w-0">
                <p className="text-[0.8125rem] font-medium text-[var(--about-eyebrow-ink)]">
                  {item.eventContext}
                </p>
                <h3
                  id="gallery-lightbox-title"
                  className="mt-1 text-[clamp(1.375rem,2.2vw,1.95rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white text-balance"
                >
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-[58ch] text-[0.9375rem] leading-[1.55] text-[var(--project-ink-body)] text-pretty">
                  {item.caption}
                </p>
              </div>

              {item.detailRoute ? (
                <div className="shrink-0">
                  <LetsTalkActionButton
                    to={item.detailRoute}
                    label="View Case Study"
                    direction="ne"
                    size="default"
                    onClick={onClose}
                  />
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onPrev}
                className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] border border-white/14 bg-white/[0.04] px-4 text-[0.875rem] font-medium text-[var(--ink-secondary)] transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
              >
                <span aria-hidden="true">&larr;</span>
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={onNext}
                className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] border border-white/14 bg-white/[0.04] px-4 text-[0.875rem] font-medium text-[var(--ink-secondary)] transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
              >
                <span>Next</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
