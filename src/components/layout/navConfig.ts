import {
  AlertCircle,
  BookOpen,
  Database,
  Dumbbell,
  FileCheck2,
  Layers,
  LayoutDashboard,
  LucideIcon,
} from 'lucide-react';

export interface NavItemConfig {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  showMistakeBadge?: boolean;
  /** True nếu hiển thị trực tiếp trên Mobile BottomNav (5 mục chính) */
  primaryMobile?: boolean;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    to: '/',
    label: 'Tổng quan',
    shortLabel: 'Tổng quan',
    icon: LayoutDashboard,
    primaryMobile: true,
  },
  {
    to: '/theory',
    label: 'Lý thuyết',
    shortLabel: 'Lý thuyết',
    icon: BookOpen,
    primaryMobile: true,
  },
  {
    to: '/flashcards',
    label: 'Flashcard',
    shortLabel: 'Thẻ nhớ',
    icon: Layers,
    primaryMobile: true,
  },
  {
    to: '/practice',
    label: 'Luyện tập',
    shortLabel: 'Luyện tập',
    icon: Dumbbell,
    primaryMobile: true,
  },
  {
    to: '/mistakes',
    label: 'Sổ câu sai',
    shortLabel: 'Câu sai',
    icon: AlertCircle,
    showMistakeBadge: true,
    primaryMobile: false,
  },
  {
    to: '/exam',
    label: 'Thi thử',
    shortLabel: 'Thi thử',
    icon: FileCheck2,
    primaryMobile: true,
  },
  {
    to: '/data',
    label: 'Dữ liệu',
    shortLabel: 'Dữ liệu',
    icon: Database,
    primaryMobile: false,
  },
];
