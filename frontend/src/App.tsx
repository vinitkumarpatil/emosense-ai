import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import { Onboarding } from './components/onboarding/Onboarding';
import Home from './pages/Home';

// Code-split the heavy routes: Live pulls in face-api + TensorFlow.js, and
// Insights pulls in Recharts. They load on demand instead of on first paint.
const Live = lazy(() => import('./pages/Live'));
const Companion = lazy(() => import('./pages/Companion'));
const Insights = lazy(() => import('./pages/Insights'));
const Settings = lazy(() => import('./pages/Settings'));

function RouteFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center text-sm text-slate-400">
      <div className="flex items-center gap-3">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-accent-violet" />
        Loading…
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route
            path="live"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Live />
              </Suspense>
            }
          />
          <Route
            path="companion"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Companion />
              </Suspense>
            }
          />
          <Route
            path="insights"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Insights />
              </Suspense>
            }
          />
          <Route
            path="settings"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Settings />
              </Suspense>
            }
          />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
      <Onboarding />
    </>
  );
}
