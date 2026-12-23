import React from 'react';
import { NavLink } from 'react-router-dom';
import { Scale, Trophy } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ProgressBar } from '@/components/ui';
import { NAV_ITEMS } from './navConfig';

export const Sidebar: React.FC = () => {
  const { progress, mistakeCount, data } = useApp();
  const xpInCurrentLevel = progress.xp % 100;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 md:flex">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5 dark:border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
          <Scale className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
            Pháp Luật ĐC
          </p>
          <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Ôn thi Đại học
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Điều hướng chính">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={[
                        'h-[18px] w-[18px] shrink-0 transition-colors',
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300',
                      ].join(' ')}
                    />
                    <span>{item.label}</span>
                  </span>

                  {item.showMistakeBadge && mistakeCount > 0 && (
                    <span className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {mistakeCount > 99 ? '99+' : mistakeCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Compact Study Status Footer */}
      <div className="border-t border-slate-200/80 p-4 dark:border-slate-800">
        <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Cấp {progress.level}
            </span>
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {xpInCurrentLevel}/100 XP
            </span>
          </div>
          <ProgressBar value={xpInCurrentLevel} max={100} size="sm" color="indigo" />
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Huy hiệu: {progress.unlockedBadgeIds.length}/{data.badges.length} đã mở
          </p>
        </div>
      </div>
    </aside>
  );
};
