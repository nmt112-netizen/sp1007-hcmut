import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Flag,
  LayoutGrid,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, BadgeVariant, Button, Card, ProgressBar } from '@/components/ui';
import { Chapter, ExamMode, Question, QuestionDifficulty } from '@/types';

export interface ShuffledExamOption {
  originalIndex: number;
  text: string;
}

export interface ExamQuestionItem {
  question: Question;
  options: ShuffledExamOption[];
}

export interface ExamSessionProps {
  mode: ExamMode;
  items: ExamQuestionItem[];
  durationSeconds: number;
  onSubmit: (payload: {
    selectedByQuestionId: Record<string, number | null>;
    flaggedByQuestionId: Record<string, boolean>;
    elapsedSeconds: number;
  }) => void;
  onExit: () => void;
}

const OPTION_LABELS: ['A', 'B', 'C', 'D'] = ['A', 'B', 'C', 'D'];

const CHAPTER_BADGE_VARIANT: Record<string, BadgeVariant> = {
  indigo: 'primary',
  violet: 'violet',
  emerald: 'success',
  amber: 'warning',
  rose: 'danger',
  sky: 'primary',
};

const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { label: string; variant: BadgeVariant }
> = {
  easy: { label: 'Dễ', variant: 'success' },
  medium: { label: 'Trung bình', variant: 'warning' },
  hard: { label: 'Khó', variant: 'danger' },
};

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamSession: React.FC<ExamSessionProps> = ({
  mode,
  items,
  durationSeconds,
  onSubmit,
  onExit,
}) => {
  const { data } = useApp();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedByQuestionId, setSelectedByQuestionId] = useState<
    Record<string, number | null>
  >({});
  const [flaggedByQuestionId, setFlaggedByQuestionId] = useState<
    Record<string, boolean>
  >({});
  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const submittedRef = useRef(false);
  const latestStateRef = useRef({
    selectedByQuestionId,
    flaggedByQuestionId,
    remainingSeconds,
  });

  useEffect(() => {
    latestStateRef.current = {
      selectedByQuestionId,
      flaggedByQuestionId,
      remainingSeconds,
    };
  }, [selectedByQuestionId, flaggedByQuestionId, remainingSeconds]);

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    for (const ch of data.chapters) {
      map.set(ch.id, ch);
    }
    return map;
  }, [data.chapters]);

  const totalQuestions = items.length;
  const currentItem = items[currentIndex] ?? null;

  const answeredCount = useMemo(
    () =>
      items.reduce(
        (acc, item) =>
          selectedByQuestionId[item.question.id] !== undefined &&
          selectedByQuestionId[item.question.id] !== null
            ? acc + 1
            : acc,
        0,
      ),
    [items, selectedByQuestionId],
  );

  const flaggedCount = useMemo(
    () =>
      items.reduce(
        (acc, item) => (flaggedByQuestionId[item.question.id] ? acc + 1 : acc),
        0,
      ),
    [items, flaggedByQuestionId],
  );

  const blankCount = Math.max(0, totalQuestions - answeredCount);

  const performSubmit = useCallback(
    (overrideRemaining?: number) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const latest = latestStateRef.current;
      const remaining =
        overrideRemaining !== undefined ? overrideRemaining : latest.remainingSeconds;
      const elapsedSeconds = Math.min(
        durationSeconds,
        Math.max(0, durationSeconds - remaining),
      );
      onSubmit({
        selectedByQuestionId: latest.selectedByQuestionId,
        flaggedByQuestionId: latest.flaggedByQuestionId,
        elapsedSeconds,
      });
    },
    [durationSeconds, onSubmit],
  );

  // Countdown timer (1s tick) with guarded auto-submit at 00:00
  useEffect(() => {
    submittedRef.current = false;
    setRemainingSeconds(durationSeconds);

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            performSubmit(0);
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [durationSeconds, performSubmit]);

  // Warn user before closing/refreshing tab while exam is active
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (submittedRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleSelectOption = (questionId: string, originalIndex: number) => {
    setSelectedByQuestionId((prev) => ({
      ...prev,
      [questionId]: originalIndex,
    }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedByQuestionId((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleJumpToQuestion = (index: number) => {
    if (index < 0 || index >= totalQuestions) return;
    setCurrentIndex(index);
    setMobileNavOpen(false);
  };

  const isLowTime = remainingSeconds < 300;
  const modeLabel = mode === 'standard' ? 'Đề chuẩn' : 'Đề nhanh';

  const renderNavigatorContent = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Tiến độ làm bài</span>
          <span className="text-indigo-600 dark:text-indigo-400">
            {answeredCount}/{totalQuestions} câu
          </span>
        </div>
        <ProgressBar
          value={answeredCount}
          max={Math.max(totalQuestions, 1)}
          color={answeredCount === totalQuestions ? 'emerald' : 'indigo'}
          size="sm"
        />
      </div>

      {/* Grid 1..N */}
      <div className="grid grid-cols-5 gap-2">
        {items.map((item, idx) => {
          const qId = item.question.id;
          const isCurrent = idx === currentIndex;
          const isAnswered =
            selectedByQuestionId[qId] !== undefined &&
            selectedByQuestionId[qId] !== null;
          const isFlagged = Boolean(flaggedByQuestionId[qId]);

          let cellClass =
            'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-600 dark:hover:bg-slate-800';

          if (isFlagged) {
            cellClass =
              'border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/80 dark:bg-amber-950/50 dark:text-amber-200';
          } else if (isAnswered) {
            cellClass =
              'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-700/80 dark:bg-emerald-950/45 dark:text-emerald-300';
          }

          if (isCurrent) {
            cellClass = `${cellClass} ring-2 ring-indigo-600 ring-offset-1 dark:ring-indigo-400 dark:ring-offset-slate-900 font-extrabold`;
          }

          return (
            <button
              key={qId}
              type="button"
              onClick={() => handleJumpToQuestion(idx)}
              className={[
                'relative flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all',
                cellClass,
              ].join(' ')}
              aria-label={`Câu ${idx + 1}${isAnswered ? ', đã chọn đáp án' : ', chưa làm'}${isFlagged ? ', đã gắn cờ' : ''}`}
            >
              {idx + 1}
              {isFlagged && (
                <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
                  <Flag className="h-2 w-2 fill-current" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-slate-200/80 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded border border-indigo-600 bg-white ring-1 ring-indigo-600 dark:border-indigo-400 dark:bg-slate-900 dark:ring-indigo-400" />
          <span>Đang xem</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded border border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/60" />
          <span>Đã làm ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded border border-amber-400 bg-amber-50 dark:border-amber-600 dark:bg-amber-950/60" />
          <span>Gắn cờ ({flaggedCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900" />
          <span>Chưa làm ({blankCount})</span>
        </div>
      </div>

      <Button
        variant="primary"
        size="md"
        onClick={() => {
          setMobileNavOpen(false);
          setShowSubmitModal(true);
        }}
        leftIcon={<Send className="h-4 w-4" />}
        className="w-full"
      >
        Nộp bài ({answeredCount}/{totalQuestions})
      </Button>
    </div>
  );

  if (!currentItem) {
    return null;
  }

  const currentQuestion = currentItem.question;
  const currentSelected = selectedByQuestionId[currentQuestion.id] ?? null;
  const currentFlagged = Boolean(flaggedByQuestionId[currentQuestion.id]);
  const chapter = chapterMap.get(currentQuestion.chapterId);
  const diffMeta = DIFFICULTY_META[currentQuestion.difficulty];

  return (
    <div className="space-y-4">
      {/* Sticky Exam Top Bar */}
      <div className="sticky top-16 z-20 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Exit + Mode label */}
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowExitModal(true)}
              leftIcon={<ArrowLeft className="h-4 w-4 shrink-0" />}
              className="shrink-0"
            >
              Thoát
            </Button>
            <Badge variant={mode === 'standard' ? 'primary' : 'violet'} size="md">
              {modeLabel}
            </Badge>
            <span className="hidden text-xs font-semibold text-slate-500 dark:text-slate-400 sm:inline">
              Đã làm {answeredCount} / {totalQuestions}
            </span>
          </div>

          {/* Center/Right: Countdown timer + Actions */}
          <div className="flex items-center gap-2">
            <div
              className={[
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-extrabold tabular-nums transition-colors',
                isLowTime
                  ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
              ].join(' ')}
              aria-live="polite"
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatTime(remainingSeconds)}</span>
            </div>

            {/* Mobile Question Map button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileNavOpen(true)}
              leftIcon={<LayoutGrid className="h-4 w-4 shrink-0" />}
              className="lg:hidden"
            >
              <span className="hidden sm:inline">Bản đồ</span>
              <span className="sm:hidden">
                {answeredCount}/{totalQuestions}
              </span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowSubmitModal(true)}
              leftIcon={<Send className="h-3.5 w-3.5 shrink-0" />}
              className="shrink-0"
            >
              Nộp bài
            </Button>
          </div>
        </div>
      </div>

      {/* Main 2-part layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr,300px]">
        {/* Left: Active question area */}
        <Card padding="md" className="space-y-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Câu {currentIndex + 1} / {totalQuestions}
              </span>
              {chapter && (
                <Badge
                  variant={CHAPTER_BADGE_VARIANT[chapter.color] ?? 'primary'}
                  size="md"
                >
                  Ch.{chapter.order}: {chapter.shortTitle || chapter.title}
                </Badge>
              )}
              <Badge variant={diffMeta.variant} size="md">
                {diffMeta.label}
              </Badge>
            </div>

            <button
              type="button"
              onClick={() => handleToggleFlag(currentQuestion.id)}
              className={[
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all',
                currentFlagged
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-700 dark:hover:text-amber-300',
              ].join(' ')}
            >
              <Flag className={`h-3.5 w-3.5 ${currentFlagged ? 'fill-current' : ''}`} />
              <span>{currentFlagged ? 'Đã gắn cờ' : 'Gắn cờ xem lại'}</span>
            </button>
          </div>

          <h2 className="text-base font-bold leading-relaxed text-slate-900 dark:text-white sm:text-lg">
            {currentQuestion.content}
          </h2>

          {/* Options A-D */}
          <div className="space-y-2.5">
            {currentItem.options.map((option, displayIdx) => {
              const label = OPTION_LABELS[displayIdx];
              const isSelected = currentSelected === option.originalIndex;

              return (
                <button
                  key={`${currentQuestion.id}-opt-${option.originalIndex}`}
                  type="button"
                  onClick={() =>
                    handleSelectOption(currentQuestion.id, option.originalIndex)
                  }
                  className={[
                    'flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 shadow-sm dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-50'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/30 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/25',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-colors',
                      isSelected
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                    ].join(' ')}
                  >
                    {label}
                  </span>
                  <span className="flex-1 pt-0.5 text-sm font-medium leading-relaxed sm:text-[15px]">
                    {option.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Prev / Next navigation */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <Button
              variant="outline"
              size="md"
              disabled={currentIndex === 0}
              onClick={() => handleJumpToQuestion(currentIndex - 1)}
              leftIcon={<ArrowLeft className="h-4 w-4 shrink-0" />}
            >
              Câu trước
            </Button>

            {currentIndex + 1 < totalQuestions ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => handleJumpToQuestion(currentIndex + 1)}
                rightIcon={<ArrowRight className="h-4 w-4 shrink-0" />}
              >
                Câu sau
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => setShowSubmitModal(true)}
                rightIcon={<Send className="h-4 w-4 shrink-0" />}
              >
                Nộp bài
              </Button>
            )}
          </div>
        </Card>

        {/* Right: Sticky Question Navigator (desktop) */}
        <aside className="hidden lg:block">
          <Card padding="sm" className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto">
            <div className="mb-3 flex items-center gap-2 px-0.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <LayoutGrid className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bản đồ câu hỏi
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Nhấn số câu để chuyển nhanh
                </p>
              </div>
            </div>
            {renderNavigatorContent()}
          </Card>
        </aside>
      </div>

      {/* Mobile Question Navigator Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bản đồ câu hỏi ({answeredCount}/{totalQuestions})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Đóng bản đồ câu hỏi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavigatorContent()}
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowExitModal(false)}
        >
          <Card
            padding="md"
            className="w-full max-w-md space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Xác nhận thoát phòng thi
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Bạn chưa nộp bài. Thoát sẽ mất tiến trình hiện tại!
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" size="md" onClick={() => setShowExitModal(false)}>
                Tiếp tục làm bài
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={() => {
                  submittedRef.current = true;
                  onExit();
                }}
              >
                Thoát không lưu
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowSubmitModal(false)}
        >
          <Card
            padding="md"
            className="w-full max-w-md space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Send className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Xác nhận nộp bài thi
                </h3>
                {blankCount > 0 ? (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Bạn còn{' '}
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {blankCount} câu chưa làm
                    </span>
                    {flaggedCount > 0 && (
                      <>
                        {' '}
                        và{' '}
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {flaggedCount} câu đang gắn cờ xem lại
                        </span>
                      </>
                    )}
                    . Bạn vẫn muốn nộp bài ngay?
                  </p>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Bạn đã hoàn thành toàn bộ{' '}
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {totalQuestions} câu hỏi
                    </span>
                    {flaggedCount > 0 && (
                      <>
                        {' '}
                        (có{' '}
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {flaggedCount} câu đang gắn cờ xem lại
                        </span>
                        )
                      </>
                    )}
                    . Sẵn sàng chấm điểm?
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" size="md" onClick={() => setShowSubmitModal(false)}>
                Kiểm tra lại
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setShowSubmitModal(false);
                  performSubmit();
                }}
              >
                Nộp bài ngay
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
