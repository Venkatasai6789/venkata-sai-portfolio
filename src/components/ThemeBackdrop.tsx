import { useLayoutEffect } from 'react';
import { mountMelonThemeEngine } from '../lib/melon-theme';

interface ThemeBackdropProps {
  /** Increment or key when rendered sections change asynchronously (e.g. preloader -> done, route changes). */
  watchKey?: string | number;
}

/**
 * Fixed viewport backdrop (.f-page) driven by Melon Studio's OKLab scroll engine.
 * Mounted once per page outside scroll containers so transitions never trigger layout repaints.
 */
export function ThemeBackdrop({ watchKey }: ThemeBackdropProps) {
  useLayoutEffect(() => {
    return mountMelonThemeEngine();
  }, [watchKey]);

  return <div className="f-page" aria-hidden="true" />;
}
