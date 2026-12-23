# Pháp Luật Đại Cương — Ôn tập & Thi thử

Web ôn tập môn **Pháp luật đại cương** (React + TypeScript + Vite + Tailwind CSS):
lý thuyết 6 chương, mốc số cấp tốc, flashcard, luyện trắc nghiệm, sổ câu sai,
thi thử mô phỏng, Dashboard thống kê điểm yếu, tìm kiếm nhanh `Ctrl+K` và quản
lý dữ liệu Import/Export JSON. Toàn bộ tiến độ được lưu trong `localStorage`
của trình duyệt — không cần backend hay cơ sở dữ liệu.

## Yêu cầu

- **Node.js ≥ 18** (khuyến nghị LTS 20 trở lên) — kiểm tra bằng `node -v`
- **pnpm** — dự án dùng pnpm làm trình quản lý package (phiên bản được khóa trong
  trường `packageManager` của `package.json`). Cài bằng một trong các cách:
  - `npm install -g pnpm` (nếu đã có Node/npm), hoặc
  - `corepack enable` (đi kèm Node ≥ 20; pnpm sẽ tự dùng đúng bản trong `packageManager`)

## Cách chạy (môi trường phát triển)

```bash
# 1. Cài đặt dependencies (chỉ cần chạy lần đầu, hoặc khi package.json thay đổi)
pnpm install

# 2. Chạy dev server
pnpm dev
```

Sau đó mở trình duyệt tại địa chỉ Vite in ra trong terminal (mặc định):

```text
http://localhost:5173/
```

Nhấn `Ctrl+C` trong terminal để dừng server.

> Nếu cổng 5173 đã bị chiếm, Vite sẽ tự chọn cổng khác (ví dụ 5174) — hãy mở
> đúng địa chỉ được in ra. Muốn ép cổng cố định, chạy:
> `pnpm dev -- --port 3000 --strictPort`

## Các lệnh khác

Lệnh của pnpm có thể viết tắt: `pnpm build` thay cho `pnpm run build`.

| Lệnh | Tác dụng |
|---|---|
| `pnpm dev` | Chạy môi trường phát triển (hot-reload) tại `http://localhost:5173/` |
| `pnpm build` | Kiểm tra TypeScript (`tsc -b`) và build bản production vào thư mục `dist/` |
| `pnpm start` | Phục vụ bản production trong `dist/` (dùng `vite preview`), mặc định tại `http://localhost:4173/` |
| `pnpm preview` | Giống `pnpm start` — chạy thử bản production vừa build trên máy local |

Quy trình chạy production trên máy local:

```bash
pnpm build   # biên dịch ra thư mục dist/
pnpm start   # mở http://localhost:4173/
```

## Triển khai production

`pnpm build` tạo ra thư mục `dist/` chứa toàn bộ file tĩnh. Chỉ cần phục vụ
thư mục này bằng bất kỳ web server tĩnh nào (Nginx, Vercel, Netlify, hosting tĩnh...).

Ứng dụng dùng **`HashRouter`** và Vite có `base: './'` nên chạy được trên cả
hosting tĩnh không có rewrite (như GitHub Pages) mà không cần cấu hình SPA
fallback — các route có dạng `http://<domain>/#/theory`. Đổi lại, URL có dấu `#`.

### Đưa lên GitHub Pages

Dự án đã có sẵn GitHub Actions workflow `.github/workflows/deploy.yml`
(tự build bằng pnpm trên máy chủ GitHub và xuất bản thư mục `dist/`).
Các bước thực hiện một lần:

1. Tạo một repository trống trên GitHub (tên tùy ý, ví dụ `phap-luat-dai-cuong`).
2. Push mã nguồn lên (thư mục này đã có sẵn `.gitignore` để không đưa
   `node_modules/` và `dist/` lên):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

3. Vào repo trên GitHub → **Settings → Pages** → mục *Build and deployment* đặt
   **Source = GitHub Actions**.
4. Mỗi lần push lên nhánh `main`, workflow sẽ tự chạy (tab **Actions**), sau đó
   trang có tại `https://<username>.github.io/<repo>/`.

Lưu ý:

- Không cần commit thư mục `dist/` — Actions tự build từ mã nguồn khi push.
- Chỉ cần làm bước 3 một lần; các lần deploy sau chỉ việc push code mới lên `main`.
- Nếu repository là private, GitHub Pages cần gói trả phí; repository public thì miễn phí.
- Muốn quay lại URL sạch không có dấu `#` cần hosting có SPA fallback/rewrite
  (ví dụ Vercel/Netlify tự nhận diện app Vite), khi đó đổi `HashRouter` về
  `BrowserRouter` trong `src/App.tsx`.

## Dữ liệu người dùng

- Tiến độ học (XP, Streak, huy hiệu, sổ câu sai, lịch sử thi...) và giao diện
  tối/sáng được lưu trong `localStorage` của trình duyệt, theo từng máy/trình duyệt.
- Muốn chuyển tiến độ sang máy khác hoặc lưu lại: vào trang **Dữ liệu** (`/data`)
  → *Xuất bản sao lưu toàn bộ (JSON)* → trên máy mới chọn *Khôi phục từ bản sao lưu*.
- Trang `/data` cũng cho phép nạp thêm câu hỏi/flashcard/lý thuyết bằng file
  JSON (nút *Tải file JSON mẫu* trong trang có sẵn một file đúng định dạng).

## Xử lý lỗi thường gặp

- **`pnpm` không được nhận dạng**: chưa cài pnpm (xem mục Yêu cầu), hoặc cần mở
  lại terminal sau khi cài Node.js/pnpm.
- **`ERR_PNPM_IGNORED_BUILDS` khi `pnpm install`**: một số dependency (ví dụ
  `esbuild` của Vite) cần chạy build script. Dự án đã khai báo sẵn trong
  `pnpm-workspace.yaml` (`allowBuilds: esbuild: true`) — nếu gặp lỗi này với
  dependency khác, chạy `pnpm approve-builds <tên-package>` rồi `pnpm install` lại.
- **`EADDRINUSE` khi chạy dev**: cổng mặc định đang bị chương trình khác chiếm,
  chạy lại với cổng khác như ở trên.
- **Trang trắng sau khi build**: thường do đang mở `dist/index.html` trực tiếp
  bằng `file://` thay vì qua web server — hãy dùng `pnpm start` hoặc một web server tĩnh.
- **GitHub Pages báo 404 hoặc workflow không chạy**: kiểm tra đã đặt
  *Settings → Pages → Source = GitHub Actions* và code đã nằm trên nhánh `main`
  (workflow chỉ kích hoạt khi push vào `main`); xem log chi tiết ở tab **Actions**.
