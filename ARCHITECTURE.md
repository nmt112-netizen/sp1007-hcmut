# ARCHITECTURE — Ôn tập Pháp Luật Đại Cương

Tài liệu kiến trúc chuẩn hóa dùng để bàn giao giữa 6 phiên làm việc độc lập (**Gói 0 → Gói 5**). Mọi phiên sau phải tuân thủ hợp đồng dữ liệu, chữ ký API và quy tắc phạm vi dưới đây.

---

## 1. Cấu trúc thư mục (`feature-based`)

```text
.
├── index.html                        # Google Fonts (Be Vietnam Pro + Inter), root mounting
├── package.json                      # React 18, TS, Vite 6, Tailwind 3, react-router-dom 7, lucide-react
├── tailwind.config.js                # darkMode: 'class', fontFamily, custom brand colors
├── tsconfig.app.json                 # Strict TS + path alias `@/*` -> `src/*`
├── ARCHITECTURE.md                   # Tài liệu kiến trúc & quy ước bàn giao
├── PROGRESS.md                       # Checklist tiến độ 6 gói
└── src/
    ├── App.tsx                       # BrowserRouter + Routes bọc trong AppProvider
    ├── main.tsx                      # React entry point
    ├── index.css                     # Tailwind directives + scrollbar styling
    ├── types/
    │   └── index.ts                  # Toàn bộ TypeScript interfaces/types dùng chung
    ├── data/
    │   └── seedData.ts               # Dữ liệu mẫu chuẩn (6 chương, 12 bài, 20 mốc số, 30 thẻ, 48 câu, 6 huy hiệu)
    ├── services/
    │   └── storageService.ts         # Tầng đọc/ghi localStorage + XP, Level, Streak, Badge, Merge/Import/Export
    ├── context/
    │   └── AppContext.tsx            # React Context + đồng bộ Custom Events + Toast mở khóa Huy hiệu
    ├── components/
    │   ├── layout/
    │   │   ├── navConfig.ts          # Danh sách route & metadata điều hướng dùng chung
    │   │   ├── AppLayout.tsx         # Khung trang chính (Sidebar + TopHeader + Outlet + BottomNav + Toast)
    │   │   ├── Sidebar.tsx           # Sidebar cố định trên desktop (kèm badge số câu sai & XP progress)
    │   │   ├── BottomNav.tsx         # Thanh điều hướng 5 mục chính + menu "Thêm" trên mobile
    │   │   ├── TopHeader.tsx         # Tìm kiếm nhanh (Ctrl+K), Streak, Level/XP, Dark/Light toggle
    │   │   └── index.ts
    │   └── ui/
    │       ├── Card.tsx
    │       ├── Badge.tsx
    │       ├── Button.tsx
    │       ├── ProgressBar.tsx
    │       ├── EmptyState.tsx
    │       ├── ModulePlaceholder.tsx # Component placeholder dùng chung ở Gói 0
    │       └── index.ts
    └── features/
        ├── dashboard/DashboardPage.tsx       # Route `/` (Gói 5)
        ├── theory/TheoryPage.tsx             # Route `/theory` (Gói 1)
        ├── flashcards/FlashcardsPage.tsx     # Route `/flashcards` (Gói 2)
        ├── practice/PracticePage.tsx         # Route `/practice` (Gói 3)
        ├── mistakes/MistakesPage.tsx         # Route `/mistakes` (Gói 3)
        ├── exam/ExamPage.tsx                 # Route `/exam` (Gói 4)
        └── data-manager/DataManagerPage.tsx  # Route `/data` (Gói 5)
```

---

## 2. Danh sách Route

Tất cả route đều render bên trong `AppLayout` (`src/App.tsx`):

| Đường dẫn | Tên hiển thị | File trang chính | Gói triển khai chi tiết | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Tổng quan | `src/features/dashboard/DashboardPage.tsx` | **Gói 5** | Thống kê tiến độ, huy hiệu, gợi ý ôn tập |
| `/theory` | Lý thuyết | `src/features/theory/TheoryPage.tsx` | **Gói 1** | Bài giảng 6 chương + tab Mốc số cấp tốc |
| `/flashcards` | Flashcard | `src/features/flashcards/FlashcardsPage.tsx` | **Gói 2** | Thẻ lật 2 mặt, lọc chương, đánh dấu đã thuộc |
| `/practice` | Luyện tập | `src/features/practice/PracticePage.tsx` | **Gói 3** | Trắc nghiệm theo chương/độ khó, giải thích ngay |
| `/mistakes` | Sổ câu sai | `src/features/mistakes/MistakesPage.tsx` | **Gói 3** | Danh sách câu sai (badge đếm trên Sidebar/Menu) & ôn lại |
| `/exam` | Thi thử | `src/features/exam/ExamPage.tsx` | **Gói 4** | Thi thử 40 câu / 20 câu, timer, chấm điểm thang 10 |
| `/data` | Dữ liệu | `src/features/data-manager/DataManagerPage.tsx` | **Gói 5** | Import/Export JSON, Reset dữ liệu & tiến độ |
| `*` | Fallback | `Navigate to="/"` | Gói 0 | Chuyển hướng về trang Tổng quan |

---

## 3. API tầng lưu trữ (`src/services/storageService.ts`) & `AppContext` (`src/context/AppContext.tsx`)

### 3.1. Khóa `localStorage` & Custom Events
- `pldc_user_progress_v1`: Lưu `UserProgress`
- `pldc_custom_data_v1`: Lưu `CustomDataBundle`
- `pldc_meta_v1`: Lưu metadata nội bộ (`{ cleanedMistakesCount: number }`) để tính huy hiệu `mistake_cleaner`
- `pldc_theme_v1`: Lưu `'light' | 'dark'`
- Custom Events trên `window`:
  - `PROGRESS_UPDATED_EVENT` (`'pldc:progress-updated'`): Phát mỗi khi tiến độ/XP/Streak/Huy hiệu thay đổi
  - `DATA_UPDATED_EVENT` (`'pldc:data-updated'`): Phát mỗi khi import/reset dữ liệu tùy chỉnh

### 3.2. Các hàm trong `src/services/storageService.ts`

```ts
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

createDefaultProgress(): UserProgress
getCustomData(): CustomDataBundle
getAllData(): AppDataBundle
getProgress(): UserProgress
saveProgress(progress: UserProgress): void
resetProgress(): UserProgress

recordStudyActivity(xpGain: number): ActivityUpdateResult
// Cộng XP, tính level = Math.floor(xp / 100) + 1, cập nhật Streak theo ngày local (YYYY-MM-DD),
// kiểm tra và trả về danh sách BadgeDefinition mới mở khóa.

markLessonCompleted(lessonId: string): ActivityUpdateResult
// Đánh dấu hoàn thành bài lý thuyết (+20 XP nếu là lần đầu).

toggleFlashcardMastered(cardId: string, mastered: boolean): ActivityUpdateResult
// Cập nhật trạng thái thuộc flashcard (+5 XP khi đánh dấu thuộc lần đầu).

recordQuestionAnswer(questionId: string, chapterId: string, isCorrect: boolean): ActivityUpdateResult
// Cập nhật questionStats + chapterStats; nếu sai -> thêm/tăng wrongCount trong mistakes;
// nếu đúng -> tăng consecutiveCorrect nếu câu đó đang nằm trong mistakes; cộng 10 XP (đúng) hoặc 2 XP (sai).

removeMistake(questionId: string): ActivityUpdateResult
// Xóa câu hỏi khỏi mistakes, tăng bộ đếm đã dọn câu sai và kiểm tra huy hiệu mistake_cleaner.

saveExamResult(result: ExamResult): ActivityUpdateResult
// Lưu kết quả vào examHistory (mới nhất lên đầu), cộng XP theo số câu đúng (tối thiểu 15 XP),
// kiểm tra huy hiệu exam_pro_8 (khi score >= 8).

exportBackupJson(): string
// Xuất JSON gồm version, exportedAt, progress, customData.

importCustomData(json: string): ImportResult
// Hỗ trợ nhập CustomDataBundle hoặc BackupPayload, merge theo id vào customData hiện tại.

resetCustomData(): void
// Xóa toàn bộ dữ liệu tùy chỉnh, quay về dùng thuần SEED_DATA.

getTheme(): 'light' | 'dark'
saveTheme(theme: 'light' | 'dark'): void
```

### 3.3. Hook `useApp()` trong `src/context/AppContext.tsx`

Mọi trang con nên gọi `const { ... } = useApp()` để tự động đồng bộ state với `TopHeader`, `Sidebar` và hiển thị Toast huy hiệu:

```ts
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
  recordQuestionAnswer: (questionId: string, chapterId: string, isCorrect: boolean) => BadgeDefinition[];
  removeMistake: (questionId: string) => BadgeDefinition[];
  saveExamResult: (result: ExamResult) => BadgeDefinition[];
  resetProgress: () => void;
  importCustomData: (json: string) => ImportResult;
  resetCustomData: () => void;
  exportBackupJson: () => string;
}
```

---

## 4. Quy ước Styling Tailwind

- **Font chữ**: `'Be Vietnam Pro', 'Inter', system-ui, sans-serif` (cấu hình trong `tailwind.config.js` và `index.html`).
- **Dark Mode**: Sử dụng chiến lược `darkMode: 'class'` (gắn class `.dark` lên `<html>` qua `AppContext`). Mọi component mới PHẢI khai báo đầy đủ cặp màu `light` và `dark:`.
- **Bảng màu chủ đạo**:
  - **Primary**: `indigo-600` / `indigo-500` kết hợp gradient `from-indigo-600 to-violet-600`
  - **Secondary / Accent**: `violet-600` / `violet-500`
  - **Streak / Cảnh báo nhẹ**: `amber-500` (`bg-amber-50`, `dark:bg-amber-950/50`)
  - **Hoàn thành / Đúng**: `emerald-500` (`bg-emerald-50`, `dark:bg-emerald-950/50`)
  - **Sai / Nguy hiểm**: `rose-500` (`bg-rose-50`, `dark:bg-rose-950/50`)
  - **Nền trang**: `bg-slate-50 dark:bg-slate-950`
  - **Nền Card**: `bg-white dark:bg-slate-900` với viền `border-slate-200/80 dark:border-slate-800`
- **Bo góc & Đổ bóng**:
  - Card / Panel: `rounded-2xl shadow-soft`
  - Button / Input / Nav item: `rounded-xl`
  - Badge / Tag: `rounded-full`
- **Responsive**:
  - Mobile-first; breakpoint `md` (`768px`) chuyển đổi giữa `BottomNav` (mobile) và `Sidebar` cố định trái `w-64` (desktop).
  - Không dùng CSS cố định chiều rộng gây tràn ngang trên màn hình `375px`.

---

## 5. Quy tắc phạm vi & Cấm sửa file ngoài phạm vi gói

Để tránh xung đột giữa 6 phiên phát triển độc lập, mỗi gói CHỈ được phép tạo/chỉnh sửa các file thuộc phạm vi của gói đó:

| Gói | Phạm vi được phép sửa | Cấm sửa (trừ khi có yêu cầu nâng cấp hợp đồng rõ ràng) |
| :--- | :--- | :--- |
| **Gói 0** | Khung dự án, `types`, `seedData`, `storageService`, `AppContext`, `components/layout`, `components/ui`, Placeholder pages, `ARCHITECTURE.md`, `PROGRESS.md` | Không viết logic nghiệp vụ chi tiết bên trong các feature pages |
| **Gói 1** | `src/features/theory/*` (có thể tách component con trong thư mục này) | Không sửa `types/index.ts`, `storageService.ts`, `Sidebar`, `BottomNav`, các `features/*` khác |
| **Gói 2** | `src/features/flashcards/*` | Không sửa `types/index.ts`, `storageService.ts`, `AppLayout`, các `features/*` khác |
| **Gói 3** | `src/features/practice/*`, `src/features/mistakes/*` | Không sửa `types/index.ts`, `storageService.ts`, `Sidebar`, các `features/*` khác |
| **Gói 4** | `src/features/exam/*` | Không sửa `types/index.ts`, `storageService.ts`, `TopHeader`, các `features/*` khác |
| **Gói 5** | `src/features/dashboard/*`, `src/features/data-manager/*`, kích hoạt tìm kiếm nhanh `Ctrl + K` trong `TopHeader.tsx` (hoặc modal tìm kiếm dùng chung) | Không thay đổi cấu trúc dữ liệu `UserProgress` / `CustomDataBundle` đã chốt |

- **Cập nhật tài liệu**: Sau khi hoàn thành mỗi gói, chỉ cập nhật trạng thái checklist tương ứng trong `PROGRESS.md`.
- **Tái sử dụng UI**: Ưu tiên dùng `Card`, `Badge`, `Button`, `ProgressBar`, `EmptyState` từ `@/components/ui` để giữ giao diện đồng nhất.
