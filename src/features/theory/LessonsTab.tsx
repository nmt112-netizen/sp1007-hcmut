import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Layers,
  Lightbulb,
  ListChecks,
  Menu,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, BadgeVariant, Button, Card, EmptyState, ProgressBar } from '@/components/ui';
import { Chapter, TheoryLesson } from '@/types';

export interface LessonsTabProps {
  selectedChapterId: string;
  selectedLessonId: string;
  onSelectChapter: (chapterId: string) => void;
  onSelectLesson: (chapterId: string, lessonId: string) => void;
}

const CHAPTER_BADGE_VARIANT: Record<string, BadgeVariant> = {
  indigo: 'primary',
  violet: 'violet',
  emerald: 'success',
  amber: 'warning',
  rose: 'danger',
  sky: 'primary',
};

const CHAPTER_PROGRESS_COLOR: Record<
  string,
  'indigo' | 'violet' | 'emerald' | 'amber' | 'rose'
> = {
  indigo: 'indigo',
  violet: 'violet',
  emerald: 'emerald',
  amber: 'amber',
  rose: 'rose',
  sky: 'indigo',
};

const scrollToReadingTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

export const LessonsTab: React.FC<LessonsTabProps> = ({
  selectedChapterId,
  selectedLessonId,
  onSelectChapter,
  onSelectLesson,
}) => {
  const { data, progress, markLessonCompleted, showToast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsedChapterIds, setCollapsedChapterIds] = useState<Record<string, boolean>>({});

  const sortedChapters = useMemo<Chapter[]>(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters],
  );

  const lessonsByChapter = useMemo(() => {
    const map = new Map<string, TheoryLesson[]>();
    for (const chapter of sortedChapters) {
      map.set(chapter.id, []);
    }
    for (const lesson of data.lessons) {
      const list = map.get(lesson.chapterId);
      if (list) {
        list.push(lesson);
      } else {
        map.set(lesson.chapterId, [lesson]);
      }
    }
    return map;
  }, [sortedChapters, data.lessons]);

  const orderedLessons = useMemo<TheoryLesson[]>(() => {
    const list: TheoryLesson[] = [];
    for (const chapter of sortedChapters) {
      const chapterLessons = lessonsByChapter.get(chapter.id) ?? [];
      list.push(...chapterLessons);
    }
    return list;
  }, [sortedChapters, lessonsByChapter]);

  const completedSet = useMemo(
    () => new Set(progress.completedLessonIds),
    [progress.completedLessonIds],
  );

  const totalCompletedCount = useMemo(
    () => orderedLessons.filter((lesson) => completedSet.has(lesson.id)).length,
    [orderedLessons, completedSet],
  );

  const activeChapter = useMemo(
    () => sortedChapters.find((c) => c.id === selectedChapterId) ?? sortedChapters[0] ?? null,
    [sortedChapters, selectedChapterId],
  );

  const activeLesson = useMemo<TheoryLesson | null>(() => {
    if (selectedLessonId) {
      const found = orderedLessons.find((l) => l.id === selectedLessonId);
      if (found) return found;
    }
    if (activeChapter) {
      const chapterLessons = lessonsByChapter.get(activeChapter.id) ?? [];
      if (chapterLessons.length > 0) return chapterLessons[0];
    }
    return null;
  }, [selectedLessonId, orderedLessons, activeChapter, lessonsByChapter]);

  const activeLessonChapter = useMemo(
    () =>
      activeLesson
        ? sortedChapters.find((c) => c.id === activeLesson.chapterId) ?? activeChapter
        : activeChapter,
    [activeLesson, sortedChapters, activeChapter],
  );

  const activeLessonIndex = useMemo(
    () => (activeLesson ? orderedLessons.findIndex((l) => l.id === activeLesson.id) : -1),
    [activeLesson, orderedLessons],
  );

  const prevLesson = activeLessonIndex > 0 ? orderedLessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < orderedLessons.length - 1
      ? orderedLessons[activeLessonIndex + 1]
      : null;

  const isCompleted = activeLesson ? completedSet.has(activeLesson.id) : false;

  const handleToggleChapterCollapse = (chapterId: string) => {
    setCollapsedChapterIds((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const handleSelectLessonAndScroll = (chapterId: string, lessonId: string) => {
    onSelectLesson(chapterId, lessonId);
    setMobileMenuOpen(false);
    scrollToReadingTop();
  };

  const handleChapterChange = (chapterId: string) => {
    onSelectChapter(chapterId);
    const chapterLessons = lessonsByChapter.get(chapterId) ?? [];
    if (chapterLessons.length > 0) {
      onSelectLesson(chapterId, chapterLessons[0].id);
      scrollToReadingTop();
    }
  };

  const handleMarkCompleted = () => {
    if (!activeLesson || isCompleted) return;
    markLessonCompleted(activeLesson.id);
    showToast({
      variant: 'success',
      title: 'Đã hoàn thành bài học (+20 XP)',
      description: `Bạn đã ghi nhận hoàn thành "${activeLesson.title}".`,
    });
  };

  const renderChapterList = (isMobileDrawer = false) => (
    <div className="space-y-3">
      {/* Overall progress */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span>Tiến độ toàn bộ lý thuyết</span>
          <span className="text-indigo-600 dark:text-indigo-400">
            {totalCompletedCount}/{orderedLessons.length} bài
          </span>
        </div>
        <ProgressBar
          value={totalCompletedCount}
          max={Math.max(orderedLessons.length, 1)}
          color={
            orderedLessons.length > 0 && totalCompletedCount === orderedLessons.length
              ? 'emerald'
              : 'indigo'
          }
          size="sm"
        />
      </div>

      {/* Chapters */}
      <div className="space-y-2.5">
        {sortedChapters.map((chapter) => {
          const chapterLessons = lessonsByChapter.get(chapter.id) ?? [];
          const doneCount = chapterLessons.filter((l) => completedSet.has(l.id)).length;
          const totalCount = chapterLessons.length;
          const isCurrentChapter = activeLessonChapter?.id === chapter.id;
          const isCollapsed = !isMobileDrawer && Boolean(collapsedChapterIds[chapter.id]);
          const allDone = totalCount > 0 && doneCount === totalCount;
          const barColor = allDone
            ? 'emerald'
            : (CHAPTER_PROGRESS_COLOR[chapter.color] ?? 'indigo');

          return (
            <div
              key={chapter.id}
              className={[
                'overflow-hidden rounded-xl border transition-colors',
                isCurrentChapter
                  ? 'border-indigo-300 bg-indigo-50/40 dark:border-indigo-800/80 dark:bg-indigo-950/25'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900',
              ].join(' ')}
            >
              <button
                type="button"
                onClick={() => {
                  if (isMobileDrawer) {
                    onSelectChapter(chapter.id);
                  } else {
                    handleToggleChapterCollapse(chapter.id);
                  }
                }}
                className="flex w-full items-start justify-between gap-2 p-3 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                      Chương {chapter.order}
                    </span>
                    {allDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {chapter.shortTitle || chapter.title}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar
                      value={doneCount}
                      max={Math.max(totalCount, 1)}
                      color={barColor}
                      size="sm"
                      className="flex-1"
                    />
                    <span className="shrink-0 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {doneCount}/{totalCount}
                    </span>
                  </div>
                </div>
                {!isMobileDrawer && (
                  <span className="mt-1 shrink-0 text-slate-400 dark:text-slate-500">
                    {isCollapsed ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronUp className="h-4 w-4" />
                    )}
                  </span>
                )}
              </button>

              {!isCollapsed && (
                <div className="border-t border-slate-200/70 bg-white/70 p-1.5 dark:border-slate-800/80 dark:bg-slate-900/60">
                  {chapterLessons.length === 0 ? (
                    <p className="px-2.5 py-2 text-xs text-slate-500 dark:text-slate-400">
                      Chưa có bài học trong chương này.
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {chapterLessons.map((lesson) => {
                        const isActive = activeLesson?.id === lesson.id;
                        const lessonDone = completedSet.has(lesson.id);

                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectLessonAndScroll(chapter.id, lesson.id)}
                              className={[
                                'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-all',
                                isActive
                                  ? 'bg-indigo-600 font-semibold text-white shadow-sm dark:bg-indigo-500'
                                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                              ].join(' ')}
                            >
                              {lessonDone ? (
                                <CheckCircle2
                                  className={[
                                    'mt-0.5 h-4 w-4 shrink-0',
                                    isActive ? 'text-emerald-200' : 'text-emerald-500',
                                  ].join(' ')}
                                />
                              ) : (
                                <Circle
                                  className={[
                                    'mt-0.5 h-4 w-4 shrink-0',
                                    isActive
                                      ? 'text-indigo-200'
                                      : 'text-slate-300 dark:text-slate-600',
                                  ].join(' ')}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <span className="line-clamp-2 leading-snug">{lesson.title}</span>
                                <span
                                  className={[
                                    'mt-0.5 flex items-center gap-1 text-[11px]',
                                    isActive
                                      ? 'text-indigo-100'
                                      : 'text-slate-400 dark:text-slate-500',
                                  ].join(' ')}
                                >
                                  <Clock className="h-3 w-3 shrink-0" />
                                  {lesson.readMinutes} phút đọc
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  if (sortedChapters.length === 0 || orderedLessons.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" />}
        title="Chưa có bài giảng lý thuyết"
        description="Hiện chưa tìm thấy dữ liệu bài giảng. Bạn có thể kiểm tra hoặc nhập bộ dữ liệu ở mục Dữ liệu."
        action={
          <Link to="/data">
            <Button variant="primary" size="sm">
              Đi đến Quản lý dữ liệu
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Mobile compact selector & drawer toggle (< lg) */}
      <div className="lg:hidden">
        <Card padding="sm" className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="mobile-chapter-select"
                className="sr-only"
              >
                Chọn chương học
              </label>
              <select
                id="mobile-chapter-select"
                value={activeLessonChapter?.id ?? ''}
                onChange={(e) => handleChapterChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {sortedChapters.map((chapter) => {
                  const list = lessonsByChapter.get(chapter.id) ?? [];
                  const done = list.filter((l) => completedSet.has(l.id)).length;
                  return (
                    <option key={chapter.id} value={chapter.id}>
                      Ch.{chapter.order}: {chapter.shortTitle || chapter.title} ({done}/{list.length})
                    </option>
                  );
                })}
              </select>
            </div>
            <Button
              variant={mobileMenuOpen ? 'primary' : 'outline'}
              size="md"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              leftIcon={
                mobileMenuOpen ? (
                  <X className="h-4 w-4 shrink-0" />
                ) : (
                  <Menu className="h-4 w-4 shrink-0" />
                )
              }
              className="shrink-0"
              aria-expanded={mobileMenuOpen}
            >
              Mục lục
            </Button>
          </div>

          {mobileMenuOpen && (
            <div className="max-h-[60vh] overflow-y-auto border-t border-slate-200/80 pt-3 dark:border-slate-800">
              {renderChapterList(true)}
            </div>
          )}
        </Card>
      </div>

      {/* Desktop 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px,1fr] xl:grid-cols-[320px,1fr]">
        {/* Left column: Chapters & lessons navigation (desktop) */}
        <aside className="hidden lg:block">
          <Card padding="sm" className="sticky top-20 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
            <div className="mb-3 flex items-center gap-2 px-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Mục lục 6 chương
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Chọn bài để bắt đầu đọc
                </p>
              </div>
            </div>
            {renderChapterList(false)}
          </Card>
        </aside>

        {/* Right column: Lesson reading pane */}
        <section className="min-w-0">
          {!activeLesson ? (
            <EmptyState
              icon={<BookOpen className="h-7 w-7" />}
              title="Chưa có bài học trong chương này"
              description="Hãy chọn một chương khác hoặc một bài học từ mục lục bên cạnh để tiếp tục ôn tập."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    handleSelectLessonAndScroll(
                      orderedLessons[0].chapterId,
                      orderedLessons[0].id,
                    )
                  }
                >
                  Đọc bài đầu tiên
                </Button>
              }
            />
          ) : (
            <div className="space-y-5">
              {/* Lesson Header Card */}
              <Card padding="lg" className="relative overflow-hidden">
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-2xl dark:from-indigo-500/20 dark:to-violet-500/20" />
                <div className="relative space-y-4">
                  {/* Meta badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {activeLessonChapter && (
                      <Badge
                        variant={CHAPTER_BADGE_VARIANT[activeLessonChapter.color] ?? 'primary'}
                        size="md"
                      >
                        Chương {activeLessonChapter.order}:{' '}
                        {activeLessonChapter.shortTitle || activeLessonChapter.title}
                      </Badge>
                    )}
                    <Badge variant="default" size="md">
                      <Clock className="h-3.5 w-3.5" />
                      {activeLesson.readMinutes} phút đọc
                    </Badge>
                    {isCompleted ? (
                      <Badge variant="success" size="md">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã hoàn thành
                      </Badge>
                    ) : (
                      <Badge variant="warning" size="md">
                        <Circle className="h-3.5 w-3.5" />
                        Chưa học
                      </Badge>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-2xl">
                    {activeLesson.title}
                  </h1>

                  {/* Quick Summary box */}
                  <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/70 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/35">
                    <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                      <Sparkles className="h-4 w-4 shrink-0" />
                      Tóm tắt nhanh trọng tâm
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeLesson.summary}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Sections */}
              <div className="space-y-4">
                {activeLesson.sections.map((section, idx) => (
                  <Card key={`${activeLesson.id}-sec-${idx}`} padding="md">
                    <article className="space-y-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm">
                          {idx + 1}
                        </span>
                        <h2 className="pt-0.5 text-base font-bold leading-snug text-slate-900 dark:text-slate-100 sm:text-lg">
                          {section.heading}
                        </h2>
                      </div>

                      <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[15px]">
                        {section.content}
                      </div>

                      {/* Key points block */}
                      {section.keyPoints && section.keyPoints.length > 0 && (
                        <div className="rounded-xl border border-indigo-200/70 bg-slate-50 p-4 dark:border-indigo-900/60 dark:bg-slate-800/60">
                          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                            <Lightbulb className="h-4 w-4 shrink-0" />
                            Ý cốt lõi cần nhớ
                          </div>
                          <ul className="space-y-2">
                            {section.keyPoints.map((point, pointIdx) => (
                              <li
                                key={pointIdx}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                              >
                                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Common trap warning */}
                      {section.commonTrap && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/60 dark:bg-amber-950/40">
                          <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            Lưu ý dễ bị gài bẫy
                          </div>
                          <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-100">
                            {section.commonTrap}
                          </p>
                        </div>
                      )}
                    </article>
                  </Card>
                ))}
              </div>

              {/* Footer Actions Card */}
              <Card padding="md" className="space-y-5">
                {/* Mark completed CTA */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                      <ListChecks className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      {isCompleted
                        ? 'Bạn đã hoàn thành bài học này'
                        : 'Hoàn tất đọc bài để tích lũy XP'}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isCompleted
                        ? 'Tiến độ chương đã được cập nhật. Bạn có thể đọc lại bất kỳ lúc nào.'
                        : 'Nhấn đánh dấu để ghi nhận tiến độ và duy trì chuỗi học tập hàng ngày.'}
                    </p>
                  </div>

                  {isCompleted ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-10 shrink-0 cursor-default items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Đã hoàn thành bài học</span>
                    </button>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleMarkCompleted}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      className="shrink-0"
                    >
                      Đánh dấu đã hoàn thành
                      <span className="ml-1.5 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                        +20 XP
                      </span>
                    </Button>
                  )}
                </div>

                {/* Quick practice links for this chapter */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    to={`/flashcards?chapter=${activeLesson.chapterId}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                          Ôn Flashcard chương này
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Lật thẻ ghi nhớ thuật ngữ & mốc số
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </Link>

                  <Link
                    to={`/practice?chapter=${activeLesson.chapterId}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                        <Target className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                          Luyện trắc nghiệm chương này
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Kiểm tra nhanh kiến thức vừa đọc
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </Link>
                </div>

                {/* Prev / Next lesson navigation */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                  <Button
                    variant="outline"
                    size="md"
                    disabled={!prevLesson}
                    title={prevLesson?.title}
                    onClick={() =>
                      prevLesson && handleSelectLessonAndScroll(prevLesson.chapterId, prevLesson.id)
                    }
                    leftIcon={<ArrowLeft className="h-4 w-4 shrink-0" />}
                  >
                    Bài trước
                  </Button>

                  <Button
                    variant={nextLesson ? 'primary' : 'outline'}
                    size="md"
                    disabled={!nextLesson}
                    title={nextLesson?.title}
                    onClick={() =>
                      nextLesson && handleSelectLessonAndScroll(nextLesson.chapterId, nextLesson.id)
                    }
                    rightIcon={<ArrowRight className="h-4 w-4 shrink-0" />}
                  >
                    {nextLesson ? 'Bài tiếp theo' : 'Đã hết bài học'}
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
