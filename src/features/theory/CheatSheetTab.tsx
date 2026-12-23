import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Clock,
  Eye,
  EyeOff,
  GitFork,
  Layers,
  RotateCcw,
  Scale,
  Search,
  SearchX,
  UserCheck,
  X,
} from 'lucide-react';
import { Badge, BadgeVariant, Button, Card, EmptyState } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { CheatSheetCategory, CheatSheetItem } from '@/types';

type FilterCategory = 'all' | CheatSheetCategory;

interface CategoryMeta {
  label: string;
  badgeVariant: BadgeVariant;
  icon: React.ComponentType<{ className?: string }>;
  valueBoxClass: string;
  valueTextClass: string;
  activePillClass: string;
}

const CATEGORY_ORDER: FilterCategory[] = [
  'all',
  'age',
  'hierarchy',
  'inheritance',
  'deadline',
  'formula',
];

const CATEGORY_META: Record<CheatSheetCategory, CategoryMeta> = {
  age: {
    label: 'Độ tuổi',
    badgeVariant: 'warning',
    icon: UserCheck,
    valueBoxClass:
      'border-amber-200/80 bg-amber-50/80 dark:border-amber-800/50 dark:bg-amber-950/35',
    valueTextClass: 'text-amber-900 dark:text-amber-200',
    activePillClass:
      'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/20 dark:border-amber-500 dark:bg-amber-500 dark:text-slate-950',
  },
  hierarchy: {
    label: 'Thứ bậc văn bản',
    badgeVariant: 'primary',
    icon: Layers,
    valueBoxClass:
      'border-indigo-200/80 bg-indigo-50/80 dark:border-indigo-800/50 dark:bg-indigo-950/35',
    valueTextClass: 'text-indigo-900 dark:text-indigo-200',
    activePillClass:
      'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-500 dark:text-white',
  },
  inheritance: {
    label: 'Thừa kế',
    badgeVariant: 'violet',
    icon: GitFork,
    valueBoxClass:
      'border-violet-200/80 bg-violet-50/80 dark:border-violet-800/50 dark:bg-violet-950/35',
    valueTextClass: 'text-violet-900 dark:text-violet-200',
    activePillClass:
      'border-violet-600 bg-violet-600 text-white shadow-sm shadow-violet-500/20 dark:border-violet-500 dark:bg-violet-500 dark:text-white',
  },
  deadline: {
    label: 'Thời hiệu / Thời hạn',
    badgeVariant: 'danger',
    icon: Clock,
    valueBoxClass:
      'border-rose-200/80 bg-rose-50/80 dark:border-rose-800/50 dark:bg-rose-950/35',
    valueTextClass: 'text-rose-900 dark:text-rose-200',
    activePillClass:
      'border-rose-600 bg-rose-600 text-white shadow-sm shadow-rose-500/20 dark:border-rose-500 dark:bg-rose-500 dark:text-white',
  },
  formula: {
    label: 'Công thức',
    badgeVariant: 'success',
    icon: Calculator,
    valueBoxClass:
      'border-emerald-200/80 bg-emerald-50/80 dark:border-emerald-800/50 dark:bg-emerald-950/35',
    valueTextClass: 'text-emerald-900 dark:text-emerald-200',
    activePillClass:
      'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-500 dark:text-white',
  },
};

function normalizeVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function matchesQuery(item: CheatSheetItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = [item.title, item.value, item.description, item.legalBasis]
    .map(normalizeVietnamese)
    .join(' ');
  return haystack.includes(normalizedQuery);
}

export const CheatSheetTab: React.FC = () => {
  const { data } = useApp();
  const cheatSheets = data.cheatSheets;

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      all: cheatSheets.length,
      age: 0,
      hierarchy: 0,
      inheritance: 0,
      deadline: 0,
      formula: 0,
    };
    for (const item of cheatSheets) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [cheatSheets]);

  const normalizedQuery = useMemo(() => normalizeVietnamese(searchQuery), [searchQuery]);

  const filteredItems = useMemo(() => {
    return cheatSheets.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      return matchesQuery(item, normalizedQuery);
    });
  }, [cheatSheets, selectedCategory, normalizedQuery]);

  const allFilteredRevealed = useMemo(() => {
    if (filteredItems.length === 0) return false;
    return filteredItems.every((item) => revealedIds.has(item.id));
  }, [filteredItems, revealedIds]);

  const revealedFilteredCount = useMemo(() => {
    return filteredItems.filter((item) => revealedIds.has(item.id)).length;
  }, [filteredItems, revealedIds]);

  const handleToggleQuizMode = () => {
    setQuizMode((prev) => !prev);
    setRevealedIds(new Set());
  };

  const handleToggleRevealCard = (id: string) => {
    if (!quizMode) return;
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleRevealAllFiltered = () => {
    if (allFilteredRevealed) {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const item of filteredItems) {
          next.delete(item.id);
        }
        return next;
      });
    } else {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        for (const item of filteredItems) {
          next.add(item.id);
        }
        return next;
      });
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Search + Self-quiz toggle */}
      <Card padding="sm" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mốc số, từ khóa, điều luật (không phân biệt dấu)..."
              aria-label="Tìm kiếm mốc số và công thức"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/80 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quiz mode controls */}
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            {quizMode && filteredItems.length > 0 && (
              <Button
                variant="outline"
                size="md"
                onClick={handleToggleRevealAllFiltered}
                leftIcon={
                  allFilteredRevealed ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )
                }
              >
                {allFilteredRevealed ? 'Ẩn tất cả' : 'Hiện tất cả'}
              </Button>
            )}

            <button
              type="button"
              onClick={handleToggleQuizMode}
              aria-pressed={quizMode}
              className={[
                'inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-all duration-150',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
                quizMode
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-700 dark:border-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300',
              ].join(' ')}
            >
              {quizMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>Ẩn đáp án để tự nhẩm</span>
            </button>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_ORDER.map((category) => {
            const isActive = selectedCategory === category;
            const count = categoryCounts[category];

            if (category === 'all') {
              return (
                <button
                  key="all"
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  aria-pressed={isActive}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                    isActive
                      ? 'border-slate-900 bg-slate-900 text-white shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800',
                  ].join(' ')}
                >
                  <span>Tất cả</span>
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                      isActive
                        ? 'bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
                    ].join(' ')}
                  >
                    {count}
                  </span>
                </button>
              );
            }

            const meta = CATEGORY_META[category];
            const Icon = meta.icon;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isActive}
                className={[
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900',
                  isActive
                    ? meta.activePillClass
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800',
                ].join(' ')}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{meta.label}</span>
                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                    isActive
                      ? 'bg-white/25 text-current'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
                  ].join(' ')}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status hint strip */}
        {(quizMode || searchQuery || selectedCategory !== 'all') && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                Hiển thị{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  {filteredItems.length}
                </strong>{' '}
                / {cheatSheets.length} mốc số
              </span>
              {quizMode && filteredItems.length > 0 && (
                <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                  <Eye className="h-3.5 w-3.5" />
                  Bấm vào từng thẻ để xem/ẩn đáp án ({revealedFilteredCount}/{filteredItems.length})
                </span>
              )}
            </div>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                <RotateCcw className="h-3 w-3" />
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Cards Grid or EmptyState */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-7 w-7" />}
          title="Không tìm thấy mốc số phù hợp"
          description="Thử đổi từ khóa ngắn hơn (có thể gõ không dấu) hoặc chọn danh mục khác để xem toàn bộ công thức."
          action={
            <Button
              variant="outline"
              onClick={handleClearFilters}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Xóa bộ lọc
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const meta = CATEGORY_META[item.category];
            const CategoryIcon = meta.icon;
            const isBlurred = quizMode && !revealedIds.has(item.id);
            const isRevealedInQuiz = quizMode && revealedIds.has(item.id);

            return (
              <Card
                key={item.id}
                padding="sm"
                hoverable={!quizMode}
                role={quizMode ? 'button' : undefined}
                tabIndex={quizMode ? 0 : undefined}
                aria-pressed={quizMode ? isRevealedInQuiz : undefined}
                onClick={quizMode ? () => handleToggleRevealCard(item.id) : undefined}
                onKeyDown={
                  quizMode
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleToggleRevealCard(item.id);
                        }
                      }
                    : undefined
                }
                className={[
                  'flex h-full flex-col gap-3',
                  quizMode
                    ? 'cursor-pointer select-none transition-all duration-150 hover:border-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:border-indigo-700'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {/* Category badge & quiz indicator */}
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={meta.badgeVariant} size="md">
                    <CategoryIcon className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                  </Badge>

                  {quizMode && (
                    <span
                      className={[
                        'inline-flex items-center gap-1 text-[11px] font-medium',
                        isBlurred
                          ? 'text-slate-400 dark:text-slate-500'
                          : 'text-emerald-600 dark:text-emerald-400',
                      ].join(' ')}
                    >
                      {isBlurred ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Đang ẩn</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Đã hiện</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>

                {/* Highlighted Value Box */}
                <div
                  className={[
                    'relative overflow-hidden rounded-xl border px-3.5 py-3 transition-colors',
                    meta.valueBoxClass,
                  ].join(' ')}
                >
                  <p
                    className={[
                      'text-base font-extrabold leading-snug tracking-tight transition-all duration-200',
                      meta.valueTextClass,
                      isBlurred ? 'blur-sm select-none' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {item.value}
                  </p>

                  {isBlurred && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/35 dark:bg-slate-900/45">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800/95 dark:text-slate-200">
                        <Eye className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                        Bấm để xem
                      </span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>

                {/* Legal basis footer */}
                <div className="mt-auto border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <span className="inline-flex items-start gap-1.5 text-[11px] font-medium leading-snug text-slate-500 dark:text-slate-400">
                    <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                    <span>{item.legalBasis}</span>
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
