# Bình Chọn

Bình chọn trực tiếp cho lớp học, buổi họp, meetup. Người dẫn tạo câu hỏi, chiếu **mã 6 ký tự hoặc QR**; khán giả bình chọn bằng điện thoại và kết quả **cập nhật trên mọi màn hình trong vòng ~2 giây**. Không cần tài khoản.

## Tính năng

- Tạo bình chọn 2–6 lựa chọn, hoặc mở **bình chọn mẫu** để thử ngay
- Màn hình trình chiếu: mã lớn, QR, kết quả trực tiếp, đóng/mở bình chọn
- Mỗi trình duyệt bình chọn một lần (cookie ngẫu nhiên + khóa chính `(poll, voter)` trong database — không mất, không trùng phiếu khi nhiều người bấm cùng lúc)
- Kết quả trực tiếp bằng polling nhẹ (1,5 s, chỉ khi tab đang mở)
- Tự xóa bình chọn không hoạt động sau 90 ngày (Vercel Cron)
- Giao diện sáng/tối, responsive, hỗ trợ bàn phím và trình đọc màn hình

## Công nghệ

Next.js 16 (App Router, Route Handlers, Server Actions) · React 19 · TypeScript · Postgres (Neon khi deploy, PGlite khi chạy local) · SQL thuần · `qrcode`.

## Chạy local

```bash
npm install
npm run dev      # http://localhost:3000 — dữ liệu ở ./.pglite, không cần cài Postgres
npm test         # test logic (mã tham gia, kiểm tra đầu vào, đếm phiếu)
node scripts/load-test.mjs http://localhost:3000 ABC234   # 50 phiếu song song, kiểm tra đếm đủ
```

## Deploy (Vercel)

1. Import repo, thêm **Neon** ở tab Storage (tạo `DATABASE_URL`).
2. Thêm biến môi trường `CRON_SECRET` (chuỗi ngẫu nhiên) để bật dọn dữ liệu hằng ngày.
3. Redeploy. Bảng được tạo tự động ở lần chạy đầu.
