# KTTC — Second Brain Kinh tế, Tài chính, Tiền tệ & Kinh doanh

Kho tri thức **KTTC** xây dựng trên **Logseq** theo phương pháp **Hybrid** (vừa học tương tác sâu từng khái niệm, vừa phát triển bản đồ tri thức liên kết đa chiều + Flashcards `#card`), gắn song song bối cảnh **Việt Nam & Quốc tế**.

## Cấu trúc chính

- `lo-trinh.md` — Lộ trình học 4 giai đoạn từ gốc đến ngọn (*Tiền tệ & Kinh tế* -> *Tài chính cá nhân & Kế toán* -> *Thị trường Tài chính & Đầu tư* -> *Kinh doanh*).
- `CONVENTIONS.md` — Bộ quy tắc chuẩn hóa kiến trúc 4 tầng, đặt tên, properties, templates, `#card` và quy trình học.
- `AGENTS.md` — Hướng dẫn cho AI Agent thao tác an toàn với kho Logseq qua Local HTTP API.
- `scripts/logseq-api.mjs` — Công cụ Node.js (0 dependencies) kết nối Logseq Local HTTP API có kiểm tra Graph Guard (`KTTC`), kèm bộ unit tests `scripts/logseq-api.test.mjs`.
- `pages/`, `journals/`, `logseq/` — Dữ liệu và cấu hình Logseq Markdown Graph.

## Thiết lập cục bộ

1. Mở thư mục này bằng **Logseq Desktop** và bật **Settings -> Features -> HTTP APIs server**.
2. Sao chép `.env.example` thành `.env` và điền `LOGSEQ_API_TOKEN` vừa tạo trong Logseq *(file `.env` đã được `.gitignore` bỏ qua)*.
3. Kiểm tra kết nối:
   ```bash
   node scripts/logseq-api.mjs ping
   node --test scripts/logseq-api.test.mjs
   ```
