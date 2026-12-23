const APP_VERSION_KEY = 'vs_app_version';
const RELOAD_GUARD_KEY = 'vs_reloading_for_version';
const PRELOADER_SESSION_KEY = 'vs_preloader_seen';
const POLL_INTERVAL_MS = 3 * 60 * 1000;

interface VersionManifest {
  version?: string;
  builtAt?: string;
}

async function clearBrowserCaches(): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Ignore Cache Storage access failures in restricted browsing modes.
  }

  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    }
  } catch {
    // Ignore Service Worker errors in restricted contexts.
  }
}

function resetStaleSessionState(): void {
  try {
    window.sessionStorage.removeItem(PRELOADER_SESSION_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Automatically detects new Vercel deployments by comparing the compiled
 * `__APP_VERSION__` (commit SHA / build ID) against `/version.json`, clears
 * stale browser caches and session flags when a new commit lands, and reloads
 * cleanly into the latest production build.
 */
export function mountVersionUpdater(): () => void {
  if (typeof window === 'undefined' || import.meta.env.DEV) {
    return () => {};
  }

  const currentVersion = __APP_VERSION__;
  let destroyed = false;
  let reloading = false;
  let checking = false;

  // On fresh boot of a newer version, wipe any legacy Cache API entries & stale preloader flag
  try {
    const storedVersion = window.localStorage.getItem(APP_VERSION_KEY);
    if (storedVersion && storedVersion !== currentVersion) {
      void clearBrowserCaches();
      resetStaleSessionState();
      window.sessionStorage.removeItem(RELOAD_GUARD_KEY);
    }
    window.localStorage.setItem(APP_VERSION_KEY, currentVersion);
  } catch {
    // Ignore localStorage failures.
  }

  const triggerUpdateReload = (targetVersion: string) => {
    if (destroyed || reloading) return;

    try {
      if (window.sessionStorage.getItem(RELOAD_GUARD_KEY) === targetVersion) {
        return;
      }
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, targetVersion);
    } catch {
      // Proceed without guard if sessionStorage is unavailable.
    }

    reloading = true;
    resetStaleSessionState();

    void clearBrowserCaches().finally(() => {
      if (!destroyed) {
        window.location.reload();
      }
    });
  };

  const checkForUpdate = async () => {
    if (destroyed || reloading || checking) return;
    checking = true;

    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (!response.ok) return;

      const data = (await response.json()) as VersionManifest;
      if (
        typeof data.version === 'string' &&
        data.version.length > 0 &&
        data.version !== currentVersion
      ) {
        triggerUpdateReload(data.version);
      }
    } catch {
      // Offline or transient network error — retry on next visibility/focus/interval tick.
    } finally {
      checking = false;
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      void checkForUpdate();
    }
  };

  const onFocusOrOnline = () => {
    void checkForUpdate();
  };

  // Catch stale dynamic import chunk errors (e.g., gallery-helix-*.js removed after a deploy)
  const onPreloadError = (event: Event) => {
    event.preventDefault();
    triggerUpdateReload(`chunk-mismatch-${currentVersion}`);
  };

  // Run an initial check right away, then keep checking on return/focus/reconnect/interval
  void checkForUpdate();
  const intervalId = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      void checkForUpdate();
    }
  }, POLL_INTERVAL_MS);

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('focus', onFocusOrOnline);
  window.addEventListener('online', onFocusOrOnline);
  window.addEventListener('vite:preloadError', onPreloadError);

  return () => {
    destroyed = true;
    window.clearInterval(intervalId);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('focus', onFocusOrOnline);
    window.removeEventListener('online', onFocusOrOnline);
    window.removeEventListener('vite:preloadError', onPreloadError);
  };
}
