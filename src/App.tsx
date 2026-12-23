import React, { Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AppLayout } from '@/components/layout';

// Lazy-load feature pages so the initial bundle only ships the app shell.
const DashboardPage = React.lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const TheoryPage = React.lazy(() =>
  import('@/features/theory/TheoryPage').then((m) => ({ default: m.TheoryPage }))
);
const FlashcardsPage = React.lazy(() =>
  import('@/features/flashcards/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage }))
);
const PracticePage = React.lazy(() =>
  import('@/features/practice/PracticePage').then((m) => ({ default: m.PracticePage }))
);
const MistakesPage = React.lazy(() =>
  import('@/features/practice/MistakesPage').then((m) => ({ default: m.MistakesPage }))
);
const ExamPage = React.lazy(() =>
  import('@/features/exam/ExamPage').then((m) => ({ default: m.ExamPage }))
);
const DataManagerPage = React.lazy(() =>
  import('@/features/data-manager/DataManagerPage').then((m) => ({ default: m.DataManagerPage }))
);

const RouteFallback: React.FC = () => (
  <div
    className="flex items-center justify-center py-16 text-sm font-medium text-slate-500 dark:text-slate-400"
    role="status"
  >
    Đang tải trang…
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      {/* HashRouter: GitHub Pages is plain static hosting without server-side
          rewrites, so history-API URLs would 404 on refresh/deep-link. */}
      <HashRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/theory" element={<TheoryPage />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/mistakes" element={<MistakesPage />} />
              <Route path="/exam" element={<ExamPage />} />
              <Route path="/data" element={<DataManagerPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
