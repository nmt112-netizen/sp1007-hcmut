import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CornerDownLeft,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Chapter } from '@/types';

export interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchResultGroupKey = 'lessons' | 'cheatsheets' | 'flashcards' | 'questions';

interface SearchResultItem {
  id: string;
  group: SearchResultGroupKey;
  title: string;
  snippet: string;
  chapterLabel?: string;
  chapterColor?: string;
  to: string;
}

const MAX_RESULTS_PER_GROUP = 5;

const GROUP_META: Record<
  SearchResultGroupKey,
  { label: string; icon: React.FC<{ className?: string }>; badgeClass: string }
> = {
  lessons: {
    label: 'Bài lý thuyết',
    icon: BookOpen,
    badgeClass:
      'bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60',
  },
  cheatsheets: {
    label: 'Mốc số & công thức cấp tốc',
    icon: Zap,
    badgeClass:
      'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  },
  flashcards: {
    label: 'Flashcard',
    icon: Layers,
    badgeClass:
      'bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60',
  },
  questions: {
    label: 'Câu hỏi trắc nghiệm',
    icon: HelpCircle,
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  },
};

const QUICK_SUGGESTIONS: Array<{ label: string; query: string; to?: string }> = [
  { label: 'Thừa kế', query: 'thua ke' },
  { label: 'Độ tuổi', query: 'tuoi' },
  { label: 'Thời hiệu', query: 'thoi hieu' },
  { label: 'Hiến pháp', query: 'hien phap' },
  { label: 'Vi phạm pháp luật', query: 'vi pham' },
];

const QUICK_LINKS: Array<{ label: string; description: string; to: string; group: SearchResultGroupKey }> = [
  {
    label: 'Lý thuyết 6 chương',
    description: 'Đọc tóm tắt trọng tâm và lưu ý bẫy đề',
    to: '/theory',
    group: 'lessons',
  },
  {
    label: 'Mốc số cấp tốc',
    description: 'Tra cứu nhanh độ tuổi, thời hiệu, công thức',
    to: '/theory?tab=cheatsheet',
    group: 'cheatsheets',
  },
  {
    label: 'Ôn Flashcard',
    description: 'Lật thẻ ghi nhớ khái niệm & căn cứ pháp lý',
    to: '/flashcards',
    group: 'flashcards',
  },
  {
    label: 'Luyện trắc nghiệm',
    description: 'Thực hành câu hỏi theo chương & độ khó',
    to: '/practice',
    group: 'questions',
  },
];

function normalizeVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesNormalizedQuery(haystack: string, normalizedQuery: string): boolean {
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  return tokens.length > 0 && tokens.every((token) => haystack.includes(token));
}

function truncate(text: string, max = 110): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const { data } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const chapterMap = useMemo(() => {
    const map = new Map<string, Chapter>();
    for (const ch of data.chapters) {
      map.set(ch.id, ch);
    }
    return map;
  }, [data.chapters]);

  // Reset state & autofocus when opened/closed
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery('');
      setActiveIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = prevOverflow;
        previouslyFocusedRef.current?.focus?.();
      };
    }
    return undefined;
  }, [isOpen]);

  const normalizedQuery = normalizeVietnamese(query);

  const groupedResults = useMemo(() => {
    const groups: Record<SearchResultGroupKey, SearchResultItem[]> = {
      lessons: [],
      cheatsheets: [],
      flashcards: [],
      questions: [],
    };

    if (!normalizedQuery) {
      return groups;
    }

    // 1. Lessons
    for (const lesson of data.lessons) {
      if (groups.lessons.length >= MAX_RESULTS_PER_GROUP) break;
      const sectionsText = lesson.sections
        .map((s) => `${s.heading} ${s.content} ${s.keyPoints.join(' ')}`)
        .join(' ');
      const ch = chapterMap.get(lesson.chapterId);
      const haystack = normalizeVietnamese(
        `${lesson.title} ${lesson.summary} ${sectionsText} ${ch?.title ?? ''} ${ch?.shortTitle ?? ''}`
      );
      if (matchesNormalizedQuery(haystack, normalizedQuery)) {
        groups.lessons.push({
          id: `lesson-${lesson.id}`,
          group: 'lessons',
          title: lesson.title,
          snippet: truncate(lesson.summary),
          chapterLabel: ch ? `Chương ${ch.order}: ${ch.shortTitle}` : undefined,
          to: `/theory?chapter=${encodeURIComponent(lesson.chapterId)}&lesson=${encodeURIComponent(lesson.id)}`,
        });
      }
    }

    // 2. Cheat sheets
    for (const item of data.cheatSheets) {
      if (groups.cheatsheets.length >= MAX_RESULTS_PER_GROUP) break;
      const haystack = normalizeVietnamese(
        `${item.title} ${item.value} ${item.description} ${item.legalBasis}`
      );
      if (matchesNormalizedQuery(haystack, normalizedQuery)) {
        groups.cheatsheets.push({
          id: `cheat-${item.id}`,
          group: 'cheatsheets',
          title: `${item.title} — ${item.value}`,
          snippet: truncate(`${item.description} (${item.legalBasis})`),
          to: '/theory?tab=cheatsheet',
        });
      }
    }

    // 3. Flashcards
    for (const card of data.flashcards) {
      if (groups.flashcards.length >= MAX_RESULTS_PER_GROUP) break;
      const ch = chapterMap.get(card.chapterId);
      const haystack = normalizeVietnamese(
        `${card.front} ${card.back} ${card.legalBasis ?? ''} ${card.hint ?? ''} ${ch?.title ?? ''} ${ch?.shortTitle ?? ''}`
      );
      if (matchesNormalizedQuery(haystack, normalizedQuery)) {
        groups.flashcards.push({
          id: `card-${card.id}`,
          group: 'flashcards',
          title: truncate(card.front, 90),
          snippet: truncate(card.back, 100),
          chapterLabel: ch ? `Chương ${ch.order}: ${ch.shortTitle}` : undefined,
          to: `/flashcards?chapter=${encodeURIComponent(card.chapterId)}&card=${encodeURIComponent(card.id)}`,
        });
      }
    }

    // 4. Questions
    for (const q of data.questions) {
      if (groups.questions.length >= MAX_RESULTS_PER_GROUP) break;
      const ch = chapterMap.get(q.chapterId);
      const haystack = normalizeVietnamese(
        `${q.content} ${q.explanation} ${q.legalBasis ?? ''} ${q.options.join(' ')} ${ch?.title ?? ''} ${ch?.shortTitle ?? ''}`
      );
      if (matchesNormalizedQuery(haystack, normalizedQuery)) {
        groups.questions.push({
          id: `question-${q.id}`,
          group: 'questions',
          title: truncate(q.content, 100),
          snippet: truncate(q.legalBasis ? `${q.legalBasis} — ${q.explanation}` : q.explanation, 100),
          chapterLabel: ch ? `Chương ${ch.order}: ${ch.shortTitle}` : undefined,
          to: `/practice?question=${encodeURIComponent(q.id)}`,
        });
      }
    }

    return groups;
  }, [normalizedQuery, data.lessons, data.cheatSheets, data.flashcards, data.questions, chapterMap]);

  const flatResults = useMemo<SearchResultItem[]>(() => {
    if (!normalizedQuery) {
      return QUICK_LINKS.map((link, idx) => ({
        id: `quick-${idx}`,
        group: link.group,
        title: link.label,
        snippet: link.description,
        to: link.to,
      }));
    }
    return [
      ...groupedResults.lessons,
      ...groupedResults.cheatsheets,
      ...groupedResults.flashcards,
      ...groupedResults.questions,
    ];
  }, [normalizedQuery, groupedResults]);

  // Reset activeIndex when query changes
  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery]);

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, flatResults.length);
  }, [flatResults.length]);

  // Scroll active item into view
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const handleSelectItem = (item: SearchResultItem) => {
    // Add a nonce for deep links so re-selecting the same card/question while already
    // on that page still produces a new URL and the destination re-opens it.
    const needsNonce = item.to.includes('?question=') || item.to.includes('&card=');
    navigate(needsNonce ? `${item.to}&open=${Date.now()}` : item.to);
    onClose();
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key === 'Tab') {
        const container = containerRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !container.contains(active))) {
          event.preventDefault();
          event.stopPropagation();
          last.focus();
        } else if (!event.shiftKey && (active === last || !container.contains(active))) {
          event.preventDefault();
          event.stopPropagation();
          first.focus();
        }
        return;
      }

      if (flatResults.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % flatResults.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
      } else if (event.key === 'Enter') {
        // Let chips/close buttons keep their own Enter; only drive selection when
        // focus is in the search input or on the active result itself.
        const target = event.target instanceof HTMLElement ? event.target : null;
        const button = target?.closest('button');
        if (button && button !== itemRefs.current[activeIndex]) return;
        const selected = flatResults[activeIndex];
        if (selected) {
          event.preventDefault();
          event.stopPropagation();
          handleSelectItem(selected);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, flatResults, activeIndex, onClose]);

  if (!isOpen) return null;

  const totalMatches = flatResults.length;
  let runningIndex = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-3 pt-12 backdrop-blur-sm sm:p-4 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn cục"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-indigo-500" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={flatResults.length > 0}
            aria-controls="global-search-results"
            aria-activedescendant={
              flatResults[activeIndex] ? `gsm-option-${activeIndex}` : undefined
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài lý thuyết, mốc số, flashcard, câu hỏi... (gõ không dấu vẫn tìm được)"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại tìm kiếm"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Esc
          </button>
        </div>

        {/* Results Body */}
        <div
          id="global-search-results"
          role="listbox"
          aria-label="Kết quả tìm kiếm"
          className="flex-1 overflow-y-auto p-3 sm:p-4"
        >
          {!normalizedQuery ? (
            <div className="space-y-5">
              {/* Quick Keyword Suggestions */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Từ khóa gợi ý
                </p>
                <div className="flex flex-wrap gap-2 px-1">
                  {QUICK_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug.label}
                      type="button"
                      onClick={() => {
                        setQuery(sug.query);
                        inputRef.current?.focus();
                      }}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                    >
                      {sug.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Navigation Links */}
              <div>
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Truy cập nhanh
                </p>
                <div className="space-y-1">
                  {flatResults.map((item, idx) => {
                    const meta = GROUP_META[item.group];
                    const Icon = meta.icon;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        id={`gsm-option-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelectItem(item)}
                        className={[
                          'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                          isActive
                            ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70',
                        ].join(' ')}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={[
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                              meta.badgeClass,
                            ].join(' ')}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{item.title}</p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {item.snippet}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : totalMatches === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Search className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Không tìm thấy kết quả cho &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Thử tìm bằng từ khóa ngắn hơn hoặc gõ không dấu như &ldquo;thua ke&rdquo;, &ldquo;hien phap&rdquo;, &ldquo;do tuoi&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {(['lessons', 'cheatsheets', 'flashcards', 'questions'] as SearchResultGroupKey[]).map(
                (groupKey) => {
                  const items = groupedResults[groupKey];
                  if (items.length === 0) return null;
                  const meta = GROUP_META[groupKey];
                  const Icon = meta.icon;

                  return (
                    <div key={groupKey}>
                      <div className="mb-1.5 flex items-center justify-between px-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          <Icon className="h-3.5 w-3.5" />
                          {meta.label}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          {items.length} kết quả
                        </span>
                      </div>

                      <div className="space-y-1">
                        {items.map((item) => {
                          const currentIdx = runningIndex;
                          runningIndex += 1;
                          const isActive = currentIdx === activeIndex;

                          return (
                            <button
                              key={item.id}
                              id={`gsm-option-${currentIdx}`}
                              role="option"
                              aria-selected={isActive}
                              ref={(el) => {
                                itemRefs.current[currentIdx] = el;
                              }}
                              type="button"
                              onMouseEnter={() => setActiveIndex(currentIdx)}
                              onClick={() => handleSelectItem(item)}
                              className={[
                                'flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                                isActive
                                  ? 'bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-50'
                                  : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70',
                              ].join(' ')}
                            >
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm font-semibold leading-snug">
                                    {item.title}
                                  </span>
                                  {item.chapterLabel && (
                                    <span
                                      className={[
                                        'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none',
                                        meta.badgeClass,
                                      ].join(' ')}
                                    >
                                      {item.chapterLabel}
                                    </span>
                                  )}
                                </div>
                                <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                                  {item.snippet}
                                </p>
                              </div>
                              <ArrowRight
                                className={[
                                  'mt-1 h-4 w-4 shrink-0 transition-transform',
                                  isActive
                                    ? 'translate-x-0.5 text-indigo-600 dark:text-indigo-400'
                                    : 'text-slate-300 dark:text-slate-600',
                                ].join(' ')}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                ↑↓
              </kbd>
              Di chuyển
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </kbd>
              Mở kết quả
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Esc
              </kbd>
              Đóng
            </span>
          </div>
          {normalizedQuery && (
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {totalMatches} kết quả hiển thị
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
