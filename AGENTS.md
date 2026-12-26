# AGENTS.md — Hướng dẫn cho AI Agent làm việc với kho KTTC

Chào mừng bạn đến với kho Second Brain **KTTC** (Kinh tế, Tài chính, Tiền tệ & Kinh doanh) chạy trên **Logseq**.

## Quy tắc bắt buộc trước mọi thao tác

1. **Đọc `CONVENTIONS.md` đầu tiên:** Mọi trang mới, cập nhật block, properties, đặt tên (`[[Tiếng Việt]]` + `alias:: Tiếng Anh`), cú pháp outliner và thẻ `#card` PHẢI tuân thủ tuyệt đối `CONVENTIONS.md`.
2. **Luôn dùng helper API của repo:** Sử dụng `node scripts/logseq-api.mjs` để đọc/ghi/query Logseq Local HTTP API (`http://127.0.0.1:12315/api`).
   - Kiểm tra kết nối & đúng graph: `node scripts/logseq-api.mjs ping`
   - Kiểm tra trang trước khi tạo để tránh trùng: `node scripts/logseq-api.mjs get-page "<Tên trang>"`
   - Tạo / cập nhật trang: `node scripts/logseq-api.mjs ensure-page "<Tên trang>" --file <file.md>` (thêm `--replace` chỉ khi có chủ đích ghi đè toàn bộ nội dung trang)
   - Nối block vào cuối trang: `node scripts/logseq-api.mjs append-block "<Tên trang>" --file <file.md>`
   - Truy vấn Datalog: `node scripts/logseq-api.mjs query "<Datalog>"`
3. **Graph Guard:** Không bao giờ ghi dữ liệu nếu Logseq đang mở graph khác `KTTC`.
4. **Bảo mật `.env`:** File `.env` chứa `LOGSEQ_API_TOKEN` cục bộ và đã bị `.gitignore`. Tuyệt đối không đọc để in ra màn hình, không lưu token vào memory/docs/commit.
5. **Chế độ học tương tác (Hybrid):**
   - Không tạo hàng loạt trang `concept` rỗng.
   - Khi dạy một khái niệm, luôn gắn ví dụ song song **Việt Nam & Quốc tế** (NHNN/Fed, VND/USD, VN-Index/Mỹ), kiểm tra hiểu sâu kiểu Feynman rồi mới chốt ghi vào Logseq kèm 1–3 thẻ `#card`.
