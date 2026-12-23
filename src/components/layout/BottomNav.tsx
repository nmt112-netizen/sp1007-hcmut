import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { NAV_ITEMS } from './navConfig';

export const BottomNav: React.FC = () => {
  const { mistakeCount } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const primaryItems = NAV_ITEMS.filter((item) => item.primaryMobile);
  const secondaryItems = NAV_ITEMS.filter((item) => !item.primaryMobile);
  const isSecondaryActive = secondaryItems.some((item) => item.to === location.pathname);

  return (
    <>
      {/* Backdrop + Slide-up Menu for secondary items */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="absolute inset-x-3 bottom-20 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-2 py-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Mục khác
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Đóng menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                      ].join(' ')
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-[18px] w-[18px]" />
                      <span>{item.label}</span>
                    </span>
                    {item.showMistakeBadge && mistakeCount > 0 && (
                      <span className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                        {mistakeCount > 99 ? '99+' : mistakeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
        aria-label="Điều hướng di động"
      >
        <div className="grid grid-cols-6 px-1 py-1.5">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  [
                    'flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors',
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-[54px]">{item.shortLabel}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={[
              'relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors',
              drawerOpen || isSecondaryActive
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
            ].join(' ')}
            aria-expanded={drawerOpen}
            aria-label="Mở thêm mục điều hướng"
          >
            <Menu className="h-5 w-5" />
            <span>Thêm</span>
            {mistakeCount > 0 && (
              <span className="absolute right-2.5 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>
        </div>
      </nav>
    </>
  );
};
