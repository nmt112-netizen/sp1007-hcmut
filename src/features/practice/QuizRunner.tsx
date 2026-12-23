import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Scale,
  Sparkles,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, BadgeVariant, Button, Card, EmptyState, ProgressBar } from '@/components/ui';
import { Chapter, Question, QuestionDifficulty } from '@/types';

export interface SessionAnswerRecord {
  question: Question;
  selectedOriginalIndex: number;
  isCorrect: boolean;
}

export interface QuizRunnerProps {
  questions: Question[];
  shuffleOptions: boolean;
  mode?: 'practice' | 'mistakes';
  title?: string;
  onExit: () => void;
  onRetryWrong?: (wrongQuestions: Question[]) => void;
}

interface DisplayedOption {
  originalIndex: 0 | 1 | 2 | 3;
  text: string;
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

function shuffleOptionOrder(
  options: [string, string, string, string],
  shouldShuffle: boolean,
): DisplayedOption[] {
  const indexed: DisplayedOption[] = options.map((text, idx) => ({
    originalIndex: idx as 0 | 1 | 2 | 3,
    text,
  }));

  if (!shouldShuffle) {
    return indexed;
  }

  const copy = [...indexed];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getSummaryMessage(percent: number): {
  heading: string;
  subtitle: string;
  tone: 'emerald' | 'indigo' | 'amber' | 'rose';
} {
  if (percent >= 90) {
    return {
      heading: 'Xuất sắc! Bạn nắm rất vững kiến thức',
      subtitle: 'Tỷ lệ chính xác vượt trội. Hãy thử sức với đề thi thử để giữ phong độ nhé!',
      tone: 'emerald',
    };
  }
  if (percent >= 70) {
    return {
      heading: 'Làm tốt lắm! Tiếp tục phát huy',
      subtitle: 'Bạn đã nắm chắc phần lớn trọng tâm. Xem lại vài câu chưa đúng để đạt điểm tối đa.',
      tone: 'indigo',
    };
  }
  if (percent >= 50) {
    return {
      heading: 'Khá ổn, nhưng vẫn cần củng cố thêm',
      subtitle: 'Hãy ôn lại các câu sai ngay bên dưới và đối chiếu căn cứ pháp lý để nhớ lâu hơn.',
      tone: 'amber',
    };
  }
  return {
    heading: 'Đừng nản! Mỗi lần sai là một lần nhớ lâu',
    subtitle: 'Các câu chưa đúng đã được lưu vào Sổ câu sai. Hãy luyện lại hoặc đọc thêm phần lý thuyết.',
    tone: 'rose',
  };
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  questions,
  shuffleOptions,
  mode = 'practice',
  title,
  onExit,
  onRetryWrong,
}) => {
  const { data, progress, recordQuestionAnswer, removeMistake, showToast } = useApp();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedDisplayIdx, setSelectedDisplayIdx] = useState<number | null>(null);
  const [records, setRecords] = useState<SessionAnswerRecord[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [removedMistakeIds, setRemovedMistakeIds] = useState<Record<string, boolean>>({});
  const topRef = useRef<HTMLDivElement>(null);

  // Build chapter lookup map
  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    for (const ch of data.chapters) {
      map.set(ch.id, ch);
    }
    return map;
  }, [data.chapters]);

  // Deterministically shuffle each question's options once per session
  const optionOrdersByQuestionId = useMemo(() => {
    const map = new Map<string, DisplayedOption[]>();
    for (const q of questions) {
      map.set(q.id, shuffleOptionOrder(q.options, shuffleOptions));
    }
    return map;
  }, [questions, shuffleOptions]);

  // Reset session state if the question set changes
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedDisplayIdx(null);
    setRecords([]);
    setIsFinished(false);
    setRemovedMistakeIds({});
  }, [questions, shuffleOptions]);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex] ?? null;
  const currentOptions: DisplayedOption[] = useMemo(() => {
    if (!currentQuestion) return [];
    return (
      optionOrdersByQuestionId.get(currentQuestion.id) ??
      shuffleOptionOrder(currentQuestion.options, false)
    );
  }, [currentQuestion, optionOrdersByQuestionId]);

  const isAnswered = selectedDisplayIdx !== null;
  const selectedOption =
    selectedDisplayIdx !== null ? currentOptions[selectedDisplayIdx] ?? null : null;
  const isCurrentCorrect =
    selectedOption !== null && currentQuestion !== null
      ? selectedOption.originalIndex === currentQuestion.correctIndex
      : false;

  const correctCount = useMemo(
    () => records.filter((r) => r.isCorrect).length,
    [records],
  );
  const wrongRecords = useMemo(
    () => records.filter((r) => !r.isCorrect),
    [records],
  );
  const wrongCount = wrongRecords.length;

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectOption = useCallback(
    (displayIdx: number) => {
      if (!currentQuestion || selectedDisplayIdx !== null || isFinished) return;
      const chosen = currentOptions[displayIdx];
      if (!chosen) return;

      const correct = chosen.originalIndex === currentQuestion.correctIndex;
      setSelectedDisplayIdx(displayIdx);
      setRecords((prev) => [
        ...prev,
        {
          question: currentQuestion,
          selectedOriginalIndex: chosen.originalIndex,
          isCorrect: correct,
        },
      ]);

      // Note: recordQuestionAnswer already awards XP (+10 / +2), updates streak, badges & mistakes
      recordQuestionAnswer(currentQuestion.id, currentQuestion.chapterId, correct);
    },
    [currentQuestion, currentOptions, selectedDisplayIdx, isFinished, recordQuestionAnswer],
  );

  const handleNext = useCallback(() => {
    if (!isAnswered) return;
    if (currentIndex + 1 >= totalQuestions) {
      setIsFinished(true);
      scrollToTop();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedDisplayIdx(null);
      scrollToTop();
    }
  }, [isAnswered, currentIndex, totalQuestions]);

  const handleRemoveCurrentMistake = () => {
    if (!currentQuestion) return;
    removeMistake(currentQuestion.id);
    setRemovedMistakeIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
    showToast({
      variant: 'success',
      title: 'Đã xóa khỏi Sổ câu sai',
      description: 'Bạn đã nắm vững câu hỏi này rồi!',
    });
  };

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter to advance
  useEffect(() => {
    if (isFinished || !currentQuestion) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const key = event.key.toLowerCase();

      if (!isAnswered) {
        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          '2': 1,
          b: 1,
          '3': 2,
          c: 2,
          '4': 3,
          d: 3,
        };
        if (key in keyMap) {
          event.preventDefault();
          handleSelectOption(keyMap[key]);
        }
      } else if (key === 'enter') {
        // Avoid double-triggering if a button currently has focus
        if (tag === 'BUTTON' || tag === 'A') {
          return;
        }
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFinished, currentQuestion, isAnswered, handleSelectOption, handleNext]);

  if (totalQuestions === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" />}
        title="Không có câu hỏi để luyện tập"
        description="Vui lòng chọn chương hoặc bộ lọc khác có chứa câu hỏi để bắt đầu."
        action={
          <Button variant="primary" size="md" onClick={onExit} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Quay lại
          </Button>
        }
      />
    );
  }

  // Summary screen
  if (isFinished) {
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const summary = getSummaryMessage(accuracy);
    const wrongQuestions = wrongRecords.map((r) => r.question);

    const toneClasses = {
      emerald:
        'border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/35 dark:text-emerald-300',
      indigo:
        'border-indigo-200/80 bg-indigo-50/70 text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/35 dark:text-indigo-300',
      amber:
        'border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-300',
      rose: 'border-rose-200/80 bg-rose-50/70 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-300',
    }[summary.tone];

    return (
      <div ref={topRef} className="mx-auto max-w-3xl space-y-5">
        <Card padding="lg" className="relative overflow-hidden text-center">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/15 to-violet-500/15 blur-2xl dark:from-indigo-500/20 dark:to-violet-500/20" />
          <div className="relative space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              {accuracy >= 70 ? (
                <Trophy className="h-7 w-7" />
              ) : (
                <Award className="h-7 w-7" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {title || (mode === 'mistakes' ? 'Kết quả ôn tập Sổ câu sai' : 'Kết quả phiên luyện tập')}
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {summary.heading}
              </h2>
              <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-300">
                {summary.subtitle}
              </p>
            </div>

            {/* Score metrics */}
            <div className="mx-auto grid max-w-md grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {accuracy}%
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Độ chính xác
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-900/70 dark:bg-emerald-950/40">
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {correctCount}
                </p>
                <p className="text-[11px] font-medium text-emerald-700/80 dark:text-emerald-300/80">
                  Câu đúng
                </p>
              </div>
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/70 dark:bg-rose-950/40">
                <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                  {wrongCount}
                </p>
                <p className="text-[11px] font-medium text-rose-700/80 dark:text-rose-300/80">
                  Câu sai
                </p>
              </div>
            </div>

            <div className="mx-auto max-w-md pt-1">
              <ProgressBar
                value={correctCount}
                max={totalQuestions}
                color={summary.tone}
                label={`Hoàn thành ${correctCount}/${totalQuestions} câu đúng`}
                showPercent
              />
            </div>

            <div className={`mx-auto max-w-md rounded-xl border px-3.5 py-2 text-xs font-medium ${toneClasses}`}>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Tổng XP nhận được trong phiên: +{correctCount * 10 + wrongCount * 2} XP
              </span>
            </div>

            {/* Summary action buttons */}
            <div className="flex flex-col justify-center gap-2.5 pt-2 sm:flex-row">
              {wrongQuestions.length > 0 && onRetryWrong && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onRetryWrong(wrongQuestions)}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Luyện lại các câu vừa sai ({wrongQuestions.length})
                </Button>
              )}
              <Button
                variant={wrongQuestions.length > 0 && onRetryWrong ? 'outline' : 'primary'}
                size="md"
                onClick={onExit}
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                {mode === 'mistakes' ? 'Quay lại sổ câu sai' : 'Chọn bài luyện mới'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Review wrong answers */}
        {wrongRecords.length > 0 && (
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 px-1 text-base font-bold text-slate-900 dark:text-slate-100">
              <XCircle className="h-5 w-5 text-rose-500" />
              Xem lại {wrongRecords.length} câu trả lời chưa chính xác
            </h3>

            <div className="space-y-3">
              {wrongRecords.map((record, idx) => {
                const ch = chapterMap.get(record.question.chapterId);
                return (
                  <Card key={`${record.question.id}-${idx}`} padding="md" className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="danger" size="sm">
                        Câu sai #{idx + 1}
                      </Badge>
                      {ch && (
                        <Badge
                          variant={CHAPTER_BADGE_VARIANT[ch.color] ?? 'primary'}
                          size="sm"
                        >
                          Ch.{ch.order}: {ch.shortTitle || ch.title}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                      {record.question.content}
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/70 dark:bg-rose-950/35">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                          Bạn đã chọn
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-rose-900 dark:text-rose-100">
                          {record.question.options[record.selectedOriginalIndex]}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-900/70 dark:bg-emerald-950/35">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                          Đáp án đúng
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-900 dark:text-emerald-100">
                          {record.question.options[record.question.correctIndex]}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                      <p className="font-bold text-slate-900 dark:text-slate-100">Giải thích:</p>
                      <p className="mt-0.5">{record.question.explanation}</p>
                      {record.question.legalBasis && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-300">
                          <Scale className="h-3 w-3 shrink-0" />
                          <span>{record.question.legalBasis}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active question view
  const chapter = chapterMap.get(currentQuestion.chapterId);
  const diffMeta = DIFFICULTY_META[currentQuestion.difficulty];
  const progressValue = currentIndex + (isAnswered ? 1 : 0);
  const isStillInMistakes = Boolean(progress.mistakes[currentQuestion.id]);
  const wasRemovedJustNow = Boolean(removedMistakeIds[currentQuestion.id]);

  return (
    <div ref={topRef} className="mx-auto max-w-3xl space-y-4">
      {/* Top progress header bar */}
      <Card padding="sm" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onExit}
              leftIcon={<ArrowLeft className="h-4 w-4 shrink-0" />}
              className="shrink-0"
            >
              Thoát
            </Button>
            {title && (
              <span className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                {title}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {correctCount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <XCircle className="h-3.5 w-3.5" />
              {wrongCount}
            </span>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Câu {currentIndex + 1} / {totalQuestions}
            </span>
          </div>
        </div>

        <ProgressBar
          value={progressValue}
          max={totalQuestions}
          color="indigo"
          size="sm"
        />
      </Card>

      {/* Question Card */}
      <Card padding="md" className="space-y-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {chapter && (
            <Badge variant={CHAPTER_BADGE_VARIANT[chapter.color] ?? 'primary'} size="md">
              Ch.{chapter.order}: {chapter.shortTitle || chapter.title}
            </Badge>
          )}
          <Badge variant={diffMeta.variant} size="md">
            {diffMeta.label}
          </Badge>
          {mode === 'mistakes' && (
            <Badge variant="violet" size="md">
              Ôn câu sai
            </Badge>
          )}
        </div>

        <h2 className="text-base font-bold leading-relaxed text-slate-900 dark:text-white sm:text-lg">
          {currentQuestion.content}
        </h2>

        {/* Options list */}
        <div className="space-y-2.5">
          {currentOptions.map((option, displayIdx) => {
            const label = OPTION_LABELS[displayIdx];
            const isSelected = selectedDisplayIdx === displayIdx;
            const isOptionCorrect = option.originalIndex === currentQuestion.correctIndex;

            let optionClass =
              'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/30';
            let labelBadgeClass =
              'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

            if (isAnswered) {
              if (isOptionCorrect) {
                optionClass =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/80 dark:bg-emerald-950/45 dark:text-emerald-100';
                labelBadgeClass = 'bg-emerald-500 text-white';
              } else if (isSelected && !isOptionCorrect) {
                optionClass =
                  'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500/80 dark:bg-rose-950/45 dark:text-rose-100';
                labelBadgeClass = 'bg-rose-500 text-white';
              } else {
                optionClass =
                  'border-slate-200/70 bg-slate-50/60 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500';
                labelBadgeClass =
                  'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500';
              }
            }

            return (
              <button
                key={`${currentQuestion.id}-opt-${option.originalIndex}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(displayIdx)}
                className={[
                  'flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all duration-150',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
                  isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]',
                  optionClass,
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-colors',
                    labelBadgeClass,
                  ].join(' ')}
                >
                  {label}
                </span>
                <span className="flex-1 pt-0.5 text-sm font-medium leading-relaxed sm:text-[15px]">
                  {option.text}
                </span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                )}
                {isAnswered && isSelected && !isOptionCorrect && (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Keyboard hint */}
        {!isAnswered && (
          <p className="hidden text-center text-[11px] text-slate-400 dark:text-slate-500 sm:block">
            Mẹo: Nhấn phím <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">1–4</kbd> hoặc{' '}
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">A–D</kbd> để chọn đáp án nhanh
          </p>
        )}

        {/* Instant feedback panel */}
        {isAnswered && (
          <div className="space-y-3 pt-1">
            <div
              className={[
                'rounded-xl border p-4',
                isCurrentCorrect
                  ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800/70 dark:bg-emerald-950/40'
                  : 'border-rose-200 bg-rose-50/80 dark:border-rose-800/70 dark:bg-rose-950/40',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {isCurrentCorrect ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                  <span
                    className={[
                      'text-sm font-extrabold',
                      isCurrentCorrect
                        ? 'text-emerald-800 dark:text-emerald-200'
                        : 'text-rose-800 dark:text-rose-200',
                    ].join(' ')}
                  >
                    {isCurrentCorrect
                      ? 'Chính xác! +10 XP'
                      : 'Chưa chính xác — đã lưu vào Sổ câu sai (+2 XP)'}
                  </span>
                </div>
              </div>

              {/* Mistakes mode mastered notice */}
              {mode === 'mistakes' && isCurrentCorrect && (
                <div className="mt-3 flex flex-col gap-2 rounded-lg border border-emerald-200/80 bg-white/80 p-3 dark:border-emerald-800/60 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {wasRemovedJustNow
                      ? 'Đã xóa câu hỏi này khỏi Sổ câu sai!'
                      : 'Đã khắc phục câu này! Bạn có thể xóa khỏi Sổ câu sai ngay.'}
                  </span>
                  {isStillInMistakes && !wasRemovedJustNow && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveCurrentMistake}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      className="shrink-0 border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                    >
                      Xóa khỏi sổ sai
                    </Button>
                  )}
                </div>
              )}

              <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <p>
                  <span className="font-bold text-slate-900 dark:text-white">Giải thích: </span>
                  {currentQuestion.explanation}
                </p>
                {currentQuestion.legalBasis && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/70 dark:bg-slate-900/80 dark:text-indigo-300">
                    <Scale className="h-3.5 w-3.5 shrink-0" />
                    <span>Căn cứ: {currentQuestion.legalBasis}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="hidden text-[11px] text-slate-400 dark:text-slate-500 sm:inline">
                Nhấn <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">Enter</kbd> để tiếp tục
              </span>
              <Button
                variant="primary"
                size="md"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-4 w-4 shrink-0" />}
                className="ml-auto w-full sm:w-auto"
              >
                {currentIndex + 1 >= totalQuestions ? 'Xem kết quả' : 'Câu tiếp theo'}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
