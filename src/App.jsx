import { Suspense, lazy, useEffect, useRef, useSyncExternalStore } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Apps from './pages/Apps';
import AppDetail from './pages/AppDetail';
import Tools from './pages/Tools';
import IpynbViewerTool from './pages/tools/IpynbViewerTool';
import EmiCalculatorTool from './pages/tools/EmiCalculatorTool';
import PdfToolsTool from './pages/tools/PdfToolsTool';
import CodeInspectorTool from './pages/tools/CodeInspectorTool';
import DailyFocusGridTool from './pages/tools/DailyFocusGridTool';
import TamilGkQuizTool from './pages/tools/TamilGkQuizTool';
import BibleOtQuizTool from './pages/tools/BibleOtQuizTool';
import TanglishBibleTool from './pages/tools/TanglishBibleTool';
import PuzzleArcadeTool from './pages/tools/PuzzleArcadeTool';
import Privacy from './pages/Privacy';
import Contact from './pages/Contact';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import FeatureRequests from './pages/FeatureRequests';
import Resources from './pages/Resources';
import Changelog from './pages/Changelog';
import Roadmap from './pages/Roadmap';
import BugReports from './pages/BugReports';

// Lazy-load admin routes so public bundles stay minimal
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const emptySubscribe = () => () => {};

function RouteTransition({ children }) {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const contentRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    window.scrollTo({ top: 0, behavior: 'instant' });

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    if (contentRef.current && contentRef.current.animate) {
      contentRef.current.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }

    if (barRef.current && barRef.current.animate) {
      barRef.current.animate(
        [
          { opacity: 1, transform: 'scaleX(0)' },
          { opacity: 1, transform: 'scaleX(0.85)', offset: 0.65 },
          { opacity: 0, transform: 'scaleX(1)' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }, [pathname]);

  return (
    <>
      <div ref={barRef} className="route-sweep-bar" aria-hidden="true" />
      <div ref={contentRef} className="flex flex-1 flex-col">
        {children}
      </div>
    </>
  );
}

export function AppContent() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div className="app-wrapper bg-white text-zinc-950">
      <Navbar />
      <main>
        <RouteTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/apps" element={<Apps />} />
            <Route path="/apps/:id" element={<AppDetail />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/tools/ipynb-viewer" element={<IpynbViewerTool />} />
            <Route path="/tools/emi-calculator" element={<EmiCalculatorTool />} />
            <Route path="/tools/pdf-tools" element={<PdfToolsTool />} />
            <Route path="/tools/code-inspector" element={<CodeInspectorTool />} />
            <Route path="/tools/daily-focus-grid" element={<DailyFocusGridTool />} />
            <Route path="/tools/tamil-gk-quiz" element={<TamilGkQuizTool />} />
            <Route path="/tools/bible-ot-quiz" element={<BibleOtQuizTool />} />
            <Route path="/tools/tanglish-bible" element={<TanglishBibleTool />} />
            <Route path="/tools/puzzle-arcade" element={<PuzzleArcadeTool />} />
            <Route path="/engineering" element={<Navigate to="/privacy" replace />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/feedback" element={<FeatureRequests />} />
            <Route path="/features" element={<FeatureRequests />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/changelogs" element={<Changelog />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/bugs" element={<BugReports />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route
              path="/admin-login"
              element={
                hydrated ? (
                  <Suspense fallback={<div className="py-24 text-center"><div className="loading-spinner" /></div>}>
                    <AdminLogin />
                  </Suspense>
                ) : null
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                hydrated ? (
                  <Suspense fallback={<div className="py-24 text-center"><div className="loading-spinner" /></div>}>
                    <AdminDashboard />
                  </Suspense>
                ) : null
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RouteTransition>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
