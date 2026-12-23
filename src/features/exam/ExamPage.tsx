import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Flag,
  History,
  Play,
  ShieldAlert,
  Shuffle,
  Timer,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card } from '@/components/ui';
import type { ExamAnswer, ExamMode, ExamResult, Question } from '@/types';
import { ExamQuestionItem, ExamSession } from './ExamSession';
import { ExamReview } from './ExamReview';

type ExamView = 'lobby' | 'session' | 'review';

const STANDARD_QUESTION_COUNT = 40;
const STANDARD_DURATION_SECONDS = 45 * 60;
const QUICK_QUESTION_COUNT = 20;
const QUICK_DURATION_SECONDS = 20 * 60;

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBalancedExamItems(
  allQuestions: Question[],
  chapterIds: string[],
  targetCount: number
): ExamQuestionItem[] {
  const actualCount = Math.min(targetCount, allQuestions.length);
  if (actualCount <= 0) return [];

  // Group shuffled pools by chapter
  const pools = new Map<string, Question[]>();
  for (const chId of chapterIds) {
    pools.set(chId, []);
  }
  for (const q of allQuestions) {
    const pool = pools.get(q.chapterId);
    if (pool) {
      pool.push(q);
    } else {
      pools.set(q.chapterId, [q]);
    }
  }

  const orderedPoolKeys = fisherYatesShuffle(Array.from(pools.keys()));
  for (const key of orderedPoolKeys) {
    pools.set(key, fisherYatesShuffle(pools.get(key) ?? []));
  }

  // Round-robin pick so the exam spans all chapters evenly
  const selected: Question[] = [];
  let cursor = 0;
  while (selected.length < actualCount) {
    let pickedInRound = false;
    for (let i = 0; i < orderedPoolKeys.length && selected.length < actualCount; i += 1) {
      const pool = pools.get(orderedPoolKeys[i]);
      if (pool && cursor < pool.length) {
        selected.push(pool[cursor]);
        pickedInRound = true;
      }
    }
    if (!pickedInRound) break;
    cursor += 1;
  }

  // Shuffle final question order and each question's 4 options preserving originalIndex
  return fisherYatesShuffle(selected).map((question) => {
    const indexedOptions = question.options.map((text, originalIndex) => ({
      originalIndex,
      text,
    }));
    return {
      question,
      options: fisherYatesShuffle(indexedOptions),
    };
  });
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}p ${String(secs).padStart(2, '0')}s`;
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

function getGradeMeta(score: number): {
  label: string;
  variant: 'success' | 'primary' | 'warning' | 'danger';
} {
  if (score >= 8.5) return { label: 'Xuất sắc', variant: 'success' };
  if (score >= 7.0) return { label: 'Khá', variant: 'primary' };
  if (score >= 5.0) return { label: 'Đạt', variant: 'warning' };
  return { label: 'Cần ôn thêm', variant: 'danger' };
}

export const ExamPage: React.FC = () => {
  const { data, progress, saveExamResult, recordQuestionAnswer, showToast } = useApp();

  const [view, setView] = useState<ExamView>('lobby');
  const [activeMode, setActiveMode] = useState<ExamMode>('standard');
  const [activeItems, setActiveItems] = useState<ExamQuestionItem[]>([]);
  const [activeDurationSeconds, setActiveDurationSeconds] = useState<number>(
    STANDARD_DURATION_SECONDS
  );
  const [reviewResult, setReviewResult] = useState<ExamResult | null>(null);
  const [isHistoryReview, setIsHistoryReview] = useState<boolean>(false);

  const questionsById = useMemo(() => {
    const map: Record<string, Question> = {};
    for (const q of data.questions) {
      map[q.id] = q;
    }
    return map;
  }, [data.questions]);

  const sortedChapterIds = useMemo(
    () => [...data.chapters].sort((a, b) => a.order - b.order).map((c) => c.id),
    [data.chapters]
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (mode: ExamMode) => {
    if (data.questions.length === 0) {
      showToast({
        title: 'Ngân hàng câu hỏi trống',
        description: 'Vui lòng bổ sung câu hỏi trước khi bắt đầu thi thử.',
        variant: 'info',
      });
      return;
    }

    const targetCount = mode === 'standard' ? STANDARD_QUESTION_COUNT : QUICK_QUESTION_COUNT;
    const duration = mode === 'standard' ? STANDARD_DURATION_SECONDS : QUICK_DURATION_SECONDS;
    const items = buildBalancedExamItems(data.questions, sortedChapterIds, targetCount);

    setActiveMode(mode);
    setActiveItems(items);
    setActiveDurationSeconds(duration);
    setReviewResult(null);
    setIsHistoryReview(false);
    setView('session');
    scrollToTop();
  };

  const handleSubmitExam = (payload: {
    selectedByQuestionId: Record<string, number | null>;
    flaggedByQuestionId: Record<string, boolean>;
    elapsedSeconds: number;
  }) => {
    const totalQuestions = activeItems.length;
    if (totalQuestions === 0) {
      setView('lobby');
      return;
    }

    let correctCount = 0;
    const chapterBreakdown: Record<string, { correct: number; total: number }> = {};
    const answers: ExamAnswer[] = [];

    for (const item of activeItems) {
      const q = item.question;
      const selectedIndex =
        payload.selectedByQuestionId[q.id] !== undefined
          ? payload.selectedByQuestionId[q.id]
          : null;
      const isCorrect = selectedIndex !== null && selectedIndex === q.correctIndex;
      const flagged = Boolean(payload.flaggedByQuestionId[q.id]);

      if (isCorrect) {
        correctCount += 1;
      }

      const prevChapter = chapterBreakdown[q.chapterId] ?? { correct: 0, total: 0 };
      chapterBreakdown[q.chapterId] = {
        correct: prevChapter.correct + (isCorrect ? 1 : 0),
        total: prevChapter.total + 1,
      };

      answers.push({
        questionId: q.id,
        selectedIndex,
        isCorrect,
        flagged,
      });

      // Updates questionStats, chapterStats, and logs wrong/blank answers into mistakes
      recordQuestionAnswer(q.id, q.chapterId, isCorrect);
    }

    const score = Math.round((correctCount / totalQuestions) * 1000) / 100;
    const clampedDuration = Math.min(
      activeDurationSeconds,
      Math.max(0, Math.round(payload.elapsedSeconds))
    );

    const result: ExamResult = {
      id: `exam-${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode: activeMode,
      totalQuestions,
      correctCount,
      score,
      durationSeconds: clampedDuration,
      chapterBreakdown,
      answers,
    };

    saveExamResult(result);

    const grade = getGradeMeta(score);
    showToast({
      title: `Đã nộp bài: ${score.toFixed(2)} / 10 (${grade.label})`,
      description: `Bạn trả lời đúng ${correctCount}/${totalQuestions} câu.`,
      variant: score >= 7 ? 'success' : 'info',
    });

    setReviewResult(result);
    setIsHistoryReview(false);
    setView('review');
    scrollToTop();
  };

  const handleExitSession = () => {
    setView('lobby');
    scrollToTop();
  };

  const handleOpenHistory = (result: ExamResult) => {
    setReviewResult(result);
    setIsHistoryReview(true);
    setView('review');
    scrollToTop();
  };

  const handleBackToLobby = () => {
    setView('lobby');
    setReviewResult(null);
    setIsHistoryReview(false);
    scrollToTop();
  };

  const handleNewExamFromReview = () => {
    handleStartExam(reviewResult?.mode ?? activeMode);
  };

  if (view === 'session') {
    return (
      <ExamSession
        mode={activeMode}
        items={activeItems}
        durationSeconds={activeDurationSeconds}
        onSubmit={handleSubmitExam}
        onExit={handleExitSession}
      />
    );
  }

  if (view === 'review' && reviewResult) {
    return (
      <ExamReview
        result={reviewResult}
        chapters={data.chapters}
        questionsById={questionsById}
        isHistoryView={isHistoryReview}
        onNewExam={handleNewExamFromReview}
        onBackToLobby={handleBackToLobby}
      />
    );
  }

  const standardCount = Math.min(STANDARD_QUESTION_COUNT, data.questions.length);
  const quickCount = Math.min(QUICK_QUESTION_COUNT, data.questions.length);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm sm:h-12 sm:w-12">
              <Timer className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Phòng Thi thử mô phỏng
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Làm quen áp lực thời gian thực, chấm điểm thang 10 và phân tích chi tiết theo từng chương.
              </p>
            </div>
          </div>

          <Badge variant="primary" size="md" className="self-start sm:self-center">
            <FileCheck2 className="h-3.5 w-3.5" />
            Ngân hàng {data.questions.length} câu
          </Badge>
        </div>
      </header>

      {/* Mode Selection Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Standard Mode */}
        <Card className="flex flex-col justify-between gap-5 border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/40 p-5 dark:border-indigo-900/60 dark:from-slate-900 dark:to-indigo-950/25 sm:p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="primary" size="md">
                <Award className="h-3.5 w-3.5" />
                Khuyên dùng
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Clock className="h-3.5 w-3.5" />
                45 phút
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                Đề thi chuẩn
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {standardCount} câu hỏi ngẫu nhiên trải đều {data.chapters.length} chương, mô phỏng sát cấu trúc đề thi kết thúc học phần.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                {standardCount} câu trắc nghiệm
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                45 phút đếm ngược
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                Thang điểm 10
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            leftIcon={<Play className="h-4 w-4" />}
            onClick={() => handleStartExam('standard')}
            disabled={data.questions.length === 0}
            className="w-full"
          >
            Bắt đầu thi chuẩn
          </Button>
        </Card>

        {/* Quick Mode */}
        <Card className="flex flex-col justify-between gap-5 border-violet-200/80 bg-gradient-to-br from-white to-violet-50/40 p-5 dark:border-violet-900/60 dark:from-slate-900 dark:to-violet-950/25 sm:p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="violet" size="md">
                <Zap className="h-3.5 w-3.5" />
                Tốc độ cao
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
                <Clock className="h-3.5 w-3.5" />
                20 phút
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                Đề thi nhanh
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {quickCount} câu hỏi ngẫu nhiên giúp bạn khởi động nhanh, kiểm tra độ chắc kiến thức trong giờ nghỉ ngắn.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                {quickCount} câu trắc nghiệm
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                20 phút đếm ngược
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-medium shadow-sm dark:bg-slate-800/80">
                Thang điểm 10
              </span>
            </div>
          </div>

          <Button
            variant="secondary"
            size="lg"
            leftIcon={<Zap className="h-4 w-4" />}
            onClick={() => handleStartExam('quick')}
            disabled={data.questions.length === 0}
            className="w-full"
          >
            Bắt đầu thi nhanh
          </Button>
        </Card>
      </section>

      {/* Rules Card */}
      <Card className="p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          <ShieldAlert className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Quy chế phòng thi
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <span>Tự động xáo trộn thứ tự câu hỏi và cả 4 phương án A, B, C, D.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <span>Tính điểm thang 10 (làm tròn 2 chữ số thập phân) ngay khi nộp bài.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Timer className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>Đồng hồ đếm ngược liên tục và tự động nộp bài khi hết giờ.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>Các câu sai hoặc bỏ trống sẽ tự động lưu vào Sổ tay câu sai để ôn lại.</span>
          </div>
        </div>
      </Card>

      {/* Recent Exam History */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            <History className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Lịch sử thi thử gần đây
          </h2>
          {progress.examHistory.length > 0 && (
            <Badge variant="default" size="sm">
              {progress.examHistory.length} lượt thi
            </Badge>
          )}
        </div>

        {progress.examHistory.length === 0 ? (
          <Card className="p-5 text-center sm:p-6">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Bạn chưa hoàn thành lượt thi thử nào. Hãy chọn <strong>Đề thi chuẩn</strong> hoặc <strong>Đề thi nhanh</strong> để bắt đầu!
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {progress.examHistory.map((item) => {
              const grade = getGradeMeta(item.score);
              return (
                <Card
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-12 min-w-[68px] flex-col items-center justify-center rounded-xl bg-slate-100 px-2 dark:bg-slate-800">
                      <span className="text-base font-bold leading-tight text-slate-900 dark:text-white">
                        {item.score.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        / 10 điểm
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={grade.variant} size="sm">
                          {grade.label}
                        </Badge>
                        <Badge variant={item.mode === 'standard' ? 'primary' : 'violet'} size="sm">
                          {item.mode === 'standard' ? 'Đề chuẩn' : 'Đề nhanh'}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span>
                          Đúng <strong>{item.correctCount}/{item.totalQuestions}</strong> câu
                        </span>
                        <span>• {formatDuration(item.durationSeconds)}</span>
                        <span>• {formatDateTime(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => handleOpenHistory(item)}
                    className="self-start sm:self-center"
                  >
                    Xem chi tiết
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
