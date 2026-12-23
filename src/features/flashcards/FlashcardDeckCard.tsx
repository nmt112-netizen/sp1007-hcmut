import React, { useRef } from 'react';
import { CheckCircle2, Circle, Lightbulb, RotateCw, Scale } from 'lucide-react';
import { Badge } from '@/components/ui';
import { Chapter, Flashcard } from '@/types';

export interface FlashcardDeckCardProps {
  card: Flashcard;
  chapter?: Chapter;
  isMastered: boolean;
  isFlipped: boolean;
  showHint: boolean;
  onFlip: () => void;
  onToggleHint: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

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

const SWIPE_THRESHOLD = 60;

export const FlashcardDeckCard: React.FC<FlashcardDeckCardProps> = ({
  card,
  chapter,
  isMastered,
  isFlipped,
  showHint,
  onFlip,
  onToggleHint,
  onSwipeLeft,
  onSwipeRight,
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const chapterBadgeClass =
    (chapter?.color && CHAPTER_BADGE_MAP[chapter.color]) || CHAPTER_BADGE_MAP.indigo;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;

    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY)) {
      didSwipeRef.current = true;
      if (deltaX < 0) {
        onSwipeLeft?.();
      } else {
        onSwipeRight?.();
      }
    }
  };

  const handleClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    onFlip();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onFlip();
    }
  };

  const faceBaseClass =
    'flex h-full min-h-[300px] sm:min-h-[340px] w-full flex-col justify-between rounded-3xl border p-5 sm:p-7 shadow-soft transition-colors';

  const statusBadge = isMastered ? (
    <Badge variant="success" size="md" className="shrink-0">
      <CheckCircle2 className="h-3.5 w-3.5" />
      <span>Đã thuộc</span>
    </Badge>
  ) : (
    <Badge variant="default" size="md" className="shrink-0">
      <Circle className="h-3.5 w-3.5" />
      <span>Chưa thuộc</span>
    </Badge>
  );

  return (
    <div
      style={{ perspective: '1200px' }}
      className="w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={isFlipped ? 'Mặt sau thẻ ghi nhớ. Bấm để quay lại câu hỏi.' : 'Mặt trước thẻ ghi nhớ. Bấm để xem đáp án.'}
        aria-pressed={isFlipped}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
        className="relative grid w-full cursor-pointer select-none rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
      >
        {/* Front Face */}
        <div
          style={{
            gridArea: '1 / 1',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          aria-hidden={isFlipped}
          className={[
            faceBaseClass,
            'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900',
          ].join(' ')}
        >
          {/* Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={[
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none',
                chapterBadgeClass,
              ].join(' ')}
            >
              {chapter ? chapter.shortTitle : 'Câu hỏi'}
            </span>
            {statusBadge}
          </div>

          {/* Center Question */}
          <div className="my-6 flex flex-1 flex-col items-center justify-center px-1 text-center sm:px-4">
            <p className="text-lg font-bold leading-relaxed text-slate-900 sm:text-2xl dark:text-slate-100">
              {card.front}
            </p>
          </div>

          {/* Bottom Hint & Caption */}
          <div className="space-y-3">
            {card.hint && (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleHint();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
                </button>

                {showHint && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-lg rounded-2xl border border-amber-200/80 bg-amber-50/90 px-3.5 py-2.5 text-center text-xs leading-relaxed text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-200"
                  >
                    <span className="font-semibold">Gợi ý: </span>
                    {card.hint}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Bấm vào thẻ để xem đáp án</span>
            </div>
          </div>
        </div>

        {/* Back Face */}
        <div
          style={{
            gridArea: '1 / 1',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          aria-hidden={!isFlipped}
          className={[
            faceBaseClass,
            'border-indigo-200/90 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70 dark:border-indigo-800/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50',
          ].join(' ')}
        >
          {/* Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="md">
                Đáp án
              </Badge>
              {chapter && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {chapter.shortTitle}
                </span>
              )}
            </div>
            {statusBadge}
          </div>

          {/* Center Answer */}
          <div className="my-6 flex flex-1 flex-col items-center justify-center px-1 text-center sm:px-4">
            <p className="text-base font-medium leading-relaxed text-slate-800 sm:text-lg dark:text-slate-100">
              {card.back}
            </p>
          </div>

          {/* Bottom Legal Basis & Caption */}
          <div className="space-y-3">
            {card.legalBasis && (
              <div className="flex justify-center">
                <div className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-indigo-200/80 bg-white/90 px-3.5 py-2 text-xs font-medium text-indigo-800 shadow-sm dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200">
                  <Scale className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span className="break-words">{card.legalBasis}</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 border-t border-indigo-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Bấm vào thẻ để quay lại câu hỏi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
