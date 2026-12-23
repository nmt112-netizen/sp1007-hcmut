import React, { useEffect, useState } from 'react';
import { Flame, Moon, Scale, Search, Sparkles, Sun } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GlobalSearchModal } from '@/components/search/GlobalSearchModal';

export const TopHeader: React.FC = () => {
  const { progress, theme, toggleTheme } = useApp();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Mobile Brand + Quick Search Trigger */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm md:hidden">
              <Scale className="h-[18px] w-[18px]" />
            </div>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex h-10 w-full max-w-sm items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-left text-sm text-slate-400 transition-colors hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-500 dark:hover:border-indigo-700 dark:hover:bg-slate-900"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0" />
                <span className="truncate">Tìm bài học, điều luật, câu hỏi...</span>
              </span>
              <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:inline-block">
                {isMac ? '⌘ K' : 'Ctrl + K'}
              </kbd>
            </button>
          </div>

          {/* Right: Streak, Level & XP, Theme Toggle */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Streak Badge */}
            <div
              className="flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
              title={`Chuỗi dài nhất: ${progress.longestStreak} ngày`}
            >
              <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
              <span>{progress.currentStreak}</span>
              <span className="hidden sm:inline">ngày</span>
            </div>

            {/* Level & XP Badge */}
            <div className="flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>Lv.{progress.level}</span>
              <span className="text-indigo-300 dark:text-indigo-700">•</span>
              <span>{progress.xp} XP</span>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px] text-amber-400" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
      </header>

      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
