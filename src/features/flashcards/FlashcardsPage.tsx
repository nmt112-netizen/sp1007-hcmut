import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  PartyPopper,
  RotateCcw,
  Shuffle,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card, EmptyState, ProgressBar } from '@/components/ui';
import { FlashcardDeckCard } from './FlashcardDeckCard';

type StatusFilter = 'all' | 'unmastered' | 'mastered';

function fisherYatesShuffle(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const FlashcardsPage: React.FC = () => {
  const { data, progress, toggleFlashcardMastered, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const sortedChapters = useMemo(
    () => [...data.chapters].sort((a, b) => a.order - b.order),
    [data.chapters]
  );

  const chapterMap = useMemo(() => {
    const map = new Map<string, (typeof data.chapters)[number]>();
    for (const ch of data.chapters) {
      map.set(ch.id, ch);
    }
    return map;
  }, [data.chapters]);

  const masteredSet = useMemo(
    () => new Set(progress.masteredFlashcardIds),
    [progress.masteredFlashcardIds]
  );

  // Resolve initial URL params
  const chapterParam = searchParams.get('chapter');
  const cardParam = searchParams.get('card');
  const openParam = searchParams.get('open');

  const resolvedChapterId = useMemo(() => {
    if (cardParam) {
      const targetCard = data.flashcards.find((c) => c.id === cardParam);
      if (targetCard) return targetCard.chapterId;
    }
    if (chapterParam && chapterMap.has(chapterParam)) {
      return chapterParam;
    }
    return 'all';
  }, [cardParam, chapterParam, chapterMap, data.flashcards]);

  const [selectedChapterId, setSelectedChapterId] = useState<string>(resolvedChapterId);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [deckOrderIds, setDeckOrderIds] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [sessionMasteredIds, setSessionMasteredIds] = useState<string[]>([]);
  const [sessionReviewIds, setSessionReviewIds] = useState<string[]>([]);
  const handledCardParamRef = useRef<string | null>(null);

  // Keep selectedChapterId in sync when URL query param changes externally
  useEffect(() => {
    // Include the `open` nonce from global search so re-selecting the same card
    // while already on /flashcards still jumps back to that card.
    const handledKey = cardParam ? `${cardParam}:${openParam ?? ''}` : null;
    if (cardParam && handledKey && handledCardParamRef.current !== handledKey) {
      const targetCard = data.flashcards.find((c) => c.id === cardParam);
      if (targetCard) {
        handledCardParamRef.current = handledKey;
        setSelectedChapterId(targetCard.chapterId);
        setStatusFilter('all');
        setDeckOrderIds(null);
        setIsFlipped(false);
        setShowHint(false);
        setIsComplete(false);
        const chapterCards = data.flashcards.filter((c) => c.chapterId === targetCard.chapterId);
        const idx = chapterCards.findIndex((c) => c.id === targetCard.id);
        setCurrentIndex(idx >= 0 ? idx : 0);
        return;
      }
    }

    if (!cardParam) {
      handledCardParamRef.current = null;
      const nextChapter = chapterParam && chapterMap.has(chapterParam) ? chapterParam : 'all';
      if (nextChapter !== selectedChapterId) {
        setSelectedChapterId(nextChapter);
        setDeckOrderIds(null);
        setCurrentIndex(0);
        setIsFlipped(false);
        setShowHint(false);
        setIsComplete(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterParam, cardParam, openParam, chapterMap, data.flashcards]);

  // Cards within the selected chapter
  const chapterCards = useMemo(() => {
    if (selectedChapterId === 'all') return data.flashcards;
    return data.flashcards.filter((c) => c.chapterId === selectedChapterId);
  }, [data.flashcards, selectedChapterId]);

  const chapterMasteredCount = useMemo(
    () => chapterCards.filter((c) => masteredSet.has(c.id)).length,
    [chapterCards, masteredSet]
  );
  const chapterUnmasteredCount = chapterCards.length - chapterMasteredCount;

  // Snapshot card IDs used for the active study session so rating a card
  // does not unexpectedly shift array indices mid-session while filtering.
  const baseFilteredIds = useMemo(() => {
    return chapterCards
      .filter((c) => {
        if (statusFilter === 'mastered') return masteredSet.has(c.id);
        if (statusFilter === 'unmastered') return !masteredSet.has(c.id);
        return true;
      })
      .map((c) => c.id);
  }, [chapterCards, statusFilter, masteredSet]);

  const cardById = useMemo(() => {
    const map = new Map<string, (typeof data.flashcards)[number]>();
    for (const card of data.flashcards) {
      map.set(card.id, card);
    }
    return map;
  }, [data.flashcards]);

  // Active deck list
  const deckCards = useMemo(() => {
    const sourceIds = deckOrderIds ?? baseFilteredIds;
    return sourceIds
      .map((id) => cardById.get(id))
      .filter((c): c is (typeof data.flashcards)[number] => Boolean(c));
  }, [deckOrderIds, baseFilteredIds, cardById]);

  const safeIndex = deckCards.length > 0 ? Math.min(currentIndex, deckCards.length - 1) : 0;
  const currentCard = deckCards[safeIndex];

  const resetSessionState = useCallback((nextOrderIds: string[] | null) => {
    setDeckOrderIds(nextOrderIds);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setIsComplete(false);
    setSessionMasteredIds([]);
    setSessionReviewIds([]);
  }, []);

  const handleSelectChapter = (nextChapterId: string) => {
    setSelectedChapterId(nextChapterId);
    resetSessionState(null);
    if (nextChapterId === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ chapter: nextChapterId }, { replace: true });
    }
  };

  const handleSelectStatus = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    resetSessionState(null);
  };

  const handleShuffle = () => {
    const ids = deckCards.map((c) => c.id);
    if (ids.length <= 1) return;
    resetSessionState(fisherYatesShuffle(ids));
    showToast({
      title: 'Đã xáo trộn bộ thẻ',
      description: `${ids.length} thẻ đã được sắp xếp ngẫu nhiên.`,
      variant: 'info',
    });
  };

  const handleResetSession = () => {
    resetSessionState(null);
  };

  const handlePrev = useCallback(() => {
    if (deckCards.length === 0 || isComplete) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [deckCards.length, isComplete]);

  const handleNext = useCallback(() => {
    if (deckCards.length === 0 || isComplete) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => Math.min(deckCards.length - 1, prev + 1));
  }, [deckCards.length, isComplete]);

  const handleFlip = useCallback(() => {
    if (!currentCard || isComplete) return;
    setIsFlipped((prev) => !prev);
  }, [currentCard, isComplete]);

  const handleToggleHint = useCallback(() => {
    setShowHint((prev) => !prev);
  }, []);

  const advanceAfterRating = useCallback(() => {
    setIsFlipped(false);
    setShowHint(false);
    if (safeIndex + 1 >= deckCards.length) {
      setIsComplete(true);
    } else {
      setCurrentIndex(safeIndex + 1);
    }
  }, [safeIndex, deckCards.length]);

  const handleMarkNeedsReview = useCallback(() => {
    if (!currentCard || isComplete) return;
    // Freeze the current deck order before mutating mastered state
    if (!deckOrderIds) {
      setDeckOrderIds(deckCards.map((c) => c.id));
    }
    toggleFlashcardMastered(currentCard.id, false);
    setSessionReviewIds((prev) => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));
    setSessionMasteredIds((prev) => prev.filter((id) => id !== currentCard.id));
    advanceAfterRating();
  }, [currentCard, isComplete, deckOrderIds, deckCards, toggleFlashcardMastered, advanceAfterRating]);

  const handleMarkMastered = useCallback(() => {
    if (!currentCard || isComplete) return;
    const wasAlreadyMastered = masteredSet.has(currentCard.id);
    if (!deckOrderIds) {
      setDeckOrderIds(deckCards.map((c) => c.id));
    }
    toggleFlashcardMastered(currentCard.id, true);
    if (!wasAlreadyMastered) {
      showToast({
        title: 'Đã thuộc thẻ (+5 XP)',
        description: 'Tiến độ ghi nhớ đã được cập nhật.',
        variant: 'success',
      });
    }
    setSessionMasteredIds((prev) => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));
    setSessionReviewIds((prev) => prev.filter((id) => id !== currentCard.id));
    advanceAfterRating();
  }, [
    currentCard,
    isComplete,
    masteredSet,
    deckOrderIds,
    deckCards,
    toggleFlashcardMastered,
    showToast,
    advanceAfterRating,
  ]);

  const handleStudyUnmasteredOnly = () => {
    const remainingIds = chapterCards.filter((c) => !masteredSet.has(c.id)).map((c) => c.id);
    setStatusFilter('unmastered');
    resetSessionState(remainingIds.length > 0 ? remainingIds : null);
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
        // Avoid intercepting Enter/Space when a button or link is focused
        if ((event.key === ' ' || event.key === 'Enter') && (tag === 'BUTTON' || tag === 'A')) {
          return;
        }
      }

      if (isComplete || !currentCard) return;

      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        handleFlip();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === '1') {
        event.preventDefault();
        handleMarkNeedsReview();
      } else if (event.key === '2') {
        event.preventDefault();
        handleMarkMastered();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isComplete, currentCard, handleFlip, handlePrev, handleNext, handleMarkNeedsReview, handleMarkMastered]);

  const isCurrentCardMastered = currentCard ? masteredSet.has(currentCard.id) : false;

  const statusTabs: Array<{ key: StatusFilter; label: string; count: number }> = [
    { key: 'all', label: 'Tất cả', count: chapterCards.length },
    { key: 'unmastered', label: 'Chưa thuộc', count: chapterUnmasteredCount },
    { key: 'mastered', label: 'Đã thuộc', count: chapterMasteredCount },
  ];

  const remainingUnmasteredInChapter = chapterUnmasteredCount;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm sm:h-12 sm:w-12">
              <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Flashcard ghi nhớ nhanh
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Lật thẻ 2 mặt để ôn khái niệm, căn cứ pháp lý và mẹo nhớ theo từng chương.
              </p>
            </div>
          </div>

          {/* Progress Chip */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50 sm:min-w-[240px]">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Tiến độ bộ lọc hiện tại</span>
              <Badge
                variant={chapterMasteredCount === chapterCards.length && chapterCards.length > 0 ? 'success' : 'primary'}
                size="sm"
              >
                Đã thuộc {chapterMasteredCount}/{chapterCards.length} thẻ
              </Badge>
            </div>
            <ProgressBar
              value={chapterMasteredCount}
              max={chapterCards.length}
              size="sm"
              color={chapterMasteredCount === chapterCards.length && chapterCards.length > 0 ? 'emerald' : 'indigo'}
            />
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/70 pt-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {/* Chapter Selector */}
            <div className="w-full sm:w-auto">
              <label htmlFor="flashcard-chapter-select" className="sr-only">
                Chọn chương học
              </label>
              <select
                id="flashcard-chapter-select"
                value={selectedChapterId}
                onChange={(e) => handleSelectChapter(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:min-w-[220px]"
              >
                <option value="all">Tất cả chương ({data.flashcards.length} thẻ)</option>
                {sortedChapters.map((ch) => {
                  const count = data.flashcards.filter((c) => c.chapterId === ch.id).length;
                  return (
                    <option key={ch.id} value={ch.id}>
                      Chương {ch.order}: {ch.shortTitle} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Status Filter Pills */}
            <div
              role="group"
              aria-label="Lọc theo trạng thái thuộc"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
            >
              {statusTabs.map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleSelectStatus(tab.key)}
                    className={[
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                      active
                        ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                    ].join(' ')}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={[
                        'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                        active
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
                      ].join(' ')}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Shuffle className="h-3.5 w-3.5" />}
              onClick={handleShuffle}
              disabled={deckCards.length <= 1}
            >
              Xáo trộn thẻ
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleResetSession}
              disabled={deckCards.length === 0 && !isComplete}
            >
              Đặt lại phiên học
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {deckCards.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-7 w-7" />}
          title={
            statusFilter === 'unmastered'
              ? 'Bạn đã thuộc hết thẻ trong chương này!'
              : statusFilter === 'mastered'
                ? 'Chưa có thẻ nào được đánh dấu đã thuộc'
                : 'Không có thẻ flashcard nào'
          }
          description={
            statusFilter === 'unmastered'
              ? 'Tuyệt vời! Bạn có thể xem lại toàn bộ thẻ đã học hoặc chuyển sang chương khác.'
              : statusFilter === 'mastered'
                ? 'Hãy chọn "Tất cả" hoặc "Chưa thuộc" để bắt đầu ôn tập và đánh dấu thẻ đầu tiên.'
                : 'Hiện tại bộ lọc chưa có dữ liệu thẻ. Hãy thử chọn chương khác.'
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {statusFilter !== 'all' && (
                <Button variant="primary" size="md" onClick={() => handleSelectStatus('all')}>
                  Xem tất cả thẻ
                </Button>
              )}
              {selectedChapterId !== 'all' && (
                <Button variant="outline" size="md" onClick={() => handleSelectChapter('all')}>
                  Chuyển sang tất cả chương
                </Button>
              )}
            </div>
          }
        />
      ) : isComplete ? (
        <div className="mx-auto max-w-xl">
          <Card className="p-6 text-center sm:p-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-sm">
              <PartyPopper className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Hoàn thành phiên ôn tập!
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Bạn đã duyệt qua toàn bộ <span className="font-semibold text-slate-900 dark:text-white">{deckCards.length}</span> thẻ trong phiên này.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/40">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {sessionMasteredIds.length}
                </p>
                <p className="mt-0.5 text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80">
                  Đã thuộc phiên này
                </p>
              </div>
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 dark:border-amber-900/60 dark:bg-amber-950/40">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {sessionReviewIds.length}
                </p>
                <p className="mt-0.5 text-xs font-medium text-amber-700/80 dark:text-amber-300/80">
                  Cần ôn lại
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60 sm:col-span-1">
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  {remainingUnmasteredInChapter}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Chưa thuộc trong chương
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              {remainingUnmasteredInChapter > 0 && (
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={handleStudyUnmasteredOnly}
                >
                  Ôn riêng các thẻ chưa thuộc
                </Button>
              )}
              <Button
                variant="outline"
                size="lg"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleResetSession}
              >
                Học lại từ đầu
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Session Progress Indicator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Thẻ {safeIndex + 1} / {deckCards.length}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {deckOrderIds ? 'Đang dùng thứ tự tùy chỉnh' : 'Thứ tự mặc định'}
              </span>
            </div>
            <ProgressBar
              value={safeIndex + 1}
              max={deckCards.length}
              size="sm"
              color="indigo"
            />
          </div>

          {/* 3D Flip Card */}
          {currentCard && (
            <FlashcardDeckCard
              card={currentCard}
              chapter={chapterMap.get(currentCard.chapterId)}
              isMastered={isCurrentCardMastered}
              isFlipped={isFlipped}
              showHint={showHint}
              onFlip={handleFlip}
              onToggleHint={handleToggleHint}
              onSwipeLeft={handleNext}
              onSwipeRight={handlePrev}
            />
          )}

          {/* Prev / Rating / Next Controls */}
          <div className="flex flex-col gap-3">
            {/* Primary Rating Buttons */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleMarkNeedsReview}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-5 text-sm font-semibold text-amber-800 transition-all hover:bg-amber-100 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950/80"
              >
                <Undo2 className="h-4 w-4 shrink-0" />
                <span>Cần ôn lại</span>
              </button>

              <button
                type="button"
                onClick={handleMarkMastered}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-600"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Đã thuộc</span>
                {!isCurrentCardMastered && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold leading-none text-white">
                    +5 XP
                  </span>
                )}
              </button>
            </div>

            {/* Prev / Next Navigation Row */}
            <div className="flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="md"
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                onClick={handlePrev}
                disabled={safeIndex === 0}
              >
                Thẻ trước
              </Button>
              <Button
                variant="outline"
                size="md"
                rightIcon={<ChevronRight className="h-4 w-4" />}
                onClick={handleNext}
                disabled={safeIndex >= deckCards.length - 1}
              >
                Thẻ sau
              </Button>
            </div>
          </div>

          {/* Keyboard Shortcut Legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Space
              </kbd>
              /
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Enter
              </kbd>
              Lật thẻ
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                ←
              </kbd>
              /
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                →
              </kbd>
              Thẻ trước / Thẻ sau
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                1
              </kbd>
              Cần ôn lại
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                2
              </kbd>
              Đã thuộc
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
