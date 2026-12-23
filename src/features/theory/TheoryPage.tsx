import React, { useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Hash, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, ProgressBar } from '@/components/ui';
import { LessonsTab } from './LessonsTab';
import { CheatSheetTab } from './CheatSheetTab';

type TheoryTab = 'lessons' | 'cheatsheet';

export const TheoryPage: React.FC = () => {
  const { data, progress } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab: TheoryTab = tabParam === 'cheatsheet' ? 'cheatsheet' : 'lessons';

  const sortedChapters = useMemo(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters]
  );

  const chapterParam = searchParams.get('chapter');
  const lessonParam = searchParams.get('lesson');

  const { selectedChapterId, selectedLessonId } = useMemo(() => {
    // 1. If ?lesson=X is valid, resolve its chapterId directly from data.lessons
    if (lessonParam) {
      const foundLesson = data.lessons.find((l) => l.id === lessonParam);
      if (foundLesson) {
        return {
          selectedChapterId: foundLesson.chapterId,
          selectedLessonId: foundLesson.id,
        };
      }
    }

    // 2. If ?chapter=C is valid, pick the first lesson of that chapter
    if (chapterParam) {
      const foundChapter = sortedChapters.find((c) => c.id === chapterParam);
      if (foundChapter) {
        const firstLesson = data.lessons.find((l) => l.chapterId === foundChapter.id);
        return {
          selectedChapterId: foundChapter.id,
          selectedLessonId: firstLesson?.id ?? '',
        };
      }
    }

    // 3. Fallback: first chapter (sorted by order) and its first lesson
    const firstChapter = sortedChapters[0];
    if (firstChapter) {
      const firstLesson = data.lessons.find((l) => l.chapterId === firstChapter.id);
      return {
        selectedChapterId: firstChapter.id,
        selectedLessonId: firstLesson?.id ?? '',
      };
    }

    return {
      selectedChapterId: '',
      selectedLessonId: data.lessons[0]?.id ?? '',
    };
  }, [chapterParam, lessonParam, data.lessons, sortedChapters]);

  const lastSelectionRef = useRef<{ chapterId: string; lessonId: string }>({
    chapterId: selectedChapterId,
    lessonId: selectedLessonId,
  });

  useEffect(() => {
    if (activeTab === 'lessons' && (selectedChapterId || selectedLessonId)) {
      lastSelectionRef.current = {
        chapterId: selectedChapterId,
        lessonId: selectedLessonId,
      };
    }
  }, [activeTab, selectedChapterId, selectedLessonId]);

  const completedLessonsCount = useMemo(() => {
    const completedSet = new Set(progress.completedLessonIds);
    return data.lessons.filter((l) => completedSet.has(l.id)).length;
  }, [data.lessons, progress.completedLessonIds]);

  const totalLessons = data.lessons.length;
  const cheatSheetCount = data.cheatSheets.length;

  const handleTabChange = (tab: TheoryTab) => {
    if (tab === 'cheatsheet') {
      setSearchParams({ tab: 'cheatsheet' }, { replace: true });
      return;
    }

    const nextChapter = lastSelectionRef.current.chapterId || selectedChapterId;
    const nextLesson = lastSelectionRef.current.lessonId || selectedLessonId;
    const nextParams: Record<string, string> = {};
    if (nextChapter) nextParams.chapter = nextChapter;
    if (nextLesson) nextParams.lesson = nextLesson;
    setSearchParams(nextParams, { replace: true });
  };

  const handleSelectChapter = (chapterId: string) => {
    const firstLesson = data.lessons.find((l) => l.chapterId === chapterId);
    const nextParams: Record<string, string> = { chapter: chapterId };
    if (firstLesson) {
      nextParams.lesson = firstLesson.id;
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSelectLesson = (chapterId: string, lessonId: string) => {
    setSearchParams(
      {
        chapter: chapterId,
        lesson: lessonId,
      },
      { replace: true }
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm sm:h-12 sm:w-12">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Lý thuyết &amp; Mốc số cấp tốc
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Tổng hợp bài giảng trọng tâm 6 chương và bảng tra cứu nhanh các mốc số pháp lý dễ nhầm.
              </p>
            </div>
          </div>

          {/* Compact Progress Chip */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50 sm:min-w-[260px]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={completedLessonsCount === totalLessons && totalLessons > 0 ? 'success' : 'primary'} size="md">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {completedLessonsCount}/{totalLessons} bài hoàn thành
              </Badge>
              <Badge variant="violet" size="md">
                <Hash className="h-3.5 w-3.5" />
                {cheatSheetCount} mốc số
              </Badge>
            </div>
            <ProgressBar
              value={completedLessonsCount}
              max={totalLessons}
              size="sm"
              color={completedLessonsCount === totalLessons && totalLessons > 0 ? 'emerald' : 'indigo'}
            />
          </div>
        </div>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Chế độ xem lý thuyết"
          className="mt-5 grid grid-cols-1 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:inline-grid sm:grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            id="tab-lessons"
            aria-selected={activeTab === 'lessons'}
            aria-controls="panel-lessons"
            onClick={() => handleTabChange('lessons')}
            className={[
              'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all',
              activeTab === 'lessons'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            ].join(' ')}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Bài giảng theo chương</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-cheatsheet"
            aria-selected={activeTab === 'cheatsheet'}
            aria-controls="panel-cheatsheet"
            onClick={() => handleTabChange('cheatsheet')}
            className={[
              'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all',
              activeTab === 'cheatsheet'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            ].join(' ')}
          >
            <Zap className="h-4 w-4 shrink-0" />
            <span>Mốc số &amp; Công thức cấp tốc</span>
          </button>
        </div>
      </header>

      {/* Tab Content */}
      <section
        id={activeTab === 'lessons' ? 'panel-lessons' : 'panel-cheatsheet'}
        role="tabpanel"
        aria-labelledby={activeTab === 'lessons' ? 'tab-lessons' : 'tab-cheatsheet'}
      >
        {activeTab === 'lessons' ? (
          <LessonsTab
            selectedChapterId={selectedChapterId}
            selectedLessonId={selectedLessonId}
            onSelectChapter={handleSelectChapter}
            onSelectLesson={handleSelectLesson}
          />
        ) : (
          <CheatSheetTab />
        )}
      </section>
    </div>
  );
};
