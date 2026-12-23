import React from 'react';
import { Outlet } from 'react-router-dom';
import { Award, Info, CheckCircle2, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { BottomNav } from './BottomNav';

export const AppLayout: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />

      <div className="flex min-h-screen flex-col md:pl-64">
        <TopHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      <BottomNav />

      {/* Toast Stack (Badge Unlocks & Quick Feedback) */}
      {toasts.length > 0 && (
        <div
          className="fixed right-4 top-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:top-auto"
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const isBadge = toast.variant === 'badge';
            const isSuccess = toast.variant === 'success';
            return (
              <div
                key={toast.id}
                className={[
                  'flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg backdrop-blur-md transition-all',
                  isBadge
                    ? 'border-amber-300/80 bg-amber-50/95 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/90 dark:text-amber-100'
                    : isSuccess
                      ? 'border-emerald-300/80 bg-emerald-50/95 text-emerald-950 dark:border-emerald-700/70 dark:bg-emerald-950/90 dark:text-emerald-100'
                      : 'border-indigo-200 bg-white/95 text-slate-900 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100',
                ].join(' ')}
              >
                <div
                  className={[
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                    isBadge
                      ? 'bg-amber-500 text-white'
                      : isSuccess
                        ? 'bg-emerald-500 text-white'
                        : 'bg-indigo-600 text-white',
                  ].join(' ')}
                >
                  {isBadge ? (
                    <Award className="h-[18px] w-[18px]" />
                  ) : isSuccess ? (
                    <CheckCircle2 className="h-[18px] w-[18px]" />
                  ) : (
                    <Info className="h-[18px] w-[18px]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-snug">{toast.title}</p>
                  {toast.description && (
                    <p className="mt-0.5 text-xs opacity-85">{toast.description}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="rounded-lg p-1 opacity-60 transition-opacity hover:opacity-100"
                  aria-label="Đóng thông báo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
