import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Flame,
  Layers,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, ProgressBar } from '@/components/ui';
import { Chapter } from '@/types';

const BADGE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Flame,
  Crown,
  BookOpenCheck,
  Award,
  CheckCircle2,
};

const BADGE_COLOR_CLASSES: Record<
  string,
  { bg: string; icon: string; border: string; badge: 'primary' | 'violet' | 'success' | 'warning' | 'danger' }
> = {
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-950/60',
    icon: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    badge: 'primary',
  },
  violet: {
    bg: 'bg-violet-50 dark:bg-violet-950/60',
    icon: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-200 dark:border-violet-800/70',
    badge: 'violet',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    icon: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    badge: 'success',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    icon: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800/70',
    badge: 'warning',
  },
  orange: {
    bg: 'bg-orange-50 dark:bg-orange-950/60',
    icon: 'text-orange-600 dark:text-orange-400',
    border: 'border-orange-200 dark:border-orange-800/70',
    badge: 'warning',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    icon: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-800/70',
    badge: 'danger',
  },
  sky: {
    bg: 'bg-sky-50 dark:bg-sky-950/60',
    icon: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-800/70',
    badge: 'primary',
  },
};

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
}

export const DashboardPage: React.FC = () => {
  const { data, progress, mistakeCount } = useApp();

  const sortedChapters = useMemo<Chapter[]>(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters],
  );

  // XP within current level (every 100 XP = 1 level). Derive level from XP so the
  // banner stays consistent even if stored level is stale (e.g. after import).
  const safeXp = Number.isFinite(progress.xp) ? Math.max(0, Math.floor(progress.xp)) : 0;
  const derivedLevel = Math.floor(safeXp / 100) + 1;
  const xpInCurrentLevel = safeXp % 100;

  // Streak is only "current" if the last study day is today or yesterday.
  const displayStreak = useMemo(() => {
    if (!progress.lastStudyDate) return 0;
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return progress.lastStudyDate === fmt(now) || progress.lastStudyDate === fmt(yesterday)
      ? progress.currentStreak
      : 0;
  }, [progress.lastStudyDate, progress.currentStreak]);
  const completedLessonsCount = progress.completedLessonIds.filter((id) =>
    data.lessons.some((l) => l.id === id),
  ).length;
  const totalLessonsCount = data.lessons.length;

  const masteredCardsCount = progress.masteredFlashcardIds.filter((id) =>
    data.flashcards.some((c) => c.id === id),
  ).length;
  const totalCardsCount = data.flashcards.length;

  // Exam stats — sort a copy by createdAt so imported/restored data in any order
  // still yields the correct latest exam and trend direction.
  const sortedExamHistory = useMemo(() => {
    return [...progress.examHistory].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });
  }, [progress.examHistory]);

  const latestExam = sortedExamHistory[0] ?? null;
  const averageExamScore = useMemo(() => {
    if (sortedExamHistory.length === 0) return null;
    const sum = sortedExamHistory.reduce((acc, item) => acc + item.score, 0);
    return Math.round((sum / sortedExamHistory.length) * 100) / 100;
  }, [sortedExamHistory]);

  // Last 8 exams chronologically (oldest -> newest)
  const recentExamTrend = useMemo(() => sortedExamHistory.slice(0, 8).reverse(), [sortedExamHistory]);

  // Chapter accuracy breakdown
  const chapterPerformance = useMemo(() => {
    return sortedChapters.map((chapter) => {
      const stat = progress.chapterStats[chapter.id];
      const attempts = stat?.attempts ?? 0;
      const correct = stat?.correct ?? 0;
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
      return {
        chapter,
        attempts,
        correct,
        accuracy,
      };
    });
  }, [sortedChapters, progress.chapterStats]);

  // Priority recommendation: weakest attempted chapter (<80%) first; otherwise the
  // first chapter never practiced; otherwise the lowest attempted chapter to maintain.
  const priorityRecommendation = useMemo<{
    chapter: Chapter | null;
    reason: string;
    isWeakness: boolean;
    kind: 'weakness' | 'unexplored' | 'maintain';
    accuracy: number | null;
  }>(() => {
    const attempted = chapterPerformance.filter((c) => c.attempts > 0 && c.accuracy !== null);
    const weakest = [...attempted].sort((a, b) => {
      const diff = (a.accuracy ?? 0) - (b.accuracy ?? 0);
      if (diff !== 0) return diff;
      return b.attempts - a.attempts;
    })[0];

    if (weakest && (weakest.accuracy ?? 0) < 80) {
      return {
        chapter: weakest.chapter,
        kind: 'weakness',
        reason: `Bạn đã làm ${weakest.attempts} câu ở chương này và đạt độ chính xác ${weakest.accuracy}%. Hãy ôn lại lý thuyết và luyện thêm để kéo điểm lên trên 80%.`,
        isWeakness: true,
        accuracy: weakest.accuracy,
      };
    }

    const firstUnattempted = chapterPerformance.find((c) => c.attempts === 0)?.chapter ?? null;
    if (firstUnattempted) {
      return {
        chapter: firstUnattempted,
        kind: 'unexplored',
        reason:
          attempted.length === 0
            ? 'Bạn chưa luyện câu hỏi nào. Hãy bắt đầu đọc lý thuyết và làm thử vài câu ở chương này để hệ thống phân tích điểm mạnh/yếu cho bạn.'
            : 'Các chương đã luyện đều đang khá ổn, nhưng chương này bạn chưa làm câu nào. Khám phá ngay để không bỏ sót lỗ hổng kiến thức.',
        isWeakness: false,
        accuracy: null,
      };
    }

    const completedSet = new Set(progress.completedLessonIds);
    const firstUnfinished = sortedChapters.find((ch) =>
      data.lessons.some((l) => l.chapterId === ch.id && !completedSet.has(l.id)),
    );
    const fallback = firstUnfinished ?? weakest?.chapter ?? sortedChapters[0] ?? null;
    if (fallback && weakest && fallback.id === weakest.chapter.id) {
      return {
        chapter: fallback,
        kind: 'maintain',
        reason: `Mọi chương đều đạt từ 80% trở lên — rất tốt! Chương ${weakest.chapter.shortTitle} (${weakest.accuracy}%) là chương thấp nhất hiện tại, hãy luyện tiếp để giữ vững phong độ.`,
        isWeakness: false,
        accuracy: weakest.accuracy,
      };
    }
    return {
      chapter: fallback,
      kind: 'unexplored',
      reason:
        'Hãy bắt đầu đọc lý thuyết và làm thử vài câu ở chương này để hệ thống phân tích điểm mạnh/yếu cho bạn.',
      isWeakness: false,
      accuracy: null,
    };
  }, [chapterPerformance, progress.completedLessonIds, sortedChapters, data.lessons]);

  const unlockedBadgeSet = useMemo(
    () => new Set(progress.unlockedBadgeIds),
    [progress.unlockedBadgeIds],
  );
  const unlockedKnownCount = useMemo(
    () => data.badges.filter((b) => unlockedBadgeSet.has(b.id)).length,
    [data.badges, unlockedBadgeSet],
  );

  return (
    <div className="space-y-6">
      {/* 1. Welcome & Gamification Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-5 text-white shadow-soft sm:p-7">
        <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-violet-400/20 blur-2xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                Cấp {derivedLevel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-100 backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                {displayStreak} ngày liên tiếp
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100">
                <Trophy className="h-3.5 w-3.5 text-amber-200" />
                Kỷ lục: {progress.longestStreak} ngày
              </span>
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
                Chào mừng trở lại với Pháp Luật Đại Cương!
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-indigo-100">
                Duy trì nhịp học mỗi ngày để nắm vững 6 chương trọng tâm, làm chủ mốc số pháp lý và đạt điểm cao trong kỳ thi.
              </p>
            </div>

            {/* XP progress bar */}
            <div className="max-w-md space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-100">
                <span>Tiến độ lên Cấp {derivedLevel + 1}</span>
                <span className="tabular-nums">
                  {xpInCurrentLevel} / 100 XP (Tổng: {safeXp} XP)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, xpInCurrentLevel))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick CTAs */}
          <div className="flex shrink-0 flex-wrap gap-2.5 sm:flex-nowrap lg:flex-col xl:flex-row">
            <Link
              to="/practice"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-indigo-700 shadow-sm transition-all hover:bg-indigo-50 active:scale-[0.98] sm:w-auto"
            >
              <Target className="h-4 w-4 shrink-0" />
              <span>Tiếp tục luyện tập</span>
            </Link>
            <Link
              to="/exam"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition-all hover:bg-white/20 active:scale-[0.98] sm:w-auto"
            >
              <ClipboardCheck className="h-4 w-4 shrink-0" />
              <span>Thi thử ngay</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. 4 KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Link to="/theory" className="group block">
          <Card padding="sm" hoverable className="h-full space-y-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <BookOpen className="h-4 w-4" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tiến độ lý thuyết
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {completedLessonsCount}/{totalLessonsCount}{' '}
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  bài
                </span>
              </p>
            </div>
            <ProgressBar
              value={completedLessonsCount}
              max={Math.max(totalLessonsCount, 1)}
              color="indigo"
              size="sm"
            />
          </Card>
        </Link>

        <Link to="/flashcards" className="group block">
          <Card padding="sm" hoverable className="h-full space-y-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
                <Layers className="h-4 w-4" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-500 dark:text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Flashcard đã thuộc
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {masteredCardsCount}/{totalCardsCount}{' '}
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  thẻ
                </span>
              </p>
            </div>
            <ProgressBar
              value={masteredCardsCount}
              max={Math.max(totalCardsCount, 1)}
              color="violet"
              size="sm"
            />
          </Card>
        </Link>

        <Link to="/mistakes" className="group block">
          <Card padding="sm" hoverable className="h-full space-y-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div
                className={[
                  'flex h-9 w-9 items-center justify-center rounded-xl',
                  mistakeCount > 0
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400'
                    : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
                ].join(' ')}
              >
                {mistakeCount > 0 ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Sổ câu sai
              </p>
              <p
                className={[
                  'mt-0.5 text-lg font-extrabold sm:text-xl',
                  mistakeCount > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400',
                ].join(' ')}
              >
                {mistakeCount}{' '}
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  câu
                </span>
              </p>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {mistakeCount > 0
                ? 'Nhấn để ôn khắc phục ngay'
                : 'Sạch câu sai — làm tốt lắm!'}
            </p>
          </Card>
        </Link>

        <Link to="/exam" className="group block">
          <Card padding="sm" hoverable className="h-full space-y-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
                <TrendingUp className="h-4 w-4" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-500 dark:text-slate-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Điểm thi thử
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {latestExam ? `${latestExam.score.toFixed(2)}/10` : 'Chưa thi'}
              </p>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {averageExamScore !== null
                ? `Trung bình: ${averageExamScore.toFixed(2)}/10 (${progress.examHistory.length} đề)`
                : 'Làm đề đầu tiên để theo dõi'}
            </p>
          </Card>
        </Link>
      </section>

      {/* 3. Weakness Analysis + Priority Card */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr,1fr]">
        {/* Horizontal bar chart */}
        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Phân tích độ chính xác theo chương
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dựa trên lịch sử trả lời trắc nghiệm & thi thử của bạn
              </p>
            </div>
            <Link
              to="/practice"
              className="shrink-0 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Luyện tập
            </Link>
          </div>

          <div className="space-y-3.5">
            {chapterPerformance.map(({ chapter, attempts, correct, accuracy }) => {
              let barColor = 'bg-slate-300 dark:bg-slate-700';
              let textTone = 'text-slate-500 dark:text-slate-400';

              if (accuracy !== null) {
                if (accuracy >= 80) {
                  barColor = 'bg-emerald-500';
                  textTone = 'text-emerald-600 dark:text-emerald-400';
                } else if (accuracy >= 50) {
                  barColor = 'bg-amber-500';
                  textTone = 'text-amber-600 dark:text-amber-400';
                } else {
                  barColor = 'bg-rose-500';
                  textTone = 'text-rose-600 dark:text-rose-400';
                }
              }

              return (
                <div key={chapter.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                      Ch.{chapter.order}: {chapter.shortTitle || chapter.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-2 tabular-nums">
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {attempts > 0 ? `${correct}/${attempts}` : 'Chưa luyện'}
                      </span>
                      <span className={`w-9 text-right font-extrabold ${textTone}`}>
                        {accuracy !== null ? `${accuracy}%` : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
                      style={{ width: `${accuracy ?? 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Priority Weakness Recommendation Card */}
        <Card
          padding="md"
          className={[
            'flex flex-col justify-between gap-4 border',
            priorityRecommendation.isWeakness
              ? 'border-rose-200/80 bg-gradient-to-br from-rose-50/70 to-amber-50/50 dark:border-rose-900/60 dark:from-rose-950/30 dark:to-amber-950/20'
              : 'border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-violet-50/50 dark:border-indigo-900/60 dark:from-indigo-950/30 dark:to-violet-950/20',
          ].join(' ')}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  priorityRecommendation.kind === 'weakness'
                    ? 'danger'
                    : priorityRecommendation.kind === 'maintain'
                      ? 'success'
                      : 'primary'
                }
                size="md"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {priorityRecommendation.kind === 'weakness'
                  ? 'Điểm yếu cần ưu tiên ôn ngay'
                  : priorityRecommendation.kind === 'maintain'
                    ? 'Ôn tiếp để giữ phong độ'
                    : 'Chương chưa khám phá'}
              </Badge>
            </div>

            {priorityRecommendation.chapter ? (
              <>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Chương {priorityRecommendation.chapter.order}
                  </p>
                  <h3 className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
                    {priorityRecommendation.chapter.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {priorityRecommendation.reason}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Chưa có dữ liệu chương học để gợi ý.
              </p>
            )}
          </div>

          {priorityRecommendation.chapter && (
            <div className="flex flex-col gap-2">
              <Link
                to={`/practice?chapter=${priorityRecommendation.chapter.id}`}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span>Luyện ngay chương này</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={`/theory?chapter=${priorityRecommendation.chapter.id}`}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Ôn lý thuyết chương này
              </Link>
            </div>
          )}
        </Card>
      </section>

      {/* 4. Exam Score Trend */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Lịch sử điểm thi thử
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Biểu đồ tối đa 8 lần thi gần nhất (thang điểm 10)
            </p>
          </div>
          <Link
            to="/exam"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Vào phòng thi</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentExamTrend.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <ClipboardCheck className="mb-2.5 h-8 w-8 text-indigo-500 dark:text-indigo-400" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Bạn chưa thực hiện bài thi thử nào
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              Thử sức với đề thi nhanh 20 câu (20 phút) hoặc đề chuẩn 40 câu (45 phút) để theo dõi biểu đồ tiến bộ.
            </p>
            <Link
              to="/exam"
              className="mt-4 inline-flex h-8 items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Làm đề thi thử đầu tiên
            </Link>
          </div>
        ) : (
          <div className="pt-2">
            <div className="flex h-44 items-end gap-2 sm:gap-4">
              {recentExamTrend.map((exam) => {
                const heightPercent = Math.max(8, Math.min(100, Math.round((exam.score / 10) * 100)));
                const barTone =
                  exam.score >= 8.5
                    ? 'from-emerald-500 to-teal-400'
                    : exam.score >= 7
                      ? 'from-indigo-500 to-violet-500'
                      : exam.score >= 5
                        ? 'from-amber-500 to-amber-400'
                        : 'from-rose-500 to-rose-400';

                return (
                  <div
                    key={exam.id}
                    className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                    title={`${exam.mode === 'standard' ? 'Đề chuẩn' : 'Đề nhanh'} • ${exam.score.toFixed(2)}/10 (${exam.correctCount}/${exam.totalQuestions})`}
                  >
                    <span className="text-[11px] font-extrabold tabular-nums text-slate-700 dark:text-slate-200">
                      {exam.score.toFixed(1)}
                    </span>
                    <div className="flex h-28 w-full max-w-[48px] items-end overflow-hidden rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                      <div
                        className={`w-full rounded-md bg-gradient-to-t transition-all duration-500 group-hover:opacity-90 ${barTone}`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="max-w-full truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {formatShortDate(exam.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* 5. Badges Shelf */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Tủ Huy hiệu thành tích
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đã mở khóa {unlockedKnownCount}/{data.badges.length} huy hiệu
            </p>
          </div>
          <Badge variant="violet" size="md">
            <Award className="h-3.5 w-3.5" />
            {unlockedKnownCount}/{data.badges.length}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {data.badges.map((badge) => {
            const isUnlocked = unlockedBadgeSet.has(badge.id);
            const Icon = BADGE_ICON_MAP[badge.icon] ?? Award;
            const palette = BADGE_COLOR_CLASSES[badge.color] ?? BADGE_COLOR_CLASSES.indigo;

            return (
              <Card
                key={badge.id}
                padding="sm"
                className={[
                  'flex flex-col items-start gap-3 transition-all sm:p-4',
                  isUnlocked
                    ? `border ${palette.border}`
                    : 'opacity-65 grayscale dark:opacity-55',
                ].join(' ')}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div
                    className={[
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      isUnlocked
                        ? `${palette.bg} ${palette.icon}`
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500',
                    ].join(' ')}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {isUnlocked ? (
                    <Badge variant={palette.badge} size="sm">
                      Đã mở khóa
                    </Badge>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      <Lock className="h-3 w-3" />
                      Khóa
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {badge.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
