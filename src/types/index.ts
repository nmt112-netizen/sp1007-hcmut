export interface Chapter {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  /** Tailwind accent key or hex/semantic color token (e.g. 'indigo', 'violet', 'emerald', 'amber', 'rose', 'sky') */
  color: string;
  /** Lucide icon name (e.g. 'Landmark', 'Scale', 'GitCompare', 'ShieldAlert', 'FileSignature', 'Gavel') */
  icon: string;
}

export interface TheorySection {
  heading: string;
  content: string;
  keyPoints: string[];
  commonTrap?: string;
}

export interface TheoryLesson {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  sections: TheorySection[];
  readMinutes: number;
}

export type CheatSheetCategory =
  | 'age'
  | 'hierarchy'
  | 'inheritance'
  | 'deadline'
  | 'formula';

export interface CheatSheetItem {
  id: string;
  category: CheatSheetCategory;
  title: string;
  value: string;
  description: string;
  legalBasis: string;
}

export interface Flashcard {
  id: string;
  chapterId: string;
  front: string;
  back: string;
  legalBasis?: string;
  hint?: string;
}

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  chapterId: string;
  content: string;
  /** Mảng gồm đúng 4 phương án trả lời */
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  legalBasis?: string;
  difficulty: QuestionDifficulty;
}

export interface MistakeRecord {
  questionId: string;
  wrongCount: number;
  /** ISO 8601 timestamp */
  lastWrongAt: string;
  /** Số lần trả lời đúng liên tiếp khi ôn lại (đạt ngưỡng có thể gợi ý xóa khỏi sổ sai) */
  consecutiveCorrect: number;
}

export type ExamMode = 'standard' | 'quick';

export interface ExamAnswer {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
  flagged: boolean;
}

export interface ExamResult {
  id: string;
  createdAt: string;
  mode: ExamMode;
  totalQuestions: number;
  correctCount: number;
  /** Điểm thang 10 (làm tròn 2 chữ số thập phân) */
  score: number;
  durationSeconds: number;
  chapterBreakdown: Record<string, { correct: number; total: number }>;
  answers: ExamAnswer[];
}

export type BadgeId =
  | 'first_step'
  | 'streak_3'
  | 'streak_7'
  | 'theory_master'
  | 'exam_pro_8'
  | 'mistake_cleaner';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface UserProgress {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  /** Định dạng YYYY-MM-DD theo múi giờ local, hoặc null nếu chưa học ngày nào */
  lastStudyDate: string | null;
  completedLessonIds: string[];
  masteredFlashcardIds: string[];
  questionStats: Record<string, { attempts: number; correct: number }>;
  chapterStats: Record<string, { attempts: number; correct: number }>;
  mistakes: Record<string, MistakeRecord>;
  examHistory: ExamResult[];
  unlockedBadgeIds: BadgeId[];
}

export interface CustomDataBundle {
  lessons?: TheoryLesson[];
  cheatSheets?: CheatSheetItem[];
  flashcards?: Flashcard[];
  questions?: Question[];
}

export interface AppDataBundle {
  chapters: Chapter[];
  lessons: TheoryLesson[];
  cheatSheets: CheatSheetItem[];
  flashcards: Flashcard[];
  questions: Question[];
  badges: BadgeDefinition[];
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  progress: UserProgress;
  customData: CustomDataBundle;
}
