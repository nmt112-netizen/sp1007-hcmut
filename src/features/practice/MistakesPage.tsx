import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Play,
  Scale,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card, EmptyState } from '@/components/ui';
import type { Chapter, MistakeRecord, Question } from '@/types';
import { QuizRunner } from './QuizRunner';

type SortMode = 'most_wrong' | 'recent';

interface MistakeEntry {
  question: Question;
  record: MistakeRecord;
  chapter?: Chapter;
}

const CHAPTER_BADGE_CLASSES: Record<string, string> = {
  indigo:
    'border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-300',
  violet:
    'border-violet-200/80 bg-violet-50 text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/60 dark:text-violet-300',
  sky: 'border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/60 dark:text-sky-300',
  amber:
    'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300',
  emerald:
    'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300',
  rose: 'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300',
};

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const MistakesPage: React.FC = () => {
  const { data, progress, removeMistake, showToast } = useApp();

  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('most_wrong');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [reviewQuestions, setReviewQuestions] = useState<Question[] | null>(null);
  const [sessionKey, setSessionKey] = useState<number>(0);

  const sortedChapters = useMemo(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters]
  );

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    for (const ch of data.chapters) {
      map.set(ch.id, ch);
    }
    return map;
  }, [data.chapters]);

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    for (const q of data.questions) {
      map.set(q.id, q);
    }
    return map;
  }, [data.questions]);

  // Join progress.mistakes with data.questions, ignoring orphaned ids
  const allMistakeEntries = useMemo<MistakeEntry[]>(() => {
    const entries: MistakeEntry[] = [];
    for (const record of Object.values(progress.mistakes)) {
      const question = questionMap.get(record.questionId);
      if (!question) continue;
      entries.push({
        question,
        record,
        chapter: chapterMap.get(question.chapterId),
      });
    }
    return entries;
  }, [progress.mistakes, questionMap, chapterMap]);

  const chapterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const entry of allMistakeEntries) {
      counts[entry.question.chapterId] = (counts[entry.question.chapterId] ?? 0) + 1;
    }
    return counts;
  }, [allMistakeEntries]);

  const filteredAndSortedEntries = useMemo(() => {
    const list =
      selectedChapterId === 'all'
        ? allMistakeEntries
        : allMistakeEntries.filter((e) => e.question.chapterId === selectedChapterId);

    return [...list].sort((a, b) => {
      if (sortMode === 'most_wrong') {
        if (b.record.wrongCount !== a.record.wrongCount) {
          return b.record.wrongCount - a.record.wrongCount;
        }
      }
      const timeA = Date.parse(a.record.lastWrongAt) || 0;
      const timeB = Date.parse(b.record.lastWrongAt) || 0;
      return timeB - timeA;
    });
  }, [allMistakeEntries, selectedChapterId, sortMode]);

  const toggleExpand = (questionId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleMarkUnderstood = (questionId: string) => {
    removeMistake(questionId);
    setExpandedIds((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    showToast({
      title: 'Đã hiểu câu hỏi',
      description: 'Đã xóa câu hỏi khỏi sổ tay câu sai.',
      variant: 'success',
    });
  };

  const startReviewAll = () => {
    if (allMistakeEntries.length === 0) return;
    // Snapshot array so removing mistakes mid-session doesn't shift indices
    setReviewQuestions(allMistakeEntries.map((e) => e.question));
    setSessionKey((k) => k + 1);
  };

  const startReviewFiltered = () => {
    if (filteredAndSortedEntries.length === 0) return;
    setReviewQuestions(filteredAndSortedEntries.map((e) => e.question));
    setSessionKey((k) => k + 1);
  };

  const handleRetryWrong = (wrongQuestions: Question[]) => {
    if (wrongQuestions.length === 0) return;
    setReviewQuestions([...wrongQuestions]);
    setSessionKey((k) => k + 1);
  };

  const handleExitReview = () => {
    setReviewQuestions(null);
  };

  // Active review session
  if (reviewQuestions !== null) {
    return (
      <QuizRunner
        key={sessionKey}
        questions={reviewQuestions}
        shuffleOptions={true}
        mode="mistakes"
        title="Ôn tập diệt câu sai"
        onExit={handleExitReview}
        onRetryWrong={handleRetryWrong}
      />
    );
  }

  // Empty state when user has no mistakes at all
  if (allMistakeEntries.length === 0) {
    return (
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm sm:h-12 sm:w-12">
              <BookCheck className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Sổ tay câu sai
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Theo dõi và ôn luyện lại các câu hỏi bạn từng trả lời sai để nắm chắc kiến thức.
              </p>
            </div>
          </div>
        </header>

        <EmptyState
          icon={<Sparkles className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />}
          title="Không còn câu sai nào! Bạn đang nắm bài rất chắc."
          description="Sổ tay của bạn hiện đang trống. Hãy tiếp tục luyện tập thêm hoặc thử sức với đề thi thử để giữ phong độ!"
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/practice">
                <Button variant="primary" size="md" leftIcon={<Play className="h-4 w-4" />}>
                  Luyện tập thêm
                </Button>
              </Link>
              <Link to="/exam">
                <Button variant="outline" size="md">
                  Thử sức thi thử
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm sm:h-12 sm:w-12">
              <BookCheck className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  Sổ tay câu sai
                </h1>
                <Badge variant="danger" size="md">
                  {allMistakeEntries.length} câu đang cần khắc phục
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Ưu tiên ôn lại những câu sai nhiều lần nhất để loại bỏ triệt để lỗ hổng kiến thức.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Flame className="h-4 w-4" />}
              onClick={startReviewAll}
            >
              Luyện tập tất cả câu sai ({allMistakeEntries.length} câu)
            </Button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/70 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Chapter Filter */}
            <div className="w-full sm:w-auto">
              <label htmlFor="mistakes-chapter-filter" className="sr-only">
                Lọc theo chương
              </label>
              <select
                id="mistakes-chapter-filter"
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:min-w-[220px]"
              >
                <option value="all">Tất cả chương ({allMistakeEntries.length})</option>
                {sortedChapters.map((ch) => {
                  const count = chapterCounts[ch.id] ?? 0;
                  return (
                    <option key={ch.id} value={ch.id}>
                      Chương {ch.order}: {ch.shortTitle} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Sort Selector */}
            <div
              role="group"
              aria-label="Sắp xếp câu sai"
              className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
            >
              <button
                type="button"
                onClick={() => setSortMode('most_wrong')}
                className={[
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                  sortMode === 'most_wrong'
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                ].join(' ')}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Sai nhiều nhất</span>
              </button>
              <button
                type="button"
                onClick={() => setSortMode('recent')}
                className={[
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                  sortMode === 'recent'
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                ].join(' ')}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Mới sai gần đây</span>
              </button>
            </div>
          </div>

          {selectedChapterId !== 'all' && filteredAndSortedEntries.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              onClick={startReviewFiltered}
            >
              Ôn riêng chương này ({filteredAndSortedEntries.length} câu)
            </Button>
          )}
        </div>
      </header>

      {/* Filtered Empty State */}
      {filteredAndSortedEntries.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />}
          title="Chương này không có câu sai nào!"
          description="Bạn đã làm rất tốt ở chương đã chọn. Hãy chọn chương khác để tiếp tục khắc phục các câu sai còn lại."
          action={
            <Button variant="primary" size="md" onClick={() => setSelectedChapterId('all')}>
              Xem tất cả chương
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredAndSortedEntries.map(({ question, record, chapter }) => {
            const isExpanded = Boolean(expandedIds[question.id]);
            const chapterBadgeClass =
              CHAPTER_BADGE_CLASSES[chapter?.color ?? 'indigo'] ?? CHAPTER_BADGE_CLASSES.indigo;
            const correctLabel = OPTION_LABELS[question.correctIndex];
            const correctText = question.options[question.correctIndex];
            const formattedDate = formatRelativeDate(record.lastWrongAt);

            return (
              <Card key={question.id} className="space-y-4 p-4 sm:p-5">
                {/* Top Metadata Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {chapter && (
                      <span
                        className={[
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                          chapterBadgeClass,
                        ].join(' ')}
                      >
                        Chương {chapter.order}: {chapter.shortTitle}
                      </span>
                    )}
                    <Badge variant="danger" size="md">
                      Sai {record.wrongCount} lần
                    </Badge>
                    {record.consecutiveCorrect > 0 && (
                      <Badge variant="success" size="md">
                        <CheckCircle2 className="h-3 w-3" />
                        Đúng liên tiếp {record.consecutiveCorrect} lần
                      </Badge>
                    )}
                  </div>
                  {formattedDate && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Lần sai gần nhất: {formattedDate}
                    </span>
                  )}
                </div>

                {/* Question Content */}
                <p className="text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                  {question.content}
                </p>

                {/* Expandable Answer & Explanation */}
                {isExpanded && (
                  <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                        Đáp án đúng
                      </p>
                      <p className="mt-1 text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                        {correctLabel}. {correctText}
                      </p>
                    </div>

                    <div className="border-t border-emerald-200/70 pt-3 dark:border-emerald-800/50">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                        Giải thích chi tiết
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {question.explanation}
                      </p>
                    </div>

                    {question.legalBasis && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200/70 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800/60 dark:bg-slate-900/80 dark:text-indigo-300">
                        <Scale className="h-3.5 w-3.5 shrink-0" />
                        <span>{question.legalBasis}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleExpand(question.id)}
                    leftIcon={
                      isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )
                    }
                  >
                    {isExpanded ? 'Ẩn đáp án & giải thích' : 'Xem đáp án đúng & giải thích'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkUnderstood(question.id)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                    className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800/70 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                  >
                    Đánh dấu đã hiểu
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
