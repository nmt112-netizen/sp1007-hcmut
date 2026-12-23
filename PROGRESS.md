# PROGRESS — Lộ trình phát triển 6 gói

Dự án: **Web ôn tập môn "Pháp luật đại cương"** (React + TypeScript + Vite + Tailwind CSS).

---

## Tổng quan 6 gói làm việc

- [x] **Gói 0 — Khung xương, Hợp đồng dữ liệu, Seed Data & App Shell**
  - [x] Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS + `react-router-dom` + `lucide-react`
  - [x] Định nghĩa đầy đủ interfaces & types trong `src/types/index.ts`
  - [x] Xây dựng bộ dữ liệu mẫu chuẩn giáo trình Việt Nam trong `src/data/seedData.ts` (6 chương, 12 bài lý thuyết, 20 mốc số cấp tốc đủ 5 nhóm, 30 flashcard, 48 câu trắc nghiệm kèm giải thích & căn cứ pháp lý, 6 huy hiệu)
  - [x] Xây dựng tầng lưu trữ `src/services/storageService.ts` (XP, Level, Streak, Huy hiệu, Sổ câu sai, Import/Export JSON)
  - [x] Xây dựng `src/context/AppContext.tsx` (đồng bộ Header tức thì + Toast mở khóa Huy hiệu)
  - [x] Xây dựng `src/components/ui/*` (`Card`, `Badge`, `Button`, `ProgressBar`, `EmptyState`)
  - [x] Xây dựng `src/components/layout/*` (`AppLayout`, `Sidebar`, `BottomNav`, `TopHeader` hỗ trợ Light/Dark Mode & placeholder `Ctrl + K`)
  - [x] Tạo các trang Placeholder cho toàn bộ route (`/`, `/theory`, `/flashcards`, `/practice`, `/mistakes`, `/exam`, `/data`)
  - [x] Tạo tài liệu bàn giao `ARCHITECTURE.md` và `PROGRESS.md`

- [x] **Gói 1 — Phân hệ Lý thuyết & Mốc số cấp tốc (`/theory`)**
  - [x] Danh sách & bộ lọc bài học theo 6 chương (đồng bộ URL query param `?tab=cheatsheet`, `?chapter=...&lesson=...`, kèm ngăn kéo mobile)
  - [x] Giao diện đọc bài chi tiết (`keyPoints`, cảnh báo bẫy đề `commonTrap`, điều hướng Bài trước / Bài tiếp & liên kết nhanh Flashcard/Luyện tập)
  - [x] Nút đánh dấu hoàn thành bài học (+20 XP, cập nhật Streak/Huy hiệu)
  - [x] Tab Mốc số ôn cấp tốc lọc theo 5 nhóm (`age`, `hierarchy`, `inheritance`, `deadline`, `formula`), tìm kiếm không dấu & chế độ "Ẩn đáp án để tự nhẩm" (làm mờ, bấm để xem)

- [x] **Gói 2 — Phân hệ Flashcard (`/flashcards`)**
  - [x] Bộ lọc theo chương (đồng bộ URL `?chapter=...&card=...`) và trạng thái `Tất cả` / `Chưa thuộc` / `Đã thuộc` kèm số lượng & `ProgressBar`
  - [x] Thẻ lật 3D 2 mặt mượt mà kèm vuốt chạm trái/phải trên mobile (mặt trước câu hỏi + nút xem gợi ý không lật thẻ, mặt sau đáp án + căn cứ pháp lý)
  - [x] Điều hướng phím tắt (`Space`/`Enter`, `←`/`→`, `1`/`2`), xáo trộn thẻ (Fisher-Yates), đặt lại phiên học, màn hình hoàn thành & `EmptyState`, đồng bộ `toggleFlashcardMastered` (+5 XP)

- [x] **Gói 3 — Phân hệ Luyện tập & Sổ câu sai (`/practice`, `/mistakes`)**
  - [x] Cấu hình phiên luyện tập (chọn đơn/đa chương, độ khó, số câu 10/20/Tất cả, bật/tắt xáo trộn đáp án A–D, hỗ trợ URL `?chapter=...&question=...`)
  - [x] Component `QuizRunner` tái sử dụng: ánh xạ chính xác `originalIndex` khi xáo trộn, phím tắt `1–4`/`A–D`/`Enter`, chấm ngay kèm giải thích & căn cứ pháp lý, đồng bộ `recordQuestionAnswer` (+10/+2 XP)
  - [x] Sổ câu sai (`/mistakes` -> `src/features/practice/MistakesPage.tsx`): lọc theo chương, sắp xếp (sai nhiều nhất / mới sai), mở xem đáp án & giải thích, nút "Đánh dấu đã hiểu", chế độ "Ôn tập diệt câu sai" (kèm nút "Xóa khỏi sổ sai") và `EmptyState` tích cực

- [x] **Gói 4 — Phân hệ Thi thử mô phỏng (`/exam`)**
  - [x] Hai chế độ thi: Chuẩn (40 câu / 45 phút) và Nhanh (20 câu / 20 phút) chọn câu cân bằng round-robin giữa 6 chương, xáo trộn đáp án bảo toàn `originalIndex`, kèm lịch sử thi gần đây & nút `Xem chi tiết`
  - [x] Đồng hồ đếm ngược `MM:SS` (đỏ & nhấp nháy < 5 phút, tự động nộp khi hết giờ), bản đồ lưới câu hỏi 4 trạng thái (ngăn kéo trên mobile), gắn cờ xem lại, cảnh báo `beforeunload`, modal xác nhận thoát & nộp bài
  - [x] Trang kết quả thang điểm 10 (kèm xếp loại `Xuất sắc`/`Khá`/`Đạt`/`Cần ôn thêm`), phân tích theo chương (gợi ý ôn lại chương < 50%), lọc xem chi tiết (`Tất cả`/`Chỉ xem câu sai`/`Câu đã gắn cờ`), lưu lịch sử thi & tự động lưu câu sai vào Sổ tay

- [x] **Gói 5 — Tổng quan Dashboard, Quản lý Dữ liệu & Tìm kiếm nhanh (`/`, `/data`, `Ctrl + K`)**
  - [x] Dashboard tổng quan: banner Gamification (Level, thanh XP, Streak), 4 thẻ KPI, biểu đồ tỉ lệ đúng 6 chương & gợi ý "Điểm yếu cần ưu tiên ôn ngay", biểu đồ xu hướng 8 lượt thi gần nhất, tủ 6 huy hiệu
  - [x] Quản lý dữ liệu (`/data`): tải file JSON mẫu, kéo thả/tải lên/dán JSON, kiểm tra cấu trúc chặt chẽ & xem trước số lượng trước khi Import, xuất/khôi phục backup JSON, khu vực nguy hiểm kèm modal xác nhận
  - [x] Kích hoạt hộp thoại tìm kiếm nhanh toàn cục `GlobalSearchModal` (`Ctrl + K` / `Cmd + K`) trên `TopHeader`: tìm không dấu trên 4 nguồn (Lý thuyết, Mốc số, Flashcard, Câu hỏi) kèm điều hướng bàn phím `↑`/`↓`/`Enter`/`Esc`
  - [x] Kiểm thử tích hợp & hardening cuối Gói 5:
    - Dashboard: Level tự suy từ XP và Streak hiệu lực theo ngày (chuẩn hóa tại `storageService.getProgress` để Header/Sidebar/Dashboard nhất quán), thẻ ưu tiên chọn chương điểm yếu <80% → chương chưa luyện → chương thấp nhất cần giữ phong độ, lịch sử thi sắp xếp theo `createdAt`, bổ sung màu huy hiệu `orange`, sửa nhãn KPI "Sổ câu sai" và các `<Link>` lồng `<button>`
    - Tìm kiếm: gộp khoảng trắng thừa + khớp theo từng token (như "ke thua"), tìm thêm theo tên chương, `role=combobox/listbox/option` + `aria-activedescendant`, focus trap bằng Tab + khôi phục focus khi đóng, listener phím ở capture-phase để không lội xuống QuizRunner/Flashcards, nhãn "⌘ K" trên macOS, nonce `&open=` để chọn lại cùng thẻ/câu khi đã ở trang đích
    - Dữ liệu: validate thêm từng `lessons[].sections[]` (`heading`/`content`/`keyPoints`), `chapterId` phải tồn tại trong 6 chương, trùng `id` trong payload, kiểu các trường tùy chọn và toàn bộ `progress` trong bản sao lưu; sửa preview bị stale khi sửa nội dung dán, reset file input sau khi đọc, chống nhấp nháy kéo-thả bằng drag counter, cuộn tới preview khi khôi phục, `Esc` đóng modal xác nhận, nút đặt lại tiến độ bị khóa khi tiến độ đang mặc định, mô tả đúng hành vi thay-thế-progress/gộp-theo-`id`
    - Đã kiểm thử trên trình duyệt thật: Dashboard trạng thái mới & dữ liệu seeded (XP lệch Level, Streak cũ, thi không đúng thứ tự), `Ctrl+K` tìm "thua ke" → đúng bài Thừa kế, `↑`/`↓`/`Enter`/`Esc`, Import JSON sai (7 lỗi) & hợp lệ (preview + toast + lưu trữ), Dark Mode, iframe 375px không tràn ngang và hiện BottomNav
    - Route được lazy-load (`React.lazy` trong `App.tsx`): `npm run build` sạch lỗi TypeScript, hết cảnh báo chunk >500 kB (main chunk còn 315 kB, mỗi trang một chunk riêng)
