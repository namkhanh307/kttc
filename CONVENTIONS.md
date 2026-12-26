# KTTC Second Brain — Quy tắc chung về Cấu trúc, Cú pháp & Quy trình

> Tài liệu này là **nguồn chuẩn duy nhất (Single Source of Truth)** cho kho tri thức **Kinh tế, Tài chính, Tiền tệ & Kinh doanh (`KTTC`)** trên Logseq. Cả người học và mọi phiên làm việc của AI Agent đều tuân thủ các quy tắc dưới đây để giữ graph nhất quán, sạch và dễ truy vấn lâu dài.

---

## 1. Triết lý & Phạm vi

- **Lộ trình gốc:** Bám sát 4 giai đoạn trong `lo-trinh.md` (từ *Tiền tệ & Kinh tế* -> *Tài chính cá nhân & Kế toán* -> *Thị trường Tài chính & Đầu tư* -> *Kinh doanh & Tạo ra giá trị*).
- **Chế độ Hybrid (Vừa học vừa xây):**
  - Toàn bộ khung điều hướng (Dashboard, 4 MOC giai đoạn, 11 Chủ đề trụ cột, Thư viện Tài liệu, Không gian Thực hành) được dựng sẵn để thấy bức tranh lớn trên Graph View.
  - Các trang **Khái niệm nguyên tử (`type:: concept`)** **không** tạo sẵn thành trang rỗng hàng loạt; chỉ tạo khi bắt đầu học tương tác từng chủ đề.
- **Góc nhìn thực chiến song song:** Mọi khái niệm, ví dụ và case study ưu tiên đặt song song bối cảnh **Việt Nam** (NHNN, lãi suất điều hành, VND/USD, VN-Index, tài chính cá nhân & doanh nghiệp tại VN) và **Quốc tế** (Fed, USD, trái phiếu Mỹ, S&P 500, lịch sử tài chính toàn cầu).
- **Tư duy từ gốc (First Principles):** Mọi giải thích, ghi chú và thẻ `#card` đều đi từ *vấn đề gốc (vì sao tồn tại?)* -> *cơ chế nhân quả nền tảng* -> *ví dụ thực tế & thuật ngữ*, tránh học vẹt định nghĩa hay chấp nhận kết luận không rõ nguyên nhân.

---

## 2. Kiến trúc Graph 4 tầng

| Tầng | Vai trò | `type::` | Trang chuẩn |
|---|---|---|---|
| **Tầng 0** | Trung tâm điều hướng & Sidebar | `moc` | `[[KTTC - Bản đồ tri thức]]`, `pages/contents.md` |
| **Tầng 1** | 4 MOC theo 4 Giai đoạn | `moc` | `[[GĐ1 - Tiền tệ và Kinh tế cơ bản]]`, `[[GĐ2 - Tài chính cá nhân và Kế toán cơ bản]]`, `[[GĐ3 - Thị trường Tài chính và Đầu tư]]`, `[[GĐ4 - Kinh doanh và Tạo ra giá trị]]` |
| **Tầng 2** | 11 Chủ đề trụ cột (Domain Hubs) | `hub` | **GĐ1:** `[[Tiền tệ và Hệ thống Tiền tệ]]`, `[[Kinh tế Vi mô]]`, `[[Kinh tế Vĩ mô]]`<br>**GĐ2:** `[[Tài chính Cá nhân]]`, `[[Kế toán và Đọc Báo cáo Tài chính]]`<br>**GĐ3:** `[[Các loại Tài sản Đầu tư]]`, `[[Cơ chế Thị trường Tài chính]]`, `[[Phân tích Đầu tư]]`<br>**GĐ4:** `[[Mô hình Kinh doanh]]`, `[[Marketing và Bán hàng]]`, `[[Kinh tế học Đơn vị]]` |
| **Tầng 3** | Nút tri thức, Tài liệu & Thực hành | `concept`, `source`, `news-case`, `practice-log`, `guide` | Khái niệm nguyên tử (tạo dần khi học), `[[Thư viện Tài liệu KTTC]]`, `[[Phân tích Tin tức Thực tế]]`, `[[Nhật ký Thực hành]]`, `[[Templates]]`, `[[KTTC - Quy ước Graph]]` |

---

## 3. Quy ước Đặt tên Trang (`[[Page Name]]`)

1. **Tên phẳng bằng tiếng Việt:** Không dùng namespace phân cấp sâu kiểu `KTTC/GD1/Vi-mo/Lam-phat`. Đặt trực tiếp `[[Lạm phát]]`, `[[Lãi suất]]`, `[[Bảng cân đối kế toán]]` để dễ liên kết đa chiều giữa nhiều giai đoạn.
2. **Thuật ngữ tiếng Anh & viết tắt đặt vào `alias::` (chỉ áp dụng cho `concept`):**
   - Ví dụ trang `[[Lạm phát]]` có `alias:: Inflation, CPI`.
   - Ví dụ trang `[[Chi phí thu hút khách hàng]]` có `alias:: CAC, Customer Acquisition Cost`.
   - Nhờ `alias::`, gõ `[[Inflation]]` hay `[[Lạm phát]]` đều trỏ về cùng 1 nút tri thức.
   - *Lưu ý giữ Graph sạch:* Không gắn `alias::` trang trí cho các trang khung (`moc`, `hub`, `guide`), vì Logseq vẽ mỗi alias thành 1 nút nhỏ trên Graph View.
   - Các trang tiện ích (`Contents`, `Templates`, `KTTC - Quy ước Graph`) gắn thêm `exclude-from-graph-view:: true` để Graph View chỉ hiển thị tri thức thật.
3. **Ngoại lệ tên riêng & chuẩn quốc tế:** Giữ nguyên tên tác phẩm/thuật ngữ quá quen thuộc nếu dịch ra bị gượng (vd: `[[Business Model Canvas]]`, `[[How The Economic Machine Works]]`), hoặc để tên tiếng Việt có sẵn trong `lo-trinh.md` và gắn tên gốc vào `alias::`.
4. **Quy tắc đặt tên cho Case tin tức & Nhật ký thực hành:**
   - Tin tức thực tế: `Tin tức - YYYY-MM-DD - <Tiêu đề ngắn>` (vd: `[[Tin tức - 2026-12-26 - Fed giữ nguyên lãi suất và áp lực tỷ giá VND]]`).
   - Nhật ký thực hành: `Thực hành - YYYY-MM-DD - <Chủ đề>` (vd: `[[Thực hành - 2026-12-26 - Lập bảng tài sản và tiêu sản cá nhân]]`).
5. **Tránh trùng lặp:** Trước khi tạo trang mới, luôn kiểm tra bằng `get-page` (hoặc tra cứu alias) xem khái niệm đó đã tồn tại hay chưa.

---

## 4. Cú pháp Logseq Markdown Bắt buộc (`pages/` & `journals/`)

1. **Định dạng Outliner thuần túy:**
   - Mọi nội dung phải nằm trong block bắt đầu bằng `- `.
   - Phân cấp cha-con bằng **ký tự `tab`** (hoặc nhất quán 1 chuẩn khi truyền vào `scripts/logseq-api.mjs` để API tạo block tree chuẩn).
   - Không viết đoạn văn tự do không có dấu `- `, không dùng `# Heading` rời ở cấp ngoài làm gãy cấu trúc block (có thể dùng `## Tiêu đề mục` ngay sau dấu `- `, ví dụ `- ## Cơ chế vận hành`).
2. **Page Properties đặt ở đầu trang (không có dấu `- ` trước từng dòng property trong file `.md`, hoặc truyền qua `properties` của API `createPage`):**
   ```markdown
   type:: concept
   phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]
   domain:: [[Kinh tế Vĩ mô]]
   alias:: Inflation
   status:: learning
   context:: VN, Global
   ```
3. **Liên kết chéo có chủ đích & Tránh tạo nút rác:**
   - Trong các trang Hub và Thư viện Tài liệu, danh sách khái niệm/sách **chưa học** ghi dưới dạng văn bản thường; chỉ bọc `[[...]]` khi bắt đầu học/đọc để Graph View không bị nhiễu bởi hàng chục nút ảo rỗng.
   - Mỗi khái niệm đã học nên liên kết tối thiểu tới `phase::`, `domain::` và 2–5 khái niệm liên quan trực tiếp bằng `[[...]]`.
   - Khi nhắc đến mối quan hệ nhân quả, thể hiện rõ chiều tác động (vd: `[[Ngân hàng Trung ương]] tăng [[Lãi suất]] -> giảm [[Cung tiền]] -> hạ nhiệt [[Lạm phát]]`).
   - **Cấm dùng `#` viết liền chữ/số trong văn bản thường** (vd: viết `Nguyên tắc số 1` thay vì `#1`, viết `` `#card` `` trong tiêu đề thay vì `(#card)`), vì Logseq parse mọi `#xyz` thành tag/trang mới. Trong `Templates` và `Guide`, luôn bọc các ví dụ `[[...]]` trong dấu `` ` ``.
4. **Định dạng ngày tháng:** Luôn dùng chuẩn ISO `YYYY-MM-DD` cho property `date::` để dễ sắp xếp trong truy vấn Datalog.

---

## 5. Bảng chuẩn Properties & Vòng đời Trạng thái

### Danh sách Properties chuẩn
| Property | Giá trị hợp lệ | Bắt buộc cho |
|---|---|---|
| `type::` | `moc`, `hub`, `concept`, `source`, `news-case`, `practice-log`, `guide` | Mọi trang |
| `phase::` | 1 hoặc nhiều trang MOC GĐ1–GĐ4 | `hub`, `concept`, `source`, `news-case`, `practice-log` |
| `domain::` | 1 trong 11 trang Chủ đề trụ cột | `concept`, `news-case`, `practice-log` |
| `alias::` | Thuật ngữ tiếng Anh / viết tắt, cách nhau bằng dấu phẩy | `hub`, `concept`, `source` (nếu có tên gốc) |
| `status::` | Khái niệm: `seed`, `learning`, `mastered`<br>Tài liệu: `to-read`, `reading`, `done` | `concept`, `source` |
| `context::` | `VN`, `Global`, `VN, Global` | `concept`, `news-case`, `practice-log` |
| `source::` | Liên kết `[[Tài liệu]]` hoặc URL tham chiếu | `concept`, `news-case` |
| `date::` | `YYYY-MM-DD` | `news-case`, `practice-log` |

### Vòng đời `status::` cho Khái niệm (`concept`)
- `seed`: Mới tạo khung hoặc mới ghi nhận tên/ý sơ bộ, chưa học sâu.
- `learning`: Đang học tương tác cùng agent, đã có định nghĩa & ví dụ nhưng chưa ôn/áp dụng thuần thục.
- `mastered`: Đã tự diễn giải lại được (Feynman), đã trả lời đúng `#card` và liên hệ được với ít nhất 1 tình huống/tin tức thực tế.

---

## 6. Chuẩn Flashcards (`#card`) & 4 Templates

### Quy tắc Flashcards (`#card`)
- Đặt tag `#card` ở cuối block **câu hỏi**; đặt **câu trả lời** ở block con thụt 1 cấp ngay bên dưới.
- Mỗi khái niệm có **1–3 thẻ `#card`** chất lượng cao: ưu tiên hỏi *cơ chế nhân quả*, *phân biệt khái niệm dễ nhầm*, và *ứng dụng tình huống thực tế VN/Quốc tế* thay vì học vẹt định nghĩa.
- Ví dụ đúng chuẩn:
  ```markdown
  - Khi [[Ngân hàng Trung ương]] tăng [[Lãi suất]], điều gì thường xảy ra với [[Lạm phát]] và [[Tỷ giá]]? #card
  	- Chi phí vay tăng -> tiêu dùng và đầu tư chậm lại -> hạ nhiệt [[Lạm phát]]; đồng thời dòng vốn có xu hướng chảy vào đồng tiền lãi suất cao hơn -> hỗ trợ tăng giá đồng nội tệ (giảm áp lực [[Tỷ giá]]).
  ```

### Cấu trúc 4 Templates (lưu trong trang `[[Templates]]`)
1. **`KTTC - Khái niệm`** (`type:: concept`):
   - `## Định nghĩa 1 câu (Feynman)`
   - `## Cơ chế vận hành`
   - `## Bối cảnh Việt Nam & Quốc tế`
   - `## Liên kết & Phân biệt`
   - `## Ôn tập (#card)`
2. **`KTTC - Tài liệu`** (`type:: source`):
   - `## Thông tin chính` (tác giả, giai đoạn, lý do đọc/xem)
   - `## 3–5 Ý cốt lõi` (liên kết sang các `[[Khái niệm]]`)
   - `## Trích dẫn đáng nhớ`
   - `## Áp dụng thực tế`
3. **`KTTC - Tin tức thực tế`** (`type:: news-case`):
   - `## Sự kiện` (điều gì vừa xảy ra, ngày, nguồn)
   - `## Giải thích bằng lý thuyết KTTC` (nối về khái niệm GĐ1–4)
   - `## Tác động tới Việt Nam / Cá nhân / Thị trường`
   - `## Kịch bản theo dõi tiếp`
4. **`KTTC - Nhật ký thực hành`** (`type:: practice-log`):
   - `## Hành động thực hành` (bảng thu chi, phân tích BCTC, thử nghiệm đầu tư nhỏ...)
   - `## Số liệu / Kết quả quan sát`
   - `## Cảm xúc & Tâm lý thị trường`
   - `## Bài học rút ra` (liên kết về `[[Khái niệm]]`)

---

## 7. Quy trình "Vừa học vừa xây Second Brain" (4 bước)

1. **Chọn mục tiêu:** Chọn 1 khái niệm từ 11 Hub (bắt đầu từ GĐ1) hoặc 1 tin tức thực tế muốn giải mã.
2. **Học tương tác (Active Recall + Feynman):** Agent giải thích trực quan kèm ví dụ Việt Nam & Quốc tế, đặt 1–2 câu hỏi để người học tự diễn giải lại hoặc phân tích tình huống.
3. **Đồng bộ vào Logseq qua API:** Sau khi người học xác nhận đã hiểu, agent chuẩn hóa ghi chú đúng theo `CONVENTIONS.md` và ghi vào Logseq bằng `scripts/logseq-api.mjs` (đủ properties, liên kết `[[...]]`, và 1–3 thẻ `#card`).
4. **Ôn tập & Củng cố:** Người học ôn `#card` trên mục Flashcards của Logseq; khi liên hệ được với tin tức/thực tế -> nâng `status:: mastered`.

---

## 8. Quy tắc Kỹ thuật & Bảo mật cho Agent

- **Thao tác Graph qua helper chuẩn:** Luôn dùng `node scripts/logseq-api.mjs` (`progress`, `ping`, `get-page`, `ensure-page`, `append-block`, `query`) thay vì gửi lệnh HTTP rời rạc.
- **Theo dõi tiến độ xuyên phiên học:** Dùng `PROGRESS.md` (rolling snapshot < 40 dòng) kết hợp `node scripts/logseq-api.mjs progress` để bàn giao mạch học giữa các session độc lập, tránh phình context.
- **Graph Guard bắt buộc:** Mọi thao tác ghi chỉ được phép thực thi khi Logseq Desktop đang mở đúng graph `KTTC`.
- **Bảo mật tuyệt đối `.env`:** Không bao giờ in `LOGSEQ_API_TOKEN`, không lưu token vào `pages/`, `docs/`, `scripts/`, bộ nhớ dài hạn hay Git commit.
- **Cập nhật quy tắc có kiểm soát:** Nếu muốn thay đổi quy ước property, cấu trúc tầng hay template, cập nhật `CONVENTIONS.md` (và tóm tắt tại `[[KTTC - Quy ước Graph]]`) trước khi áp dụng cho các trang mới.
- **Ẩn file kỹ thuật khỏi Logseq:** Mọi file/thư mục `.md` không thuộc kho tri thức (như `/docs`, `/scripts`, `/AGENTS.md`, `/CONVENTIONS.md`, `/PROGRESS.md`, `/lo-trinh.md`, `/README.md`) phải được khai báo trong `:hidden` của `logseq/config.edn` để Logseq không quét vào graph.
