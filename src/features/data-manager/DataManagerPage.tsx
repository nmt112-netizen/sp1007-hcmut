import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Database,
  Download,
  FileJson,
  HelpCircle,
  Layers,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { getCustomData } from '@/services/storageService';
import { CheatSheetCategory, CustomDataBundle, QuestionDifficulty } from '@/types';

const VALID_CATEGORIES = new Set<CheatSheetCategory>([
  'age',
  'hierarchy',
  'inheritance',
  'deadline',
  'formula',
]);

const VALID_DIFFICULTIES = new Set<QuestionDifficulty>(['easy', 'medium', 'hard']);

const SAMPLE_CUSTOM_DATA: CustomDataBundle = {
  questions: [
    {
      id: 'custom-q-1',
      chapterId: 'ch1',
      content: 'Đặc trưng nào sau đây thể hiện quyền lực nhà nước tách biệt khỏi xã hội và mang tính cưỡng chế bắt buộc?',
      options: [
        'Quyền lực chính trị đặc biệt',
        'Phong tục tập quán lâu đời',
        'Chuẩn mực đạo đức xã hội',
        'Tín ngưỡng và tôn giáo',
      ],
      correctIndex: 0,
      explanation:
        'Nhà nước có bộ máy cưỡng chế chuyên biệt (quân đội, cảnh sát, tòa án, nhà tù) thực thi quyền lực chính trị đặc biệt đối với toàn bộ dân cư.',
      legalBasis: 'Giáo trình Lý luận Nhà nước & Pháp luật',
      difficulty: 'easy',
    },
    {
      id: 'custom-q-2',
      chapterId: 'ch5',
      content: 'Theo Bộ luật Dân sự 2015, thời hiệu yêu cầu Tòa án chia di sản thừa kế là động sản kể từ thời điểm mở thừa kế là bao lâu?',
      options: ['03 năm', '10 năm', '20 năm', '30 năm'],
      correctIndex: 1,
      explanation:
        'Thời hiệu để người thừa kế yêu cầu chia di sản là 30 năm đối với bất động sản và 10 năm đối với động sản, kể từ thời điểm mở thừa kế.',
      legalBasis: 'Khoản 1 Điều 623 BLDS 2015',
      difficulty: 'medium',
    },
  ],
  flashcards: [
    {
      id: 'custom-fc-1',
      chapterId: 'ch2',
      front: '3 bộ phận cấu thành của một quy phạm pháp luật đầy đủ là gì?',
      back: 'Giả định (hoàn cảnh, điều kiện áp dụng), Quy định (cách xử sự bắt buộc/cho phép/cấm) và Chế tài (biện pháp tác động bất lợi khi vi phạm).',
      legalBasis: 'Cấu trúc quy phạm pháp luật',
      hint: 'Nhớ cụm từ: G - Q - C',
    },
    {
      id: 'custom-fc-2',
      chapterId: 'ch6',
      front: 'Độ tuổi chịu trách nhiệm hình sự về mọi tội phạm tại Việt Nam?',
      back: 'Người từ đủ 16 tuổi trở lên phải chịu trách nhiệm hình sự về mọi tội phạm, trừ trường hợp Bộ luật Hình sự có quy định khác.',
      legalBasis: 'Khoản 1 Điều 12 BLHS 2015 (sửa đổi 2017)',
      hint: 'Mốc tuổi chẵn giữa 14 và 18',
    },
  ],
};

interface ValidationPreview {
  rawJson: string;
  isBackupPayload: boolean;
  hasProgressBackup: boolean;
  counts: {
    lessons: number;
    cheatSheets: number;
    flashcards: number;
    questions: number;
  };
  sourceLabel: string;
}

interface ValidationOutcome {
  ok: boolean;
  errors: string[];
  preview?: ValidationPreview;
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function checkDuplicateId(
  seen: Set<string>,
  errors: string[],
  prefix: string,
  id: unknown
): void {
  if (isNonEmptyString(id)) {
    if (seen.has(id)) {
      errors.push(`${prefix}: trùng "id" "${id}" với một mục khác trong cùng tệp.`);
    }
    seen.add(id);
  }
}

function checkChapterId(
  errors: string[],
  prefix: string,
  chapterId: unknown,
  validChapterIds: ReadonlySet<string>
): void {
  if (isNonEmptyString(chapterId) && validChapterIds.size > 0 && !validChapterIds.has(chapterId)) {
    errors.push(
      `${prefix}: "chapterId" "${chapterId}" không tồn tại (chỉ chấp nhận ${Array.from(validChapterIds).join(', ')}).`
    );
  }
}

function validateImportPayload(
  rawJson: string,
  sourceLabel: string,
  validChapterIds: ReadonlySet<string> = new Set()
): ValidationOutcome {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      ok: false,
      errors: ['Nội dung JSON đang trống. Vui lòng chọn tệp hoặc dán dữ liệu JSON.'],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      errors: ['JSON không hợp lệ (lỗi cú pháp). Vui lòng kiểm tra dấu ngoặc, dấu phẩy và nháy kép.'],
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      errors: ['Dữ liệu gốc phải là một JSON object ({ ... }).'],
    };
  }

  const isBackupPayload = 'customData' in parsed || 'progress' in parsed;
  const hasProgressBackup = isPlainObject(parsed.progress);

  let bundle: Record<string, unknown>;
  if ('customData' in parsed) {
    if (!isPlainObject(parsed.customData)) {
      return {
        ok: false,
        errors: ['Trường "customData" trong bản sao lưu phải là một JSON object.'],
      };
    }
    bundle = parsed.customData;
  } else {
    bundle = parsed;
  }

  const errors: string[] = [];
  const counts = {
    lessons: 0,
    cheatSheets: 0,
    flashcards: 0,
    questions: 0,
  };

  // Validate questions
  if (bundle.questions !== undefined) {
    if (!Array.isArray(bundle.questions)) {
      errors.push('Trường "questions" phải là một mảng (array).');
    } else {
      counts.questions = bundle.questions.length;
      const seenQuestionIds = new Set<string>();
      bundle.questions.forEach((item, idx) => {
        const prefix = `Câu hỏi #${idx + 1}`;
        if (!isPlainObject(item)) {
          errors.push(`${prefix}: phải là một object.`);
          return;
        }
        if (!isNonEmptyString(item.id)) errors.push(`${prefix}: thiếu hoặc sai trường "id" (chuỗi không rỗng).`);
        checkDuplicateId(seenQuestionIds, errors, prefix, item.id);
        if (!isNonEmptyString(item.chapterId))
          errors.push(`${prefix}: thiếu hoặc sai trường "chapterId" (chuỗi không rỗng).`);
        checkChapterId(errors, prefix, item.chapterId, validChapterIds);
        if (item.legalBasis !== undefined && typeof item.legalBasis !== 'string')
          errors.push(`${prefix}: "legalBasis" (nếu có) phải là chuỗi.`);
        if (!isNonEmptyString(item.content))
          errors.push(`${prefix}: thiếu hoặc sai trường "content" (chuỗi không rỗng).`);
        if (!isNonEmptyString(item.explanation))
          errors.push(`${prefix}: thiếu hoặc sai trường "explanation" (chuỗi không rỗng).`);
        if (!Array.isArray(item.options) || item.options.length !== 4) {
          errors.push(`${prefix}: "options" phải là mảng gồm đúng 4 phương án.`);
        } else if (!item.options.every(isNonEmptyString)) {
          errors.push(`${prefix}: cả 4 phương án trong "options" phải là chuỗi không rỗng.`);
        }
        if (
          typeof item.correctIndex !== 'number' ||
          !Number.isInteger(item.correctIndex) ||
          item.correctIndex < 0 ||
          item.correctIndex > 3
        ) {
          errors.push(`${prefix}: "correctIndex" phải là số nguyên từ 0 đến 3.`);
        }
        if (
          typeof item.difficulty !== 'string' ||
          !VALID_DIFFICULTIES.has(item.difficulty as QuestionDifficulty)
        ) {
          errors.push(`${prefix}: "difficulty" phải là "easy", "medium" hoặc "hard".`);
        }
      });
    }
  }

  // Validate flashcards
  if (bundle.flashcards !== undefined) {
    if (!Array.isArray(bundle.flashcards)) {
      errors.push('Trường "flashcards" phải là một mảng (array).');
    } else {
      counts.flashcards = bundle.flashcards.length;
      const seenFlashcardIds = new Set<string>();
      bundle.flashcards.forEach((item, idx) => {
        const prefix = `Flashcard #${idx + 1}`;
        if (!isPlainObject(item)) {
          errors.push(`${prefix}: phải là một object.`);
          return;
        }
        if (!isNonEmptyString(item.id)) errors.push(`${prefix}: thiếu hoặc sai trường "id".`);
        checkDuplicateId(seenFlashcardIds, errors, prefix, item.id);
        if (!isNonEmptyString(item.chapterId))
          errors.push(`${prefix}: thiếu hoặc sai trường "chapterId".`);
        checkChapterId(errors, prefix, item.chapterId, validChapterIds);
        if (!isNonEmptyString(item.front)) errors.push(`${prefix}: thiếu hoặc sai trường "front".`);
        if (!isNonEmptyString(item.back)) errors.push(`${prefix}: thiếu hoặc sai trường "back".`);
        if (item.legalBasis !== undefined && typeof item.legalBasis !== 'string')
          errors.push(`${prefix}: "legalBasis" (nếu có) phải là chuỗi.`);
        if (item.hint !== undefined && typeof item.hint !== 'string')
          errors.push(`${prefix}: "hint" (nếu có) phải là chuỗi.`);
      });
    }
  }

  // Validate lessons
  if (bundle.lessons !== undefined) {
    if (!Array.isArray(bundle.lessons)) {
      errors.push('Trường "lessons" phải là một mảng (array).');
    } else {
      counts.lessons = bundle.lessons.length;
      const seenLessonIds = new Set<string>();
      bundle.lessons.forEach((item, idx) => {
        const prefix = `Bài học #${idx + 1}`;
        if (!isPlainObject(item)) {
          errors.push(`${prefix}: phải là một object.`);
          return;
        }
        if (!isNonEmptyString(item.id)) errors.push(`${prefix}: thiếu hoặc sai trường "id".`);
        checkDuplicateId(seenLessonIds, errors, prefix, item.id);
        if (!isNonEmptyString(item.chapterId))
          errors.push(`${prefix}: thiếu hoặc sai trường "chapterId".`);
        checkChapterId(errors, prefix, item.chapterId, validChapterIds);
        if (!isNonEmptyString(item.title)) errors.push(`${prefix}: thiếu hoặc sai trường "title".`);
        if (!isNonEmptyString(item.summary))
          errors.push(`${prefix}: thiếu hoặc sai trường "summary".`);
        if (!Array.isArray(item.sections)) {
          errors.push(`${prefix}: "sections" phải là một mảng (array).`);
        } else if (item.sections.length === 0) {
          errors.push(`${prefix}: "sections" phải có ít nhất 1 mục.`);
        } else {
          item.sections.forEach((section, sIdx) => {
            const sp = `${prefix} - mục nội dung #${sIdx + 1}`;
            if (!isPlainObject(section)) {
              errors.push(`${sp}: phải là một object.`);
              return;
            }
            if (!isNonEmptyString(section.heading))
              errors.push(`${sp}: thiếu hoặc sai trường "heading".`);
            if (!isNonEmptyString(section.content))
              errors.push(`${sp}: thiếu hoặc sai trường "content".`);
            if (
              !Array.isArray(section.keyPoints) ||
              !section.keyPoints.every((v) => typeof v === 'string')
            ) {
              errors.push(`${sp}: "keyPoints" phải là mảng các chuỗi.`);
            }
            if (section.commonTrap !== undefined && typeof section.commonTrap !== 'string') {
              errors.push(`${sp}: "commonTrap" (nếu có) phải là chuỗi.`);
            }
          });
        }
        if (typeof item.readMinutes !== 'number' || !Number.isFinite(item.readMinutes) || item.readMinutes <= 0)
          errors.push(`${prefix}: "readMinutes" phải là số dương.`);
      });
    }
  }

  // Validate cheatSheets
  if (bundle.cheatSheets !== undefined) {
    if (!Array.isArray(bundle.cheatSheets)) {
      errors.push('Trường "cheatSheets" phải là một mảng (array).');
    } else {
      counts.cheatSheets = bundle.cheatSheets.length;
      const seenCheatSheetIds = new Set<string>();
      bundle.cheatSheets.forEach((item, idx) => {
        const prefix = `Mốc số #${idx + 1}`;
        if (!isPlainObject(item)) {
          errors.push(`${prefix}: phải là một object.`);
          return;
        }
        if (!isNonEmptyString(item.id)) errors.push(`${prefix}: thiếu hoặc sai trường "id".`);
        checkDuplicateId(seenCheatSheetIds, errors, prefix, item.id);
        if (
          typeof item.category !== 'string' ||
          !VALID_CATEGORIES.has(item.category as CheatSheetCategory)
        ) {
          errors.push(
            `${prefix}: "category" phải thuộc [age, hierarchy, inheritance, deadline, formula].`,
          );
        }
        if (!isNonEmptyString(item.title)) errors.push(`${prefix}: thiếu hoặc sai trường "title".`);
        if (!isNonEmptyString(item.value)) errors.push(`${prefix}: thiếu hoặc sai trường "value".`);
        if (!isNonEmptyString(item.description))
          errors.push(`${prefix}: thiếu hoặc sai trường "description".`);
        if (!isNonEmptyString(item.legalBasis))
          errors.push(`${prefix}: thiếu hoặc sai trường "legalBasis".`);
      });
    }
  }

  // Validate progress embedded in a backup payload (if present). Restore replaces
  // the whole progress, so wrong types here would corrupt the app state.
  if ('progress' in parsed) {
    if (!isPlainObject(parsed.progress)) {
      errors.push('Tiến độ (progress) trong bản sao lưu phải là một JSON object.');
    } else {
      const p = parsed.progress;
      const prefix = 'Tiến độ (progress)';
      (['xp', 'level', 'currentStreak', 'longestStreak'] as const).forEach((field) => {
        const v = p[field];
        if (v !== undefined && (typeof v !== 'number' || !Number.isFinite(v) || v < 0)) {
          errors.push(`${prefix}: "${field}" phải là số không âm.`);
        }
      });
      if (
        p.lastStudyDate !== undefined &&
        p.lastStudyDate !== null &&
        typeof p.lastStudyDate !== 'string'
      ) {
        errors.push(`${prefix}: "lastStudyDate" phải là chuỗi (YYYY-MM-DD) hoặc null.`);
      }
      (
        [
          'completedLessonIds',
          'masteredFlashcardIds',
          'examHistory',
          'unlockedBadgeIds',
        ] as const
      ).forEach((field) => {
        if (p[field] !== undefined && !Array.isArray(p[field])) {
          errors.push(`${prefix}: "${field}" phải là một mảng (array).`);
        }
      });
      (['questionStats', 'chapterStats', 'mistakes'] as const).forEach((field) => {
        if (p[field] !== undefined && !isPlainObject(p[field])) {
          errors.push(`${prefix}: "${field}" phải là một JSON object.`);
        }
      });
    }
  }

  const totalItems =
    counts.lessons + counts.cheatSheets + counts.flashcards + counts.questions;

  if (errors.length === 0 && totalItems === 0 && !hasProgressBackup) {
    errors.push(
      'File JSON không chứa dữ liệu hợp lệ nào (questions, flashcards, lessons, cheatSheets hoặc progress).',
    );
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    preview: {
      rawJson: trimmed,
      isBackupPayload,
      hasProgressBackup,
      counts,
      sourceLabel,
    },
  };
}

function downloadJsonFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DataManagerPage: React.FC = () => {
  const {
    data,
    progress,
    importCustomData,
    resetCustomData,
    resetProgress,
    exportBackupJson,
    showToast,
  } = useApp();

  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [pastedJson, setPastedJson] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<ValidationPreview | null>(null);
  const [confirmAction, setConfirmAction] = useState<'custom' | 'progress' | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const dragCounterRef = useRef(0);

  useEffect(() => {
    if (preview) {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [preview]);

  useEffect(() => {
    if (!confirmAction) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmAction(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmAction]);

  const isProgressPristine =
    progress.xp === 0 &&
    progress.completedLessonIds.length === 0 &&
    progress.masteredFlashcardIds.length === 0 &&
    progress.examHistory.length === 0 &&
    Object.keys(progress.mistakes).length === 0;

  // Re-compute custom data stats whenever `data` changes
  const customCounts = useMemo(() => {
    const custom = getCustomData();
    const lessons = custom.lessons?.length ?? 0;
    const cheatSheets = custom.cheatSheets?.length ?? 0;
    const flashcards = custom.flashcards?.length ?? 0;
    const questions = custom.questions?.length ?? 0;
    return {
      lessons,
      cheatSheets,
      flashcards,
      questions,
      total: lessons + cheatSheets + flashcards + questions,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const stageJsonForValidation = (raw: string, sourceLabel: string) => {
    const result = validateImportPayload(
      raw,
      sourceLabel,
      new Set(data.chapters.map((c) => c.id))
    );
    if (!result.ok || !result.preview) {
      setPreview(null);
      setValidationErrors(result.errors);
      return;
    }
    setValidationErrors([]);
    setPreview(result.preview);
  };

  const handleReadFile = (file: File | undefined | null, fallbackLabel = 'Tệp JSON') => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setPreview(null);
      setValidationErrors(['Vui lòng chọn tệp có định dạng .json.']);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      stageJsonForValidation(content, file.name || fallbackLabel);
    };
    reader.onerror = () => {
      setPreview(null);
      setValidationErrors(['Không thể đọc tệp đã chọn. Vui lòng thử lại.']);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleReadFile(file);
  };

  const handleDownloadSample = () => {
    const json = JSON.stringify(SAMPLE_CUSTOM_DATA, null, 2);
    downloadJsonFile(json, 'mau-du-lieu-pldc.json');
    showToast({
      variant: 'success',
      title: 'Đã tải tệp JSON mẫu',
      description: 'Tệp mau-du-lieu-pldc.json gồm 2 câu hỏi và 2 flashcard mẫu.',
    });
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const filename = `pldc-backup-${getTodayDateString()}.json`;
    downloadJsonFile(json, filename);
    showToast({
      variant: 'success',
      title: 'Đã xuất bản sao lưu',
      description: `Lưu thành công tệp ${filename}.`,
    });
  };

  const handleConfirmImport = () => {
    if (!preview) return;
    const res = importCustomData(preview.rawJson);
    if (!res.ok) {
      setValidationErrors([res.message]);
      showToast({
        variant: 'info',
        title: 'Import chưa thành công',
        description: res.message,
      });
      return;
    }
    showToast({
      variant: 'success',
      title: 'Import dữ liệu thành công',
      description: res.message,
    });
    setPreview(null);
    setValidationErrors([]);
    setPastedJson('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (backupFileInputRef.current) backupFileInputRef.current.value = '';
  };

  const handleClearStaged = () => {
    setPreview(null);
    setValidationErrors([]);
    setPastedJson('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (backupFileInputRef.current) backupFileInputRef.current.value = '';
  };

  const handleConfirmDangerAction = () => {
    if (confirmAction === 'custom') {
      resetCustomData();
      showToast({
        variant: 'success',
        title: 'Đã xóa dữ liệu tùy chỉnh',
        description: 'Ứng dụng đã quay về sử dụng bộ dữ liệu gốc mặc định.',
      });
    } else if (confirmAction === 'progress') {
      resetProgress();
      showToast({
        variant: 'success',
        title: 'Đã đặt lại tiến độ học',
        description: 'XP, Streak, bài đã học, flashcard, sổ câu sai và lịch sử thi đã được xóa.',
      });
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              Quản lý &amp; Sao lưu Dữ liệu
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Nạp thêm câu hỏi, flashcard, bài học từ tệp JSON cá nhân hoặc sao lưu toàn bộ tiến độ
              học tập.
            </p>
          </div>
        </div>

        <Badge variant={customCounts.total > 0 ? 'violet' : 'default'} size="md" className="self-start">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {customCounts.total > 0
              ? `Đang có ${customCounts.total} mục tùy chỉnh`
              : 'Đang dùng dữ liệu gốc'}
          </span>
        </Badge>
      </div>

      {/* Current Data Overview Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
            <span>Bài lý thuyết</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {data.lessons.length}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {customCounts.lessons > 0 ? `+${customCounts.lessons} tùy chỉnh` : 'Dữ liệu mặc định'}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-violet-500" />
            <span>Mốc số &amp; công thức</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {data.cheatSheets.length}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {customCounts.cheatSheets > 0
              ? `+${customCounts.cheatSheets} tùy chỉnh`
              : 'Dữ liệu mặc định'}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <FileJson className="h-3.5 w-3.5 text-emerald-500" />
            <span>Flashcard</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {data.flashcards.length}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {customCounts.flashcards > 0
              ? `+${customCounts.flashcards} tùy chỉnh`
              : 'Dữ liệu mặc định'}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
            <span>Câu hỏi trắc nghiệm</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {data.questions.length}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {customCounts.questions > 0
              ? `+${customCounts.questions} tùy chỉnh`
              : 'Dữ liệu mặc định'}
          </div>
        </Card>
      </div>

      {/* Section 1: Import Custom Data */}
      <Card padding="md" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Nạp thêm ngân hàng dữ liệu (JSON)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Hỗ trợ thêm/cập nhật theo <code>id</code> đối với câu hỏi, flashcard, bài học và mốc
              số.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadSample}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Tải file JSON mẫu
          </Button>
        </div>

        {/* Input Mode Switcher */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-800/70">
          <button
            type="button"
            onClick={() => setInputMode('file')}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              inputMode === 'file'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            ].join(' ')}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Tải tệp .json</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              inputMode === 'paste'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            ].join(' ')}
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>Dán JSON trực tiếp</span>
          </button>
        </div>

        {inputMode === 'file' ? (
          <div
            onDragEnter={(e) => {
              e.preventDefault();
              dragCounterRef.current += 1;
              setIsDragging(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => {
              dragCounterRef.current -= 1;
              if (dragCounterRef.current <= 0) {
                dragCounterRef.current = 0;
                setIsDragging(false);
              }
            }}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={[
              'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
              isDragging
                ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/20',
            ].join(' ')}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Kéo thả tệp JSON vào đây hoặc bấm để chọn tệp
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Chỉ chấp nhận định dạng <code>.json</code> theo cấu trúc CustomDataBundle hoặc bản sao
              lưu
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                handleReadFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              value={pastedJson}
              onChange={(e) => {
                setPastedJson(e.target.value);
                setPreview(null);
                setValidationErrors([]);
              }}
              rows={7}
              placeholder='{\n  "questions": [ ... ],\n  "flashcards": [ ... ]\n}'
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => stageJsonForValidation(pastedJson, 'JSON dán trực tiếp')}
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
              >
                Kiểm tra &amp; Xem trước
              </Button>
              {(pastedJson || preview || validationErrors.length > 0) && (
                <Button variant="ghost" size="sm" onClick={handleClearStaged}>
                  Xóa nội dung
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 dark:border-rose-900/70 dark:bg-rose-950/35">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-200">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Dữ liệu chưa hợp lệ ({validationErrors.length} lỗi)</span>
              </div>
              <button
                type="button"
                onClick={() => setValidationErrors([])}
                aria-label="Đóng danh sách lỗi"
                className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs text-rose-700 dark:text-rose-300">
              {validationErrors.slice(0, 12).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
              {validationErrors.length > 12 && (
                <li className="font-semibold">
                  ...và {validationErrors.length - 12} lỗi khác. Vui lòng kiểm tra lại cấu trúc tệp
                  JSON mẫu.
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Validation Preview Summary */}
        {preview && (
          <div
            ref={previewRef}
            className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Kiểm tra hợp lệ — Sẵn sàng nhập dữ liệu</span>
              </div>
              <Badge variant="success" size="sm">
                {preview.sourceLabel}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-200/70 bg-white/90 px-3 py-2 text-xs dark:border-emerald-800/50 dark:bg-slate-900/70">
                <div className="text-slate-500 dark:text-slate-400">Câu hỏi</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {preview.counts.questions}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200/70 bg-white/90 px-3 py-2 text-xs dark:border-emerald-800/50 dark:bg-slate-900/70">
                <div className="text-slate-500 dark:text-slate-400">Flashcard</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {preview.counts.flashcards}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200/70 bg-white/90 px-3 py-2 text-xs dark:border-emerald-800/50 dark:bg-slate-900/70">
                <div className="text-slate-500 dark:text-slate-400">Bài học</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {preview.counts.lessons}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200/70 bg-white/90 px-3 py-2 text-xs dark:border-emerald-800/50 dark:bg-slate-900/70">
                <div className="text-slate-500 dark:text-slate-400">Mốc số</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {preview.counts.cheatSheets}
                </div>
              </div>
            </div>

            {preview.hasProgressBackup && (
              <p className="rounded-xl border border-indigo-200/70 bg-indigo-50/80 px-3 py-2 text-xs text-indigo-800 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-200">
                Phát hiện <strong>tiến độ học (progress)</strong> trong bản sao lưu: bấm Xác nhận
                Import sẽ <strong>thay thế toàn bộ tiến độ hiện tại</strong> bằng tiến độ trong
                tệp. Dữ liệu tùy chỉnh được <strong>gộp/cập nhật theo <code>id</code></strong>{' '}
                (mục trùng <code>id</code> với dữ liệu gốc sẽ ghi đè mục gốc; mục cũ không có
                trong tệp vẫn được giữ).
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                onClick={handleConfirmImport}
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
              >
                Xác nhận Import
              </Button>
              <Button variant="outline" onClick={handleClearStaged}>
                Hủy
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Section 2: Backup & Restore */}
      <Card padding="md" className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Sao lưu &amp; Khôi phục
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tiến độ hiện tại: <strong>Cấp {progress.level}</strong> •{' '}
            <strong>{progress.xp} XP</strong> •{' '}
            <strong>{progress.completedLessonIds.length} bài hoàn thành</strong> •{' '}
            <strong>{progress.examHistory.length} lần thi thử</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            onClick={handleExportBackup}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Xuất bản sao lưu toàn bộ (JSON)
          </Button>
          <Button
            variant="outline"
            onClick={() => backupFileInputRef.current?.click()}
            leftIcon={<Upload className="h-4 w-4" />}
          >
            Khôi phục từ bản sao lưu
          </Button>
          <input
            ref={backupFileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              handleReadFile(e.target.files?.[0], 'Bản sao lưu JSON');
              e.target.value = '';
            }}
          />
        </div>
      </Card>

      {/* Section 3: Danger Zone */}
      <Card
        padding="md"
        className="space-y-4 border-rose-200/90 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20"
      >
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">
              Khu vực nguy hiểm
            </h2>
            <p className="mt-0.5 text-xs text-rose-700/90 dark:text-rose-300/90">
              Các thao tác dưới đây không thể hoàn tác. Nên xuất bản sao lưu JSON trước khi thực
              hiện.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200/80 bg-white p-4 dark:border-rose-900/50 dark:bg-slate-900/70">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Xóa dữ liệu đã import
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Xóa toàn bộ {customCounts.total} mục tùy chỉnh và quay về dùng dữ liệu gốc mặc định.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={customCounts.total === 0}
              onClick={() => setConfirmAction('custom')}
              leftIcon={<Trash2 className="h-4 w-4 text-rose-500" />}
              className="self-start border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-800/70 dark:text-rose-300 dark:hover:bg-rose-950/50"
            >
              Xóa dữ liệu đã import
            </Button>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200/80 bg-white p-4 dark:border-rose-900/50 dark:bg-slate-900/70">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Đặt lại toàn bộ tiến độ học
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Xóa sạch XP, Level, Streak, bài đã học, flashcard đã thuộc, sổ câu sai và lịch sử
                thi.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              disabled={isProgressPristine}
              onClick={() => setConfirmAction('progress')}
              leftIcon={<RotateCcw className="h-4 w-4" />}
              className="self-start"
            >
              Đặt lại toàn bộ tiến độ học
            </Button>
          </div>
        </div>
      </Card>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmAction(null)}
        >
          <Card
            padding="md"
            className="w-full max-w-md space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {confirmAction === 'custom'
                    ? 'Xác nhận xóa dữ liệu đã import?'
                    : 'Xác nhận đặt lại toàn bộ tiến độ học?'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {confirmAction === 'custom'
                    ? `Toàn bộ ${customCounts.total} mục câu hỏi, flashcard, bài học và mốc số tùy chỉnh sẽ bị xóa vĩnh viễn. Tiến độ học vẫn được giữ nguyên.`
                    : 'Mọi XP, Streak, huy hiệu, bài lý thuyết hoàn thành, flashcard đã thuộc, sổ câu sai và lịch sử thi thử sẽ bị đặt về 0. Hành động này không thể hoàn tác.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmAction(null)}>
                Hủy
              </Button>
              <Button variant="danger" size="sm" onClick={handleConfirmDangerAction}>
                {confirmAction === 'custom' ? 'Xác nhận xóa' : 'Xác nhận đặt lại'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
