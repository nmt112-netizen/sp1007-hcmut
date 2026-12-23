import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Dumbbell,
  Layers,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Question, QuestionDifficulty } from '@/types';
import { QuizRunner } from './QuizRunner';

type DifficultyFilter = 'all' | QuestionDifficulty;
type CountOption = 10 | 20 | 'all';

interface ActiveSession {
  key: number;
  questions: Question[];
  shuffleOptions: boolean;
  title: string;
}

const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string; activeClass: string }[] = [
  {
    value: 'all',
    label: 'Tất cả',
    activeClass:
      'border-slate-900 bg-slate-900 text-white shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900',
  },
  {
    value: 'easy',
    label: 'Dễ',
    activeClass:
      'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-500 dark:text-white',
  },
  {
    value: 'medium',
    label: 'Trung bình',
    activeClass:
      'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/20 dark:border-amber-500 dark:bg-amber-500 dark:text-slate-950',
  },
  {
    value: 'hard',
    label: 'Khó',
    activeClass:
      'border-rose-600 bg-rose-600 text-white shadow-sm shadow-rose-500/20 dark:border-rose-500 dark:bg-rose-500 dark:text-white',
  },
];

const COUNT_OPTIONS: { value: CountOption; label: string }[] = [
  { value: 10, label: '10 câu' },
  { value: 20, label: '20 câu' },
  { value: 'all', label: 'Tất cả' },
];

const CHAPTER_SELECTED_MAP: Record<string, string> = {
  indigo:
    'border-indigo-500 bg-indigo-50/90 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100',
  violet:
    'border-violet-500 bg-violet-50/90 text-violet-900 dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-100',
  sky: 'border-sky-500 bg-sky-50/90 text-sky-900 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-100',
  amber:
    'border-amber-500 bg-amber-50/90 text-amber-900 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-100',
  emerald:
    'border-emerald-500 bg-emerald-50/90 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100',
  rose: 'border-rose-500 bg-rose-50/90 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100',
};

const CHAPTER_CHECK_MAP: Record<string, string> = {
  indigo: 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500',
  violet: 'border-violet-600 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500',
  sky: 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500',
  amber: 'border-amber-500 bg-amber-500 text-white dark:border-amber-500 dark:bg-amber-500',
  emerald:
    'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500',
  rose: 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500',
};

function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const PracticePage: React.FC = () => {
  const { data, mistakeCount } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const sortedChapters = useMemo(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters],
  );

  const chapterQuestionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of data.questions) {
      counts[q.chapterId] = (counts[q.chapterId] ?? 0) + 1;
    }
    return counts;
  }, [data.questions]);

  const validChapterIds = useMemo(
    () => new Set(sortedChapters.map((c) => c.id)),
    [sortedChapters],
  );

  const initialChapterParam = searchParams.get('chapter');
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>(() => {
    if (initialChapterParam && validChapterIds.has(initialChapterParam)) {
      return [initialChapterParam];
    }
    return [];
  });
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [countOption, setCountOption] = useState<CountOption>(10);
  const [shuffleOptions, setShuffleOptions] = useState(true);

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const sessionCounterRef = useRef(0);
  const handledQuestionParamRef = useRef<string | null>(null);

  // Sync ?chapter= param when navigating in while in setup
  useEffect(() => {
    const chapterParam = searchParams.get('chapter');
    if (chapterParam && validChapterIds.has(chapterParam) && !activeSession) {
      setSelectedChapterIds([chapterParam]);
    }
  }, [searchParams, validChapterIds, activeSession]);

  // Auto-launch 1-question session when ?question={id} is provided
  useEffect(() => {
    const questionParam = searchParams.get('question');
    if (!questionParam) {
      handledQuestionParamRef.current = null;
      return;
    }
    // Include the `open` nonce from global search so re-selecting the same
    // question while already on /practice still launches a fresh 1-question session.
    const handledKey = `${questionParam}:${searchParams.get('open') ?? ''}`;
    if (handledQuestionParamRef.current === handledKey) return;

    const found = data.questions.find((q) => q.id === questionParam);
    if (!found) return;

    handledQuestionParamRef.current = handledKey;
    sessionCounterRef.current += 1;
    setActiveSession({
      key: sessionCounterRef.current,
      questions: [found],
      shuffleOptions,
      title: 'Luyện tập nhanh 1 câu hỏi',
    });
  }, [searchParams, data.questions, shuffleOptions]);

  const isAllChapters = selectedChapterIds.length === 0;

  const matchingQuestions = useMemo(() => {
    return data.questions.filter((q) => {
      if (selectedChapterIds.length > 0 && !selectedChapterIds.includes(q.chapterId)) {
        return false;
      }
      if (difficulty !== 'all' && q.difficulty !== difficulty) {
        return false;
      }
      return true;
    });
  }, [data.questions, selectedChapterIds, difficulty]);

  const effectiveSessionCount = useMemo(() => {
    if (countOption === 'all') return matchingQuestions.length;
    return Math.min(countOption, matchingQuestions.length);
  }, [countOption, matchingQuestions.length]);

  const handleToggleAllChapters = () => {
    setSelectedChapterIds([]);
    if (searchParams.has('chapter')) {
      const next = new URLSearchParams(searchParams);
      next.delete('chapter');
      setSearchParams(next, { replace: true });
    }
  };

  const handleToggleChapter = (chapterId: string) => {
    setSelectedChapterIds((prev) => {
      const exists = prev.includes(chapterId);
      const next = exists ? prev.filter((id) => id !== chapterId) : [...prev, chapterId];
      // If user selected every chapter manually, normalize back to "all"
      if (next.length === sortedChapters.length) {
        return [];
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setSelectedChapterIds([]);
    setDifficulty('all');
    setCountOption(10);
    if (searchParams.has('chapter')) {
      const next = new URLSearchParams(searchParams);
      next.delete('chapter');
      setSearchParams(next, { replace: true });
    }
  };

  const handleStartPractice = () => {
    if (matchingQuestions.length === 0) return;
    const shuffled = shuffleArray(matchingQuestions);
    const chosen =
      countOption === 'all' ? shuffled : shuffled.slice(0, Math.min(countOption, shuffled.length));

    let title = 'Luyện tập tổng hợp';
    if (selectedChapterIds.length === 1) {
      const ch = sortedChapters.find((c) => c.id === selectedChapterIds[0]);
      if (ch) title = `Luyện tập: ${ch.shortTitle}`;
    } else if (selectedChapterIds.length > 1) {
      title = `Luyện tập ${selectedChapterIds.length} chương`;
    }

    sessionCounterRef.current += 1;
    setActiveSession({
      key: sessionCounterRef.current,
      questions: chosen,
      shuffleOptions,
      title,
    });
  };

  const handleExitSession = () => {
    setActiveSession(null);
    if (searchParams.has('question')) {
      const next = new URLSearchParams(searchParams);
      next.delete('question');
      next.delete('open');
      setSearchParams(next, { replace: true });
    }
  };

  const handleRetryWrong = (wrongQuestions: Question[]) => {
    if (wrongQuestions.length === 0) return;
    sessionCounterRef.current += 1;
    setActiveSession((prev) => ({
      key: sessionCounterRef.current,
      questions: shuffleArray(wrongQuestions),
      shuffleOptions: prev ? prev.shuffleOptions : shuffleOptions,
      title: `Ôn lại ${wrongQuestions.length} câu vừa sai`,
    }));
  };

  if (activeSession) {
    return (
      <QuizRunner
        key={activeSession.key}
        questions={activeSession.questions}
        shuffleOptions={activeSession.shuffleOptions}
        mode="practice"
        title={activeSession.title}
        onExit={handleExitSession}
        onRetryWrong={handleRetryWrong}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
            <Dumbbell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              Luyện tập trắc nghiệm
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Chọn phạm vi chương, độ khó và số câu hỏi. Giải thích chi tiết &amp; căn cứ pháp lý hiển
              thị ngay sau mỗi câu.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <Badge variant="primary" size="md">
            <Layers className="h-3.5 w-3.5" />
            <span>{data.questions.length} câu hỏi</span>
          </Badge>
          {mistakeCount > 0 && (
            <Link
              to="/mistakes"
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{mistakeCount} câu sai</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Configuration Card */}
      <Card padding="lg" className="space-y-6">
        {/* Step 1: Chapters */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1. Chọn phạm vi chương
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Có thể chọn một hoặc nhiều chương cùng lúc để trộn đề.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleAllChapters}
              aria-pressed={isAllChapters}
              className={[
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                isAllChapters
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-300',
              ].join(' ')}
            >
              {isAllChapters && <Check className="h-3.5 w-3.5" />}
              <span>Tất cả các chương</span>
              <span
                className={[
                  'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                  isAllChapters
                    ? 'bg-white/25 text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
                ].join(' ')}
              >
                {data.questions.length}
              </span>
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {sortedChapters.map((chapter) => {
              const isSelected = selectedChapterIds.includes(chapter.id);
              const qCount = chapterQuestionCounts[chapter.id] ?? 0;
              const selectedStyle =
                CHAPTER_SELECTED_MAP[chapter.color] ?? CHAPTER_SELECTED_MAP.indigo;
              const checkStyle = CHAPTER_CHECK_MAP[chapter.color] ?? CHAPTER_CHECK_MAP.indigo;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleToggleChapter(chapter.id)}
                  aria-pressed={isSelected}
                  className={[
                    'flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                    isSelected
                      ? `${selectedStyle} shadow-sm`
                      : 'border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/70',
                  ].join(' ')}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wide opacity-70">
                      Chương {chapter.order}
                    </div>
                    <div className="text-sm font-bold leading-snug">{chapter.shortTitle}</div>
                    <div className="text-xs opacity-75">{qCount} câu hỏi</div>
                  </div>
                  <span
                    className={[
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                      isSelected
                        ? checkStyle
                        : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800',
                    ].join(' ')}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="border-t border-slate-100 dark:border-slate-800" />

        {/* Step 2 & 3: Difficulty + Question Count */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              2. Mức độ khó
            </h2>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const isActive = difficulty === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDifficulty(opt.value)}
                    aria-pressed={isActive}
                    className={[
                      'inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                      isActive
                        ? opt.activeClass
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              3. Số lượng câu hỏi
            </h2>
            <div className="flex flex-wrap gap-2">
              {COUNT_OPTIONS.map((opt) => {
                const isActive = countOption === opt.value;
                const displayLabel =
                  opt.value === 'all' ? `Tất cả (${matchingQuestions.length})` : opt.label;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setCountOption(opt.value)}
                    aria-pressed={isActive}
                    className={[
                      'inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                      isActive
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800',
                    ].join(' ')}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800" />

        {/* Step 4: Shuffle Options Toggle + Start Action */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            role="switch"
            aria-checked={shuffleOptions}
            onClick={() => setShuffleOptions((prev) => !prev)}
            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-left transition-colors hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-800"
          >
            <span
              className={[
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200',
                shuffleOptions ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600',
              ].join(' ')}
            >
              <span
                className={[
                  'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                  shuffleOptions ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </span>
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Shuffle className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              <span>Xáo trộn thứ tự đáp án A, B, C, D</span>
            </span>
          </button>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-center text-xs text-slate-500 sm:text-right dark:text-slate-400">
              Tìm thấy{' '}
              <strong className="font-bold text-slate-900 dark:text-slate-100">
                {matchingQuestions.length}
              </strong>{' '}
              câu phù hợp
            </span>
            <Button
              size="lg"
              variant="primary"
              disabled={matchingQuestions.length === 0}
              onClick={handleStartPractice}
              leftIcon={<Play className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {matchingQuestions.length > 0
                ? `Bắt đầu luyện tập (${effectiveSessionCount} câu)`
                : 'Bắt đầu luyện tập'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Empty match helper */}
      {matchingQuestions.length === 0 && (
        <EmptyState
          icon={<SlidersHorizontal className="h-7 w-7" />}
          title="Không có câu hỏi phù hợp với bộ lọc hiện tại"
          description="Hãy mở rộng thêm chương hoặc chọn lại mức độ khó 'Tất cả' để bắt đầu luyện tập."
          action={
            <Button
              variant="outline"
              onClick={handleResetFilters}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Đặt lại bộ lọc
            </Button>
          }
        />
      )}
    </div>
  );
};
