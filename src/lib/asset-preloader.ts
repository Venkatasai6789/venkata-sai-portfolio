import { PORTFOLIO, type ProjectSummary } from '../data/portfolio';

export interface AssetPreloadProgress {
  loaded: number;
  total: number;
  ratio: number;
  currentUrl: string;
}

const decodedImageCache = new Map<string, HTMLImageElement>();
const inflightImageCache = new Map<string, Promise<HTMLImageElement | null>>();
let galleryHelixModulePromise: Promise<typeof import('./gallery-helix')> | null = null;
let deferredPrefetchStarted = false;

/** Returns the already-loaded & decoded HTMLImageElement retained in memory, if ready. */
export function getDecodedImage(src: string): HTMLImageElement | undefined {
  return decodedImageCache.get(src);
}

/**
 * Loads an image once, decodes it off the main thread via `HTMLImageElement.decode()`,
 * deduplicates concurrent requests, and retains the decoded reference in memory so
 * browsers do not evict or re-decode bitmaps while scrolling.
 */
export function preloadAndDecodeImage(src: string): Promise<HTMLImageElement | null> {
  const cached = decodedImageCache.get(src);
  if (cached) {
    return Promise.resolve(cached);
  }

  const inflight = inflightImageCache.get(src);
  if (inflight) {
    return inflight;
  }

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      inflightImageCache.delete(src);
      if (result) {
        decodedImageCache.set(src, result);
      }
      resolve(result);
    };

    const decodeAndFinish = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {
            // Even if decode rejects on a rare format quirk, keep loaded image cached.
          })
          .finally(() => finish(img));
      } else {
        finish(img);
      }
    };

    img.addEventListener('load', decodeAndFinish, { once: true });
    img.addEventListener('error', () => finish(null), { once: true });
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      decodeAndFinish();
    }
  });

  inflightImageCache.set(src, promise);
  return promise;
}

/**
 * Collects every image rendered across the entire HomePage (top-to-bottom order)
 * plus Gallery 3D textures so nothing fetches or decodes while scrolling.
 */
export function getHomePageAssetUrls(): string[] {
  const ordered = new Set<string>();

  // 1. Hero critical visual layers
  ordered.add('/assets/Cinematic_Red-Orange_Glow_Gradient.png');
  ordered.add('/assets/portrait-hero.png');

  // 2. About badge
  ordered.add('/assets/about-face-badge.png');

  // 3. Selected Projects visible card previews (primary + mobile triptych)
  const projects: readonly ProjectSummary[] = PORTFOLIO.featuredProjects;
  for (const project of projects) {
    if (project.previewLayout === 'mobile-trio') {
      for (const shot of project.screenshots.slice(0, 3)) {
        ordered.add(shot.src);
      }
    } else if (project.screenshots[0]) {
      ordered.add(project.screenshots[0].src);
    }
  }

  // 4. Experience & Achievements logos
  for (const item of PORTFOLIO.experiences) {
    ordered.add(item.logo.src);
  }
  for (const item of PORTFOLIO.achievements) {
    ordered.add(item.logo.src);
  }

  // 5. Skills category posters
  for (const group of PORTFOLIO.skills) {
    ordered.add(group.posterImage.src);
  }

  // 6. Gallery 3D cylindrical wall lightweight WebP textures (full-res PNGs load on Lightbox open)
  for (const item of PORTFOLIO.gallery.items) {
    ordered.add(item.thumbSrc);
  }

  return Array.from(ordered);
}

/** Collects remaining case-study screenshots not already displayed on HomePage. */
export function getDeferredCaseStudyAssetUrls(): string[] {
  const homeSet = new Set(getHomePageAssetUrls());
  const deferred = new Set<string>();

  for (const project of PORTFOLIO.featuredProjects) {
    for (const shot of project.screenshots) {
      if (!homeSet.has(shot.src)) {
        deferred.add(shot.src);
      }
    }
  }

  return Array.from(deferred);
}

/**
 * Eagerly preloads dynamic animation chunks (Three.js gallery helix) during the
 * preloader window so scrolling into the Gallery initializes immediately.
 */
export function preloadAnimationModules(): Promise<void> {
  if (!galleryHelixModulePromise) {
    galleryHelixModulePromise = import('./gallery-helix');
  }
  return galleryHelixModulePromise
    .then(() => undefined)
    .catch(() => undefined);
}

/**
 * Preloads & decodes a list of image URLs with bounded concurrency so HTTP/2
 * multiplexing stays saturated without stalling critical Hero paints.
 */
export async function preloadImageBatch(
  urls: readonly string[],
  options: {
    concurrency?: number;
    signal?: AbortSignal;
    onProgress?: (progress: AssetPreloadProgress) => void;
  } = {}
): Promise<void> {
  const total = urls.length;
  if (total === 0) {
    options.onProgress?.({ loaded: 0, total: 0, ratio: 1, currentUrl: '' });
    return;
  }

  const concurrency = Math.max(1, Math.min(options.concurrency ?? 6, total));
  let nextIndex = 0;
  let loaded = 0;

  const runWorker = async () => {
    while (!options.signal?.aborted) {
      const idx = nextIndex++;
      if (idx >= total) return;
      const url = urls[idx];
      await preloadAndDecodeImage(url);
      loaded += 1;
      if (!options.signal?.aborted) {
        options.onProgress?.({
          loaded,
          total,
          ratio: loaded / total,
          currentUrl: url,
        });
      }
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => runWorker()));
}

/**
 * Preloads all HomePage images in top-to-bottom section order with live real
 * completion callbacks for the preloader progress bar.
 */
export function preloadHomePageAssets(options: {
  signal?: AbortSignal;
  onProgress?: (progress: AssetPreloadProgress) => void;
  concurrency?: number;
}): Promise<void> {
  const urls = getHomePageAssetUrls();
  return preloadImageBatch(urls, {
    concurrency: options.concurrency ?? 6,
    signal: options.signal,
    onProgress: options.onProgress,
  });
}

/**
 * Silently warms the browser cache for secondary case-study detail screenshots
 * and the footer video fallback during idle time after HomePage reveals.
 */
export function scheduleDeferredAssetPrefetch(): void {
  if (deferredPrefetchStarted || typeof window === 'undefined') return;
  deferredPrefetchStarted = true;

  const start = () => {
    const urls = getDeferredCaseStudyAssetUrls();
    void preloadImageBatch(urls, { concurrency: 2 });

    // Warm the footer loop video in HTTP cache using a low-priority fetch
    // only on non-data-saver connections so the video plays cleanly when reached.
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (!connection?.saveData) {
      fetch('/assets/Cinematic_Red-Orange_Glow_Wavy.mp4', {
        priority: 'low',
        cache: 'no-cache',
      }).catch(() => {
        // Ignore network abort / cache errors for non-critical video warm-up.
      });
    }
  };

  const ric = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }
  ).requestIdleCallback;

  if (typeof ric === 'function') {
    ric(start, { timeout: 2500 });
  } else {
    window.setTimeout(start, 900);
  }
}
