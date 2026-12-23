import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as storageService from '@/services/storageService';
import {
  DATA_UPDATED_EVENT,
  ImportResult,
  PROGRESS_UPDATED_EVENT,
} from '@/services/storageService';
import { AppDataBundle, BadgeDefinition, ExamResult, UserProgress } from '@/types';

export interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  variant: 'badge' | 'info' | 'success';
}

export interface AppContextValue {
  data: AppDataBundle;
  progress: UserProgress;
  mistakeCount: number;
  theme: 'light' | 'dark';
  toasts: ToastNotification[];
  toggleTheme: () => void;
  showToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
  refreshAll: () => void;
  recordStudyActivity: (xpGain: number) => BadgeDefinition[];
  markLessonCompleted: (lessonId: string) => BadgeDefinition[];
  toggleFlashcardMastered: (cardId: string, mastered: boolean) => BadgeDefinition[];
  recordQuestionAnswer: (
    questionId: string,
    chapterId: string,
    isCorrect: boolean,
  ) => BadgeDefinition[];
  removeMistake: (questionId: string) => BadgeDefinition[];
  saveExamResult: (result: ExamResult) => BadgeDefinition[];
  resetProgress: () => void;
  importCustomData: (json: string) => ImportResult;
  resetCustomData: () => void;
  exportBackupJson: () => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppDataBundle>(() => storageService.getAllData());
  const [progress, setProgress] = useState<UserProgress>(() => storageService.getProgress());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storageService.getTheme());
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast],
  );

  const notifyNewBadges = useCallback(
    (badges: BadgeDefinition[]) => {
      for (const badge of badges) {
        showToast({
          variant: 'badge',
          title: `Mở khóa huy hiệu: ${badge.title}`,
          description: badge.description,
        });
      }
    },
    [showToast],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleProgressUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{
        progress?: UserProgress;
        newlyUnlockedBadges?: BadgeDefinition[];
      }>;
      if (customEvent.detail?.progress) {
        setProgress(customEvent.detail.progress);
      } else {
        setProgress(storageService.getProgress());
      }
      if (customEvent.detail?.newlyUnlockedBadges?.length) {
        notifyNewBadges(customEvent.detail.newlyUnlockedBadges);
      }
    };

    const handleDataUpdated = () => {
      setData(storageService.getAllData());
    };

    window.addEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);
    window.addEventListener(DATA_UPDATED_EVENT, handleDataUpdated);

    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);
      window.removeEventListener(DATA_UPDATED_EVENT, handleDataUpdated);
    };
  }, [notifyNewBadges]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const refreshAll = useCallback(() => {
    setData(storageService.getAllData());
    setProgress(storageService.getProgress());
  }, []);

  const recordStudyActivity = useCallback((xpGain: number) => {
    const res = storageService.recordStudyActivity(xpGain);
    return res.newlyUnlockedBadges;
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    const res = storageService.markLessonCompleted(lessonId);
    return res.newlyUnlockedBadges;
  }, []);

  const toggleFlashcardMastered = useCallback((cardId: string, mastered: boolean) => {
    const res = storageService.toggleFlashcardMastered(cardId, mastered);
    return res.newlyUnlockedBadges;
  }, []);

  const recordQuestionAnswer = useCallback(
    (questionId: string, chapterId: string, isCorrect: boolean) => {
      const res = storageService.recordQuestionAnswer(questionId, chapterId, isCorrect);
      return res.newlyUnlockedBadges;
    },
    [],
  );

  const removeMistake = useCallback((questionId: string) => {
    const res = storageService.removeMistake(questionId);
    return res.newlyUnlockedBadges;
  }, []);

  const saveExamResult = useCallback((result: ExamResult) => {
    const res = storageService.saveExamResult(result);
    return res.newlyUnlockedBadges;
  }, []);

  const resetProgress = useCallback(() => {
    storageService.resetProgress();
  }, []);

  const importCustomData = useCallback((json: string) => {
    return storageService.importCustomData(json);
  }, []);

  const resetCustomData = useCallback(() => {
    storageService.resetCustomData();
  }, []);

  const exportBackupJson = useCallback(() => {
    return storageService.exportBackupJson();
  }, []);

  const mistakeCount = Object.keys(progress.mistakes).length;

  return (
    <AppContext.Provider
      value={{
        data,
        progress,
        mistakeCount,
        theme,
        toasts,
        toggleTheme,
        showToast,
        dismissToast,
        refreshAll,
        recordStudyActivity,
        markLessonCompleted,
        toggleFlashcardMastered,
        recordQuestionAnswer,
        removeMistake,
        saveExamResult,
        resetProgress,
        importCustomData,
        resetCustomData,
        exportBackupJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp phải được sử dụng bên trong AppProvider');
  }
  return ctx;
}
