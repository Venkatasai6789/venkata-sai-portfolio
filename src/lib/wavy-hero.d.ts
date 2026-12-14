export interface WavyHeroOptions {
  container: string | HTMLElement;
  imageSrc?: string;
  videoFallbackSrc?: string;
  mouseDrift?: boolean;
  mouseStrength?: number;
  mouseMomentum?: number;
  loopDuration?: number;
  radius?: number;
  onReady?: () => void;
}

export interface WavyHeroHandle {
  setMouseDrift: (enabled: boolean) => void;
  destroy: () => void;
}

export function initWavyHero(options?: WavyHeroOptions): WavyHeroHandle;

export function initVideoParallaxFallback(
  el: HTMLElement,
  videoSrc: string,
  mouseDrift?: boolean,
  momentum?: number,
  maxShiftPx?: number
): WavyHeroHandle;
