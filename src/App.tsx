import { useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { clearPreloaderPendingGuard } from './lib/preloader-readiness';
import { scrollToTarget, scrollWindowToTopInstant } from './lib/scroll';
import { applyRouteSeo, resolveRouteSeo } from './lib/seo';
import { mountSmoothScroll } from './lib/smooth-scroll';
import { mountVersionUpdater } from './lib/version-updater';
import { CurtainTransitionProvider } from './components/CurtainTransitionProvider';
import { PageTransitionCurtain } from './components/PageTransitionCurtain';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

function DocumentTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    applyRouteSeo(resolveRouteSeo(pathname));
  }, [pathname]);

  return null;
}

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useLayoutEffect(() => {
    if (
      document.documentElement.dataset.curtainActive === '1' ||
      (pathname === '/' &&
        document.documentElement.dataset.preloaderActive === '1')
    ) {
      return;
    }

    if (hash) {
      const targetId = hash.slice(1);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const frame = requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          scrollToTarget(el, reducedMotion);
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    scrollWindowToTopInstant();
  }, [pathname, hash, key]);

  return null;
}

function PortfolioRoutes() {
  const { pathname } = useLocation();
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const initialPathRef = useRef<string | null>(null);
  const hasNavigatedRef = useRef(false);

  if (initialPathRef.current === null) {
    initialPathRef.current = normalized;
  } else if (normalized !== initialPathRef.current) {
    hasNavigatedRef.current = true;
  }

  useLayoutEffect(() => {
    if (normalized !== '/') {
      clearPreloaderPendingGuard();
    }
  }, [normalized]);

  const allowHomePreloader =
    normalized === '/' &&
    initialPathRef.current === '/' &&
    !hasNavigatedRef.current;

  return (
    <PageTransitionCurtain>
      <Routes>
        <Route path="/" element={<HomePage allowPreloader={allowHomePreloader} />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
      </Routes>
    </PageTransitionCurtain>
  );
}

export function App() {
  useEffect(() => {
    const unmountVersion = mountVersionUpdater();
    const unmountScroll = mountSmoothScroll();
    return () => {
      unmountVersion();
      unmountScroll();
    };
  }, []);

  return (
    <BrowserRouter>
      <CurtainTransitionProvider>
        <DocumentTitleManager />
        <ScrollManager />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <PortfolioRoutes />
      </CurtainTransitionProvider>
    </BrowserRouter>
  );
}

export default App;
