import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  History,
  MinusCircle,
  RotateCcw,
  Scale,
  XCircle,
} from 'lucide-react';
import { Badge, BadgeVariant, Button, Card, EmptyState, ProgressBar } from '@/components/ui';
import { Chapter, ExamResult, Question } from '@/types';

export interface ExamReviewProps {
  result: ExamResult;
  chapters: Chapter[];
  questionsById: Record<string, Question>;
  isHistoryView?: boolean;
  onNewExam: () => void;
  onBackToLobby: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'flagged';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

const CHAPTER_BADGE_MAP: Record<string, string> = {
  indigo:
    'border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/70 dark:text-indigo-300',
  violet:
    'border-violet-200/80 bg-violet-50 text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/70 dark:text-violet-300',
  sky: 'border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/70 dark:text-sky-300',
  amber:
    'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/70 dark:text-amber-300',
  emerald:
    'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/70 dark:text-emerald-300',
  rose: 'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/70 dark:text-rose-300',
};

function getClassification(score: number): {
  label: string;
  variant: BadgeVariant;
  scoreClass: string;
  message: string;
} {
  if (score >= 8.5) {
    return {
      label: 'Xuất sắc',
      variant: 'success',
      scoreClass: 'text-emerald-600 dark:text-emerald-400',
      message: 'Phong độ rất ấn tượng! Bạn đã nắm chắc hầu hết kiến thức trọng tâm.',
    };
  }
  if (score >= 7.0) {
    return {
      label: 'Khá',
      variant: 'primary',
      scoreClass: 'text-indigo-600 dark:text-indigo-400',
      message: 'Kết quả tốt! Chỉ cần rà lại một vài câu sai để đạt điểm tối đa.',
    };
  }
  if (score >= 5.0) {
    return {
      label: 'Đạt',
      variant: 'warning',
      scoreClass: 'text-amber-600 dark:text-amber-400',
      message: 'Bạn đã vượt qua mức đạt. Hãy ưu tiên ôn các chương còn dưới 50% nhé.',
    };
  }
  return {
    label: 'Cần ôn thêm',
    variant: 'danger',
    scoreClass: 'text-rose-600 dark:text-rose-400',
    message: 'Đừng nản lòng! Xem kỹ giải thích và luyện lại trong Sổ câu sai để tiến bộ nhanh.',
  };
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return `${secs} giây`;
  }
  if (secs === 0) {
    return `${mins} phút`;
  }
  return `${mins} phút ${String(secs).padStart(2, '0')} giây`;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ExamReview: React.FC<ExamReviewProps> = ({
  result,
  chapters,
  questionsById,
  isHistoryView = false,
  onNewExam,
  onBackToLobby,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const classification = getClassification(result.score);

  const chapterMap = useMemo(() => {
    const map: Record<string, Chapter> = {};
    for (const ch of chapters) {
      map[ch.id] = ch;
    }
    return map;
  }, [chapters]);

  const counts = useMemo(() => {
    let wrong = 0;
    let blank = 0;
    let flagged = 0;
    for (const ans of result.answers) {
      if (ans.selectedIndex === null) {
        blank += 1;
      } else if (!ans.isCorrect) {
        wrong += 1;
      }
      if (ans.flagged) {
        flagged += 1;
      }
    }
    return {
      all: result.answers.length,
      wrongOnly: wrong,
      blank,
      incorrectOrBlank: wrong + blank,
      flagged,
    };
  }, [result.answers]);

  const breakdownRows = useMemo(() => {
    return Object.entries(result.chapterBreakdown)
      .filter(([, stat]) => stat.total > 0)
      .map(([chapterId, stat]) => {
        const chapter = chapterMap[chapterId];
        const percent = Math.round((stat.correct / stat.total) * 100);
        return {
          chapterId,
          chapter,
          order: chapter?.order ?? 999,
          title: chapter ? `Chương ${chapter.order}: ${chapter.shortTitle}` : chapterId,
          correct: stat.correct,
          total: stat.total,
          percent,
        };
      })
      .sort((a, b) => a.order - b.order);
  }, [result.chapterBreakdown, chapterMap]);

  const filteredAnswers = useMemo(() => {
    return result.answers
      .map((answer, index) => ({ answer, orderNumber: index + 1 }))
      .filter(({ answer }) => {
        if (filter === 'wrong') return !answer.isCorrect;
        if (filter === 'flagged') return answer.flagged;
        return true;
      });
  }, [result.answers, filter]);

  return (
    <div className="space-y-6">
      {/* Header Result Card */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={result.mode === 'standard' ? 'primary' : 'violet'} size="md">
                {result.mode === 'standard' ? 'Đề chuẩn' : 'Đề nhanh'}
              </Badge>
              <Badge variant={classification.variant} size="md">
                <Award className="h-3.5 w-3.5" />
                <span>{classification.label}</span>
              </Badge>
              {isHistoryView && (
                <Badge variant="default" size="md">
                  <History className="h-3.5 w-3.5" />
                  <span>Lịch sử bài thi</span>
                </Badge>
              )}
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              Kết quả bài thi thử
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{classification.message}</p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>Thời gian làm bài: {formatDuration(result.durationSeconds)}</span>
              </span>
              <span>Hoàn thành: {formatDateTime(result.createdAt)}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50 px-7 py-5 text-center sm:min-w-[160px] dark:border-slate-800 dark:bg-slate-800/60">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Điểm số
            </span>
            <div className={`mt-1 text-4xl font-extrabold tracking-tight ${classification.scoreClass}`}>
              {result.score.toFixed(2)}
              <span className="text-lg font-bold text-slate-400 dark:text-slate-500"> / 10</span>
            </div>
            <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {result.correctCount}/{result.totalQuestions} câu đúng
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            variant="primary"
            onClick={onNewExam}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            Thi đề mới
          </Button>
          <Link
            to="/mistakes"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-200/90 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <AlertCircle className="h-4 w-4" />
            <span>Vào Sổ câu sai ôn ngay</span>
          </Link>
          <Button
            variant="outline"
            onClick={onBackToLobby}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Về sảnh thi thử
          </Button>
        </div>
      </Card>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card padding="sm" className="space-y-1">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Điểm số</div>
          <div className={`text-2xl font-extrabold ${classification.scoreClass}`}>
            {result.score.toFixed(2)}
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">/10</span>
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            Xếp loại: {classification.label}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Số câu đúng</span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {result.correctCount}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {result.totalQuestions > 0
              ? `${Math.round((result.correctCount / result.totalQuestions) * 100)}% tổng số câu`
              : '0%'}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
            <XCircle className="h-3.5 w-3.5" />
            <span>Số câu sai</span>
          </div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {counts.wrongOnly}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            Đã lưu vào Sổ câu sai
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            <MinusCircle className="h-3.5 w-3.5" />
            <span>Số câu bỏ trống</span>
          </div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {counts.blank}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            Thời gian: {formatDuration(result.durationSeconds)}
          </div>
        </Card>
      </div>

      {/* Chapter Breakdown */}
      {breakdownRows.length > 0 && (
        <Card padding="md" className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Phân tích kết quả theo chương
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Các chương dưới 50% nên được ưu tiên ôn tập lại ngay.
            </p>
          </div>

          <div className="space-y-3.5">
            {breakdownRows.map((row) => {
              const barColor: 'emerald' | 'amber' | 'rose' =
                row.percent >= 80 ? 'emerald' : row.percent >= 50 ? 'amber' : 'rose';
              const statusBadge =
                row.percent >= 80 ? (
                  <Badge variant="success" size="sm">
                    Làm tốt
                  </Badge>
                ) : row.percent >= 50 ? (
                  <Badge variant="warning" size="sm">
                    Khá ổn
                  </Badge>
                ) : (
                  <Badge variant="danger" size="sm">
                    Cần ôn lại
                  </Badge>
                );

              return (
                <div
                  key={row.chapterId}
                  className={[
                    'rounded-xl border p-3.5 transition-colors',
                    row.percent < 50
                      ? 'border-rose-200/80 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                      : 'border-slate-200/70 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30',
                  ].join(' ')}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {row.title}
                      </span>
                      {statusBadge}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {row.correct}/{row.total} câu ({row.percent}%)
                      </span>
                      {row.percent < 50 && (
                        <Link
                          to={`/practice?chapter=${encodeURIComponent(row.chapterId)}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 transition-colors hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                        >
                          <span>Ôn chương này</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                  <ProgressBar value={row.percent} color={barColor} size="sm" />
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Detailed Question Review */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Xem lại chi tiết từng câu hỏi
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Tất cả', count: counts.all },
                { id: 'wrong', label: 'Chỉ xem câu sai', count: counts.incorrectOrBlank },
                { id: 'flagged', label: 'Câu đã gắn cờ', count: counts.flagged },
              ] as const
            ).map((pill) => {
              const isActive = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  aria-pressed={isActive}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-950',
                    isActive
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800',
                  ].join(' ')}
                >
                  <span>{pill.label}</span>
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                      isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300',
                    ].join(' ')}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredAnswers.length === 0 ? (
          <EmptyState
            icon={
              filter === 'wrong' ? (
                <CheckCircle2 className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Flag className="h-7 w-7" />
              )
            }
            title={
              filter === 'wrong'
                ? 'Tuyệt vời! Bạn không làm sai câu nào'
                : 'Không có câu hỏi nào được gắn cờ'
            }
            description={
              filter === 'wrong'
                ? 'Tất cả câu trả lời trong bài thi này đều chính xác.'
                : 'Bạn không đánh dấu câu hỏi nào trong quá trình làm bài.'
            }
            action={
              <Button variant="outline" onClick={() => setFilter('all')}>
                Xem tất cả câu hỏi
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredAnswers.map(({ answer, orderNumber }) => {
              const question = questionsById[answer.questionId];
              const isBlank = answer.selectedIndex === null;
              const statusBadge = answer.isCorrect ? (
                <Badge variant="success" size="sm">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Đúng</span>
                </Badge>
              ) : isBlank ? (
                <Badge variant="warning" size="sm">
                  <MinusCircle className="h-3 w-3" />
                  <span>Bỏ trống</span>
                </Badge>
              ) : (
                <Badge variant="danger" size="sm">
                  <XCircle className="h-3 w-3" />
                  <span>Sai</span>
                </Badge>
              );

              if (!question) {
                return (
                  <Card key={`${answer.questionId}-${orderNumber}`} padding="md" className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        Câu {orderNumber}
                      </span>
                      {statusBadge}
                      {answer.flagged && (
                        <Badge variant="warning" size="sm">
                          <Flag className="h-3 w-3" />
                          <span>Đã gắn cờ</span>
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm italic text-slate-500 dark:text-slate-400">
                      Câu hỏi này không còn tồn tại trong ngân hàng câu hỏi hiện tại (ID:{' '}
                      {answer.questionId}).
                    </p>
                  </Card>
                );
              }

              const chapter = chapterMap[question.chapterId];
              const chapterBadgeClass =
                (chapter?.color && CHAPTER_BADGE_MAP[chapter.color]) || CHAPTER_BADGE_MAP.indigo;

              return (
                <Card
                  key={`${answer.questionId}-${orderNumber}`}
                  padding="md"
                  className="space-y-4"
                >
                  {/* Top metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        Câu {orderNumber}
                      </span>
                      {chapter && (
                        <span
                          className={[
                            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-none',
                            chapterBadgeClass,
                          ].join(' ')}
                        >
                          {chapter.shortTitle}
                        </span>
                      )}
                      {statusBadge}
                      {answer.flagged && (
                        <Badge variant="warning" size="sm">
                          <Flag className="h-3 w-3" />
                          <span>Đã gắn cờ</span>
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Question content */}
                  <p className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base dark:text-slate-100">
                    {question.content}
                  </p>

                  {/* 4 Options A-D */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((optText, idx) => {
                      const isCorrectOpt = idx === question.correctIndex;
                      const isUserSelected = idx === answer.selectedIndex;
                      const isWrongSelection = isUserSelected && !isCorrectOpt;

                      let optClass =
                        'border-slate-200/80 bg-slate-50/50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300';
                      let labelClass =
                        'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200';

                      if (isCorrectOpt) {
                        optClass =
                          'border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-700/80 dark:bg-emerald-950/45 dark:text-emerald-100';
                        labelClass = 'bg-emerald-600 text-white dark:bg-emerald-500';
                      } else if (isWrongSelection) {
                        optClass =
                          'border-rose-300 bg-rose-50/90 text-rose-950 dark:border-rose-700/80 dark:bg-rose-950/45 dark:text-rose-100';
                        labelClass = 'bg-rose-600 text-white dark:bg-rose-500';
                      }

                      return (
                        <div
                          key={idx}
                          className={[
                            'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm',
                            optClass,
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                              labelClass,
                            ].join(' ')}
                          >
                            {OPTION_LABELS[idx]}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="leading-snug">{optText}</span>
                            {isCorrectOpt && (
                              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{isUserSelected ? 'Đáp án đúng (bạn chọn)' : 'Đáp án đúng'}</span>
                              </div>
                            )}
                            {isWrongSelection && (
                              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Lựa chọn của bạn</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation & Legal Basis */}
                  <div className="space-y-2 rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                    <p className="text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
                      <span className="font-bold text-indigo-700 dark:text-indigo-300">
                        Giải thích:{' '}
                      </span>
                      {question.explanation}
                    </p>
                    {question.legalBasis && (
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:border-indigo-800/60 dark:bg-slate-900/80 dark:text-indigo-300">
                        <Scale className="h-3 w-3 shrink-0" />
                        <span>{question.legalBasis}</span>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Actions */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={onBackToLobby}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Về sảnh thi thử
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/mistakes"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-200/90 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <AlertCircle className="h-4 w-4" />
            <span>Vào Sổ câu sai ôn ngay</span>
          </Link>
          <Button
            variant="primary"
            onClick={onNewExam}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            Thi đề mới
          </Button>
        </div>
      </Card>
    </div>
  );
};
