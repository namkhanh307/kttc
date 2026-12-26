type:: guide
exclude-from-graph-view:: true

- Bản tra cứu nhanh trong Logseq *(tài liệu nguồn đầy đủ nằm tại `CONVENTIONS.md` ở thư mục gốc repo)*.
- ## 1. Kiến trúc 4 tầng
	- **Tầng 0 (Dashboard):** [[KTTC - Bản đồ tri thức]] & Sidebar `Contents`
	- **Tầng 1 (4 MOC Giai đoạn):** `type:: moc`
	- **Tầng 2 (11 Chủ đề trụ cột):** `type:: hub`
	- **Tầng 3 (Tri thức & Thực hành):** `concept` (tạo dần khi học), `source`, `news-case`, `practice-log`, `guide`
- ## 2. Quy ước đặt tên & giữ Graph View sạch
	- Tên trang phẳng bằng **tiếng Việt** (không dùng namespace dài). Chỉ gắn `alias::` tiếng Anh cho các trang **khái niệm chuyên ngành** (`type:: concept`), không gắn alias thừa trên trang khung.
	- Khái niệm/sách **chưa học** ghi dạng text thường; chỉ bọc `[[...]]` khi bắt đầu học để tránh tạo nút ảo trên Graph View.
	- **Không dùng dấu `#` liền chữ/số trong văn bản thường** (vd: viết `số 1` thay vì `#1`) để tránh tạo tag rác.
	- Tin tức thực tế: `Tin tức - YYYY-MM-DD - <Tiêu đề ngắn>`
	- Nhật ký thực hành: `Thực hành - YYYY-MM-DD - <Chủ đề>`
- ## 3. Properties chuẩn
	- `type::` `moc` | `hub` | `concept` | `source` | `news-case` | `practice-log` | `guide`
	- `phase::` Liên kết tới trang MOC giai đoạn (GĐ1–GĐ4)
	- `domain::` Liên kết tới 1 trong 11 Chủ đề trụ cột
	- `alias::` Thuật ngữ tiếng Anh / viết tắt chuẩn (cho `concept`)
	- `status::` `seed` -> `learning` -> `mastered` *(tài liệu: `to-read` -> `reading` -> `done`)*
	- `context::` `VN` | `Global` | `VN, Global`
	- `date::` `YYYY-MM-DD` (chuẩn ISO)
- ## 4. Flashcards (`#card`) & Nhịp học
	- Mỗi khái niệm có **1–3 thẻ `#card`** (câu hỏi ở block cha, đáp án thụt 1 cấp ở block con).
	- Học tương tác theo 4 bước: Chọn khái niệm -> Giải thích VN & Quốc tế + Feynman -> Ghi vào Logseq kèm `#card` -> Ôn tập & gắn tin tức để nâng lên `mastered`.