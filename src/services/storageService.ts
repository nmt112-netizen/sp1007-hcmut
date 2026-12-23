import { BADGES, SEED_DATA } from '@/data/seedData';
import {
  AppDataBundle,
  BackupPayload,
  BadgeDefinition,
  BadgeId,
  CustomDataBundle,
  ExamResult,
  UserProgress,
} from '@/types';

const PROGRESS_STORAGE_KEY = 'pldc_user_progress_v1';
const CUSTOM_DATA_STORAGE_KEY = 'pldc_custom_data_v1';
const META_STORAGE_KEY = 'pldc_meta_v1';
const THEME_STORAGE_KEY = 'pldc_theme_v1';

export const PROGRESS_UPDATED_EVENT = 'pldc:progress-updated';
export const DATA_UPDATED_EVENT = 'pldc:data-updated';

interface StorageMeta {
  cleanedMistakesCount: number;
}

export interface ActivityUpdateResult {
  progress: UserProgress;
  newlyUnlockedBadges: BadgeDefinition[];
}

export interface ImportResult {
  ok: boolean;
  message: string;
  counts?: {
    lessons: number;
    cheatSheets: number;
    flashcards: number;
    questions: number;
  };
}

export function createDefaultProgress(): UserProgress {
  return {
    xp: 0,
    level: 1,
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    completedLessonIds: [],
    masteredFlashcardIds: [],
    questionStats: {},
    chapterStats: {},
    mistakes: {},
    examHistory: [],
    unlockedBadgeIds: [],
  };
}

function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayDateString(date: Date = new Date()): string {
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateString(yesterday);
}

function calculateLevel(xp: number): number {
  return Math.floor(Math.max(0, xp) / 100) + 1;
}

function getMeta(): StorageMeta {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return { cleanedMistakesCount: 0 };
    const parsed = JSON.parse(raw) as Partial<StorageMeta>;
    return {
      cleanedMistakesCount:
        typeof parsed.cleanedMistakesCount === 'number' ? parsed.cleanedMistakesCount : 0,
    };
  } catch {
    return { cleanedMistakesCount: 0 };
  }
}

function saveMeta(meta: StorageMeta): void {
  localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
}

function dispatchProgressEvent(
  progress: UserProgress,
  newlyUnlockedBadges: BadgeDefinition[] = [],
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(PROGRESS_UPDATED_EVENT, {
      detail: { progress, newlyUnlockedBadges },
    }),
  );
}

function dispatchDataEvent(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
}

function mergeById<T extends { id: string }>(baseItems: T[], customItems?: T[]): T[] {
  if (!customItems || customItems.length === 0) return baseItems;
  const mergedMap = new Map<string, T>();
  for (const item of baseItems) {
    mergedMap.set(item.id, item);
  }
  for (const item of customItems) {
    if (item && typeof item.id === 'string') {
      mergedMap.set(item.id, item);
    }
  }
  return Array.from(mergedMap.values());
}

function evaluateBadges(progress: UserProgress, meta: StorageMeta): BadgeDefinition[] {
  const unlockedSet = new Set<BadgeId>(progress.unlockedBadgeIds);
  const newlyUnlocked: BadgeDefinition[] = [];

  const checkAndUnlock = (badgeId: BadgeId, condition: boolean) => {
    if (condition && !unlockedSet.has(badgeId)) {
      unlockedSet.add(badgeId);
      const def = BADGES.find((b) => b.id === badgeId);
      if (def) newlyUnlocked.push(def);
    }
  };

  checkAndUnlock('first_step', progress.xp > 0);
  checkAndUnlock('streak_3', progress.currentStreak >= 3);
  checkAndUnlock('streak_7', progress.currentStreak >= 7);
  checkAndUnlock('theory_master', progress.completedLessonIds.length >= 6);
  checkAndUnlock(
    'exam_pro_8',
    progress.examHistory.some((exam) => exam.score >= 8),
  );
  checkAndUnlock('mistake_cleaner', meta.cleanedMistakesCount >= 3);

  progress.unlockedBadgeIds = Array.from(unlockedSet);
  return newlyUnlocked;
}

function updateStreakInPlace(progress: UserProgress): void {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();

  if (progress.lastStudyDate === today) {
    if (progress.currentStreak === 0) {
      progress.currentStreak = 1;
    }
  } else if (progress.lastStudyDate === yesterday) {
    progress.currentStreak += 1;
  } else {
    progress.currentStreak = 1;
  }

  progress.lastStudyDate = today;
  if (progress.currentStreak > progress.longestStreak) {
    progress.longestStreak = progress.currentStreak;
  }
}

export function getCustomData(): CustomDataBundle {
  try {
    const raw = localStorage.getItem(CUSTOM_DATA_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CustomDataBundle;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getAllData(): AppDataBundle {
  const custom = getCustomData();
  return {
    chapters: SEED_DATA.chapters,
    lessons: mergeById(SEED_DATA.lessons, custom.lessons),
    cheatSheets: mergeById(SEED_DATA.cheatSheets, custom.cheatSheets),
    flashcards: mergeById(SEED_DATA.flashcards, custom.flashcards),
    questions: mergeById(SEED_DATA.questions, custom.questions),
    badges: SEED_DATA.badges,
  };
}

export function getProgress(): UserProgress {
  const defaults = createDefaultProgress();
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    // Normalize derived fields so every consumer (header, sidebar, dashboard)
    // agrees even for imported/legacy data: level always follows XP, and a
    // streak whose last study day is neither today nor yesterday is expired.
    const safeXp =
      typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
        ? Math.max(0, Math.floor(parsed.xp))
        : defaults.xp;
    const lastStudyDate =
      typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : defaults.lastStudyDate;
    const isStreakAlive =
      lastStudyDate === getLocalDateString() || lastStudyDate === getYesterdayDateString();
    return {
      ...defaults,
      ...parsed,
      xp: safeXp,
      level: calculateLevel(safeXp),
      currentStreak: isStreakAlive
        ? typeof parsed.currentStreak === 'number' && Number.isFinite(parsed.currentStreak)
          ? Math.max(0, parsed.currentStreak)
          : defaults.currentStreak
        : 0,
      lastStudyDate,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds)
        ? parsed.masteredFlashcardIds
        : [],
      questionStats: parsed.questionStats ?? {},
      chapterStats: parsed.chapterStats ?? {},
      mistakes: parsed.mistakes ?? {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds)
        ? parsed.unlockedBadgeIds
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}

export function resetProgress(): UserProgress {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  saveMeta({ cleanedMistakesCount: 0 });
  dispatchProgressEvent(fresh, []);
  return fresh;
}

export function recordStudyActivity(xpGain: number): ActivityUpdateResult {
  const progress = getProgress();
  const meta = getMeta();
  const safeXpGain = Math.max(0, Math.round(xpGain));

  progress.xp += safeXpGain;
  progress.level = calculateLevel(progress.xp);
  updateStreakInPlace(progress);

  const newlyUnlockedBadges = evaluateBadges(progress, meta);
  saveProgress(progress);
  dispatchProgressEvent(progress, newlyUnlockedBadges);

  return { progress, newlyUnlockedBadges };
}

export function markLessonCompleted(lessonId: string): ActivityUpdateResult {
  const progress = getProgress();
  const alreadyCompleted = progress.completedLessonIds.includes(lessonId);

  if (!alreadyCompleted) {
    progress.completedLessonIds = [...progress.completedLessonIds, lessonId];
    saveProgress(progress);
    return recordStudyActivity(20);
  }

  const meta = getMeta();
  const newlyUnlockedBadges = evaluateBadges(progress, meta);
  saveProgress(progress);
  dispatchProgressEvent(progress, newlyUnlockedBadges);
  return { progress, newlyUnlockedBadges };
}

export function toggleFlashcardMastered(
  cardId: string,
  mastered: boolean,
): ActivityUpdateResult {
  const progress = getProgress();
  const wasMastered = progress.masteredFlashcardIds.includes(cardId);

  if (mastered && !wasMastered) {
    progress.masteredFlashcardIds = [...progress.masteredFlashcardIds, cardId];
    saveProgress(progress);
    return recordStudyActivity(5);
  }

  if (!mastered && wasMastered) {
    progress.masteredFlashcardIds = progress.masteredFlashcardIds.filter(
      (id) => id !== cardId,
    );
    saveProgress(progress);
    dispatchProgressEvent(progress, []);
  }

  return { progress, newlyUnlockedBadges: [] };
}

export function recordQuestionAnswer(
  questionId: string,
  chapterId: string,
  isCorrect: boolean,
): ActivityUpdateResult {
  const progress = getProgress();

  const qStat = progress.questionStats[questionId] ?? { attempts: 0, correct: 0 };
  progress.questionStats = {
    ...progress.questionStats,
    [questionId]: {
      attempts: qStat.attempts + 1,
      correct: qStat.correct + (isCorrect ? 1 : 0),
    },
  };

  const cStat = progress.chapterStats[chapterId] ?? { attempts: 0, correct: 0 };
  progress.chapterStats = {
    ...progress.chapterStats,
    [chapterId]: {
      attempts: cStat.attempts + 1,
      correct: cStat.correct + (isCorrect ? 1 : 0),
    },
  };

  if (!isCorrect) {
    const existing = progress.mistakes[questionId];
    progress.mistakes = {
      ...progress.mistakes,
      [questionId]: {
        questionId,
        wrongCount: existing ? existing.wrongCount + 1 : 1,
        lastWrongAt: new Date().toISOString(),
        consecutiveCorrect: 0,
      },
    };
  } else if (progress.mistakes[questionId]) {
    const existing = progress.mistakes[questionId];
    progress.mistakes = {
      ...progress.mistakes,
      [questionId]: {
        ...existing,
        consecutiveCorrect: existing.consecutiveCorrect + 1,
      },
    };
  }

  saveProgress(progress);
  return recordStudyActivity(isCorrect ? 10 : 2);
}

export function removeMistake(questionId: string): ActivityUpdateResult {
  const progress = getProgress();
  const meta = getMeta();

  if (!progress.mistakes[questionId]) {
    return { progress, newlyUnlockedBadges: [] };
  }

  const nextMistakes = { ...progress.mistakes };
  delete nextMistakes[questionId];
  progress.mistakes = nextMistakes;

  meta.cleanedMistakesCount += 1;
  saveMeta(meta);

  const newlyUnlockedBadges = evaluateBadges(progress, meta);
  saveProgress(progress);
  dispatchProgressEvent(progress, newlyUnlockedBadges);

  return { progress, newlyUnlockedBadges };
}

export function saveExamResult(result: ExamResult): ActivityUpdateResult {
  const progress = getProgress();
  progress.examHistory = [result, ...progress.examHistory];
  saveProgress(progress);

  const xpEarned = Math.max(15, result.correctCount * 5);
  return recordStudyActivity(xpEarned);
}

export function exportBackupJson(): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: getProgress(),
    customData: getCustomData(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importCustomData(json: string): ImportResult {
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, message: 'Dữ liệu JSON không đúng định dạng đối tượng.' };
    }

    const record = parsed as Record<string, unknown>;
    const existingCustom = getCustomData();

    // Hỗ trợ cả file BackupPayload (có trường customData/progress) và file CustomDataBundle trực tiếp
    const bundleSource: CustomDataBundle =
      record.customData && typeof record.customData === 'object'
        ? (record.customData as CustomDataBundle)
        : (record as CustomDataBundle);

    const nextCustom: CustomDataBundle = {
      lessons: mergeById(
        existingCustom.lessons ?? [],
        Array.isArray(bundleSource.lessons) ? bundleSource.lessons : undefined,
      ),
      cheatSheets: mergeById(
        existingCustom.cheatSheets ?? [],
        Array.isArray(bundleSource.cheatSheets) ? bundleSource.cheatSheets : undefined,
      ),
      flashcards: mergeById(
        existingCustom.flashcards ?? [],
        Array.isArray(bundleSource.flashcards) ? bundleSource.flashcards : undefined,
      ),
      questions: mergeById(
        existingCustom.questions ?? [],
        Array.isArray(bundleSource.questions) ? bundleSource.questions : undefined,
      ),
    };

    localStorage.setItem(CUSTOM_DATA_STORAGE_KEY, JSON.stringify(nextCustom));

    if (record.progress && typeof record.progress === 'object') {
      const defaults = createDefaultProgress();
      const importedProgress = {
        ...defaults,
        ...(record.progress as Partial<UserProgress>),
      };
      saveProgress(importedProgress);
      dispatchProgressEvent(importedProgress, []);
    }

    dispatchDataEvent();

    const counts = {
      lessons: Array.isArray(bundleSource.lessons) ? bundleSource.lessons.length : 0,
      cheatSheets: Array.isArray(bundleSource.cheatSheets)
        ? bundleSource.cheatSheets.length
        : 0,
      flashcards: Array.isArray(bundleSource.flashcards)
        ? bundleSource.flashcards.length
        : 0,
      questions: Array.isArray(bundleSource.questions) ? bundleSource.questions.length : 0,
    };

    return {
      ok: true,
      message: 'Nhập dữ liệu thành công.',
      counts,
    };
  } catch {
    return {
      ok: false,
      message: 'Không thể phân tích cú pháp JSON. Vui lòng kiểm tra lại tệp.',
    };
  }
}

export function resetCustomData(): void {
  localStorage.removeItem(CUSTOM_DATA_STORAGE_KEY);
  dispatchDataEvent();
}

export function getTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}
