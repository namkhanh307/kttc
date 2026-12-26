# Thiết kế Hệ thống Second Brain KTTC trên Logseq

**Ngày:** 2026-12-26  
**Kho tri thức:** `KTTC` (`C:\Users\nakyu\Documents\GitHub\KTTC`)  
**Lộ trình gốc:** `lo-trinh.md`  
**Phương án đã chốt:** Phương án A — MOC phân tầng + Atomic Nodes phẳng + API Helper gọn nhẹ (Node.js)

---

## 1. Mục tiêu & Nguyên tắc thiết kế

1. **Vừa học vừa xây dựng (Hybrid):** Dựng sẵn bản đồ toàn cảnh 4 giai đoạn (Dashboard, 4 MOC, 11 Chủ đề trụ cột, Thư viện Tài liệu, Không gian Thực hành) để nhìn thấy cấu trúc tổng thể trên Logseq Graph View; các **Khái niệm nguyên tử (Atomic Concepts)** chỉ được tạo trang chi tiết dần khi bắt đầu học tương tác từng chủ đề (từ Giai đoạn 1).
2. **Đặt tên song ngữ tự nhiên & Ôn tập ngắt quãng:** Tên trang bằng **tiếng Việt** dạng phẳng (không dùng namespace sâu), gắn thuật ngữ tiếng Anh qua `alias::` (ví dụ `[[Lạm phát]]` có `alias:: Inflation, CPI`), tích hợp **Logseq Flashcards (`#card`)** ở cuối mỗi khái niệm.
3. **Góc nhìn thực chiến Việt Nam & Quốc tế:** Mọi khái niệm, ví dụ và phân tích tin tức đều gắn song song bối cảnh Việt Nam (NHNN, VND/USD, VN-Index, tài chính cá nhân/kinh doanh tại VN) và Quốc tế (Fed, USD, thị trường Mỹ/toàn cầu).
4. **Quy tắc trước, Graph sau:** Tạo và chốt bộ file quy tắc chuẩn (`CONVENTIONS.md`, `AGENTS.md`) và lớp bảo mật Git (`.gitignore`, `.env.example`) **trước tiên** để mọi trang Logseq được sinh ra đều đồng nhất cấu trúc, cú pháp outliner và properties.

---

## 2. Kiến trúc tổng thể (3 lớp)

### Lớp 1: Quản trị quy tắc & Bảo mật Repo (Root — ngoài `pages/`)
Đặt tại thư mục gốc để giữ Graph View của Logseq sạch sẽ (không tạo node rác) nhưng luôn là nguồn chuẩn duy nhất cho người học và mọi phiên làm việc của agent:

- **`CONVENTIONS.md`**: Tài liệu chuẩn hóa đầy đủ về:
  - Phân tầng 4 lớp của Graph KTTC.
  - Quy ước đặt tên trang, quy tắc viết hoa, quy tắc dùng `alias::`.
  - Cú pháp Logseq Markdown outliner bắt buộc (`- `, thụt lề bằng `tab`, block đầu chứa page properties, không dùng heading rời phá vỡ block).
  - Bảng chuẩn Properties và vòng đời `status::`.
  - Cú pháp 4 Templates và quy tắc tạo thẻ `#card`.
  - Nhịp điệu học tương tác 4 bước và quy tắc ghi qua API.
- **`AGENTS.md`**: Hướng dẫn ngắn cho mọi phiên agent mới: bắt buộc đọc `CONVENTIONS.md` trước khi thao tác graph, sử dụng `scripts/logseq-api.mjs`, tuyệt đối không in/commit `.env` hay token.
- **`.gitignore`**: Chặn `.env`, `.env.*` (ngoại trừ `!.env.example`), `logseq/.recycle/`, `logseq/bak/`, file tạm hệ điều hành.
- **`.env.example`**: File mẫu chỉ chứa tên biến `LOGSEQ_API_URL=http://127.0.0.1:12315` và `LOGSEQ_API_TOKEN=your_logseq_token_here`.

### Lớp 2: Công cụ kết nối Logseq Local API (`scripts/logseq-api.mjs`)
- **Runtime:** Node.js `v20+` (đã có sẵn `v20.19.0`), sử dụng `fetch` native và `node:fs` — **không cần cài thêm npm package**, xử lý UTF-8 tiếng Việt ổn định trên Windows.
- **Tách biệt module để dễ kiểm thử:**
  - `scripts/logseq-api.mjs`: Xuất (export) các hàm thuần/có thể inject `fetch` (`parseEnv`, `parseOutlinerMarkdown`, `createLogseqClient`) và chạy CLI khi được gọi trực tiếp.
  - `scripts/logseq-api.test.mjs`: Kiểm thử tự động bằng `node:test` + `node:assert/strict` (không cần dependency ngoài).
- **Lệnh CLI chuẩn:**
  - `node scripts/logseq-api.mjs ping` — gọi `logseq.App.getCurrentGraph`, xác minh graph đang mở đúng tên `KTTC`.
  - `node scripts/logseq-api.mjs get-page "<Tên trang>"` — đọc thông tin trang và cây block (`getPage` + `getPageBlocksTree`).
  - `node scripts/logseq-api.mjs ensure-page "<Tên trang>" --file <đường-dẫn.md>` — kiểm tra graph guard `KTTC`, tạo trang nếu chưa có (hoặc cập nhật có kiểm soát nếu có cờ `--replace`), chèn cây block outliner qua Logseq API (`insertBatchBlock` / `appendBlockInPage`) theo đúng phân cấp cha-con.
  - `node scripts/logseq-api.mjs append-block "<Tên trang>" --file <đường-dẫn.md>` (hoặc `--content "..."`) — nối thêm block vào cuối trang đã tồn tại.
  - `node scripts/logseq-api.mjs query "<Datalog query>"` — chạy truy vấn chỉ đọc qua `logseq.DB.datalogQuery`.
- **An toàn & Xử lý lỗi:**
  - **Graph Guard bắt buộc:** Mọi lệnh ghi (`ensure-page`, `append-block`) phải kiểm tra `getCurrentGraph().name === "KTTC"` trước khi ghi; nếu người dùng đang mở nhầm graph khác trên Logseq thì dừng ngay với thông báo lỗi rõ ràng.
  - **Không bao giờ rò rỉ token:** Không in `LOGSEQ_API_TOKEN` ra stdout/stderr hoặc log lỗi.
  - **Thông báo lỗi hành động được:** Phân biệt rõ lỗi thiếu `.env`, lỗi Logseq Desktop chưa mở / port `12315` từ chối kết nối (`ECONNREFUSED`), lỗi `401 Unauthorized` (sai token), và lỗi sai graph.

### Lớp 3: Cấu trúc Graph Logseq (`pages/` & `logseq/config.edn`)

#### Phân tầng 4 lớp
- **Tầng 0 — Dashboard & Sidebar:**
  - `[[KTTC - Bản đồ tri thức]]` (`type:: moc`): Bản đồ 4 giai đoạn, bảng tiến độ động bằng Logseq query (`status:: learning`, `status:: mastered`), liên kết nhanh sang Thư viện Tài liệu, Phân tích Tin tức, Nhật ký Thực hành và Quy ước Graph.
  - `pages/contents.md`: Menu điều hướng rút gọn ở thanh Sidebar bên phải của Logseq.
  - `logseq/config.edn`: Bật `:default-home {:page "KTTC - Bản đồ tri thức", :sidebar "Contents"}` để mỗi lần mở Logseq là vào ngay trung tâm tri thức.
- **Tầng 1 — 4 trang MOC Giai đoạn (`type:: moc`):**
  1. `[[GĐ1 - Tiền tệ và Kinh tế cơ bản]]`
  2. `[[GĐ2 - Tài chính cá nhân và Kế toán cơ bản]]`
  3. `[[GĐ3 - Thị trường Tài chính và Đầu tư]]`
  4. `[[GĐ4 - Kinh doanh và Tạo ra giá trị]]`
- **Tầng 2 — 11 trang Chủ đề trụ cột (`type:: hub`):**
  - *GĐ1:* `[[Tiền tệ và Hệ thống Tiền tệ]]`, `[[Kinh tế Vi mô]]`, `[[Kinh tế Vĩ mô]]`
  - *GĐ2:* `[[Tài chính Cá nhân]]`, `[[Kế toán và Đọc Báo cáo Tài chính]]`
  - *GĐ3:* `[[Các loại Tài sản Đầu tư]]`, `[[Cơ chế Thị trường Tài chính]]`, `[[Phân tích Đầu tư]]`
  - *GĐ4:* `[[Mô hình Kinh doanh]]`, `[[Marketing và Bán hàng]]`, `[[Kinh tế học Đơn vị]]` (`alias:: Unit Economics`)
- **Tầng 3 — Không gian Tham chiếu, Thực hành & Khái niệm:**
  - `[[Thư viện Tài liệu KTTC]]` (`type:: moc`): Danh mục 1 video (*How The Economic Machine Works* — Ray Dalio) và 10 đầu sách từ `lo-trinh.md` kèm trạng thái `to-read` và liên kết giai đoạn.
  - `[[Phân tích Tin tức Thực tế]]` (`type:: hub`): Trung tâm ghi nhận và truy vấn các case thời sự (`type:: news-case`) kết nối tin tức VN/Quốc tế với lý thuyết.
  - `[[Nhật ký Thực hành]]` (`type:: hub`): Trung tâm theo dõi các thực hành tài chính cá nhân/đầu tư nhỏ (`type:: practice-log`).
  - `[[Templates]]`: Lưu 4 mẫu chuẩn Logseq dùng trực tiếp qua lệnh `/template`.
  - `[[KTTC - Quy ước Graph]]`: Bảng tra nhanh quy ước ngay trong Logseq (tóm tắt từ `CONVENTIONS.md`).
  - **Atomic Concepts (`type:: concept`):** Chỉ liệt kê tên liên kết dự kiến trong 11 trang Hub khi khởi tạo; chỉ tạo trang thực sự khi học đến từng khái niệm.

---

## 3. Schema Properties & Chuẩn Cú pháp Logseq

### Bảng Properties chuẩn (đặt ở block đầu mỗi trang)
| Property | Giá trị hợp lệ | Áp dụng cho |
|---|---|---|
| `type::` | `moc`, `hub`, `concept`, `source`, `news-case`, `practice-log`, `guide` | Mọi trang |
| `phase::` | `[[GĐ1 - Tiền tệ và Kinh tế cơ bản]]`, `[[GĐ2 - Tài chính cá nhân và Kế toán cơ bản]]`, `[[GĐ3 - Thị trường Tài chính và Đầu tư]]`, `[[GĐ4 - Kinh doanh và Tạo ra giá trị]]` | `hub`, `concept`, `source`, `news-case`, `practice-log` |
| `domain::` | 1 trong 11 trang Chủ đề trụ cột | `concept`, `news-case`, `practice-log` |
| `alias::` | Thuật ngữ tiếng Anh, viết tắt chuẩn (phân cách bằng dấu phẩy) | `hub`, `concept` |
| `status::` | `seed`, `learning`, `mastered` (khái niệm) \| `to-read`, `reading`, `done` (tài liệu) | `concept`, `source` |
| `context::` | `VN`, `Global`, `VN, Global` | `concept`, `news-case`, `practice-log` |
| `source::` | Liên kết tài liệu hoặc URL tham chiếu | `concept`, `news-case` |
| `date::` | `YYYY-MM-DD` (chuẩn ISO, dễ sắp xếp trong query) | `news-case`, `practice-log` |

### Quy chuẩn Flashcards (`#card`)
- Mỗi khái niệm (`concept`) sau khi học xong có 1–3 câu hỏi kiểm tra hiểu sâu (không chỉ hỏi thuộc lòng định nghĩa, ưu tiên cơ chế nhân quả và tình huống thực tế).
- Cấu trúc bắt buộc để Logseq nhận diện đúng thẻ Flashcard:
  ```markdown
  - Câu hỏi ngắn gọn, rõ trọng tâm? #card
  	- Câu trả lời súc tích (kèm cơ chế hoặc ví dụ chốt ý)
  ```

### 4 Templates chuẩn trong `[[Templates]]`
Mỗi template sử dụng đúng property gốc của Logseq:
- `template:: KTTC - Khái niệm` (`template-including-parent:: false`)
- `template:: KTTC - Tài liệu` (`template-including-parent:: false`)
- `template:: KTTC - Tin tức thực tế` (`template-including-parent:: false`)
- `template:: KTTC - Nhật ký thực hành` (`template-including-parent:: false`)

---

## 4. Luồng học tương tác hàng ngày (Data Flow)

1. **Khởi động buổi học:** Chọn 1 khái niệm mục tiêu từ Hub của giai đoạn hiện tại (bắt đầu từ GĐ1) -> kiểm tra qua `get-page` xem đã tồn tại chưa.
2. **Học sâu & Feynman:** Agent giải thích trực quan bằng ví dụ song song Việt Nam & Quốc tế -> đặt câu hỏi kiểm tra / tình huống thực tế -> người học tự diễn giải lại bằng ngôn ngữ của mình.
3. **Đồng bộ vào Second Brain:** Agent biên soạn nội dung theo đúng mẫu trong `CONVENTIONS.md` (đủ properties, liên kết `[[...]]`, ví dụ VN/Global, 1–3 thẻ `#card`) và ghi vào Logseq thông qua `scripts/logseq-api.mjs` (có Graph Guard `KTTC`).
4. **Củng cố & Liên kết thực tế:** Người học ôn `#card` ngay trên mục **Flashcards** của Logseq; khi gặp tin tức mới hoặc thực hành thật, ghi vào `[[Phân tích Tin tức Thực tế]]` / `[[Nhật ký Thực hành]]` và liên kết ngược lại các khái niệm -> nâng `status:: mastered`.

---

## 5. Kế hoạch kiểm chứng (Verification)

1. **Kiểm tra bảo mật Git:** `git status` xác nhận `.env` không xuất hiện trong danh sách untracked/staged sau khi tạo `.gitignore`.
2. **Kiểm thử đơn vị tự động (Unit Tests):** Chạy `node --test scripts/logseq-api.test.mjs` vượt qua 100% các ca kiểm thử: đọc `.env`, phân tích cú pháp cây outliner Markdown (tabs/spaces, page properties, `#card`), Graph Guard chặn ghi nhầm graph, xử lý lỗi `401` / `ECONNREFUSED`, và đảm bảo không lộ token trong thông báo lỗi.
3. **Kiểm thử tích hợp trực tiếp trên Logseq (`KTTC`):**
   - `node scripts/logseq-api.mjs ping` trả về đúng graph `KTTC`.
   - Dựng toàn bộ trang khung (Dashboard, 4 MOC, 11 Hubs, Thư viện Tài liệu, 2 không gian thực hành, `Templates`, `KTTC - Quy ước Graph`, `contents.md`) qua API/đồng bộ sạch sẽ.
   - Chạy `query` Datalog xác minh tất cả các trang khung đã được Logseq lập chỉ mục, có đủ `type::` và liên kết chặt chẽ trên Graph View.
