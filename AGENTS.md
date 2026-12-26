# AGENTS.md — Hướng dẫn cho AI Agent làm việc với kho KTTC

Chào mừng bạn đến với kho Second Brain **KTTC** (Kinh tế, Tài chính, Tiền tệ & Kinh doanh) chạy trên **Logseq**.

## Quy tắc bắt buộc trước mọi thao tác

1. **Đọc `CONVENTIONS.md` đầu tiên:** Mọi trang mới, cập nhật block, properties, đặt tên (`[[Tiếng Việt]]` + `alias:: Tiếng Anh`), cú pháp outliner và thẻ `#card` PHẢI tuân thủ tuyệt đối `CONVENTIONS.md`.
2. **Luôn dùng helper API của repo:** Sử dụng `node scripts/logseq-api.mjs` để đọc/ghi/query Logseq Local HTTP API (`http://127.0.0.1:12315/api`).
   - Xem tổng quan tiến độ học (không cần đọc nhiều file): `node scripts/logseq-api.mjs progress`
   - Kiểm tra kết nối & đúng graph: `node scripts/logseq-api.mjs ping`
   - Kiểm tra trang trước khi tạo để tránh trùng: `node scripts/logseq-api.mjs get-page "<Tên trang>"`
   - Tạo / cập nhật trang: `node scripts/logseq-api.mjs ensure-page "<Tên trang>" --file <file.md>` (thêm `--replace` chỉ khi có chủ đích ghi đè toàn bộ nội dung trang)
   - Nối block vào cuối trang: `node scripts/logseq-api.mjs append-block "<Tên trang>" --file <file.md>`
   - Truy vấn Datalog: `node scripts/logseq-api.mjs query "<Datalog>"`
3. **Graph Guard:** Không bao giờ ghi dữ liệu nếu Logseq đang mở graph khác `KTTC`.
4. **Bảo mật `.env`:** File `.env` chứa `LOGSEQ_API_TOKEN` cục bộ và đã bị `.gitignore`. Tuyệt đối không đọc để in ra màn hình, không lưu token vào memory/docs/commit.
5. **Chế độ học tương tác (Hybrid), Tư duy từ gốc (First Principles) & Bàn giao xuyên phiên học:**
   - **Đầu mỗi phiên học mới** (vd: người dùng nhắn *"học tiếp"*, *"hôm nay học gì"*): Bắt buộc đọc `PROGRESS.md` và chạy `node scripts/logseq-api.mjs progress` trước để nắm chính xác vị trí hiện tại, điểm cần củng cố và khái niệm kế tiếp mà không cần người dùng nhắc lại.
   - **Phong cách giảng dạy & phản hồi bắt buộc (Học từ gốc / First Principles):**
     - Luôn đi từ **bản chất & vấn đề gốc** (*tại sao thứ này phải tồn tại? nếu bỏ nó đi hệ thống gãy ở đâu?*) -> **chuỗi nhân quả cốt lõi** -> mới gọi tên thuật ngữ & gắn ví dụ thực tế **Việt Nam & Quốc tế** (NHNN/Fed, VND/USD, VN-Index/Mỹ).
     - Không mở đầu bằng định nghĩa sách giáo khoa khô khan hay bắt học thuộc kết luận. Mọi câu hỏi Feynman và thẻ `#card` phải kiểm tra khả năng suy luận từ gốc (*"nếu X thay đổi thì cơ chế nào kéo Y thay đổi?"*).
   - Không tạo hàng loạt trang `concept` rỗng.
   - Sau khi người dùng hiểu bản chất và tự diễn giải lại (Feynman), mới chốt ghi vào Logseq kèm 1–3 thẻ `#card` và bọc tên khái niệm thành `[[...]]` trong trang Domain Hub tương ứng.
   - **Cuối mỗi buổi học** (hoặc khi người dùng nói *"chốt buổi học"*): Cập nhật `PROGRESS.md` (giữ gọn dưới 40 dòng, chỉ lưu tối đa 5 buổi gần nhất) ghi rõ trạng thái, điểm cần củng cố và đề xuất bài tiếp theo để người dùng có thể mở session mới nhẹ context cho buổi sau.
