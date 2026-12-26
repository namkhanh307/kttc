# KTTC Second Brain Implementation Plan

> **For agentic workers:** Execute task-by-task following strict TDD for code (`scripts/logseq-api.mjs`) and live API verification against the running `KTTC` Logseq graph. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the canonical governance rules, Git security, tested Node.js Logseq Local API helper, and initial Hybrid Second Brain scaffold (Dashboard, 4 Phase MOCs, 11 Domain Hubs, Source Library, 2 Practice spaces, Templates, Quick Guide, and `config.edn`) for `KTTC` based on `lo-trinh.md`.

**Architecture:** Three cleanly separated layers: (1) Root governance & Git security (`CONVENTIONS.md`, `AGENTS.md`, `.gitignore`, `.env.example`) kept outside `pages/` so Logseq Graph View stays uncluttered; (2) Zero-dependency Node.js v20+ Logseq HTTP API client (`scripts/logseq-api.mjs`) with mandatory `KTTC` graph guard, outliner Markdown parser, and `node:test` unit suite (`scripts/logseq-api.test.mjs`); (3) Hierarchical 4-tier Logseq graph synced through the local HTTP API (`http://127.0.0.1:12315/api`).

**Tech Stack:** Logseq Markdown Graph, Logseq Local HTTP API (`127.0.0.1:12315/api`), Node.js `v20.19+` (`fetch`, `node:fs`, `node:test`, `node:assert/strict`), Git.

**Spec:** `docs/superpowers/specs/2026-12-26-kttc-second-brain-design.md`

## Global Constraints

- Runtime is Node.js `v20+` with **zero external npm dependencies** (no `package.json` bloat, no `npm install`).
- **Never** read/print/log/commit `.env` or `LOGSEQ_API_TOKEN`.
- Every write operation against Logseq API MUST enforce Graph Guard: `getCurrentGraph().name === "KTTC"`.
- Logseq HTTP API Datalog method is `logseq.DB.datascriptQuery` (not `datalogQuery`).
- All Logseq pages use flat Vietnamese titles + English `alias::`, valid Logseq outliner Markdown (`- ` bullets, tab indentation, page properties on the top block), and `YYYY-MM-DD` ISO dates.
- Context for examples/prompts is parallel **Vietnam & Global** (NHNN/Fed, VND/USD, VN-Index/US).
- Atomic Concept pages are NOT pre-created as empty shells; only listed as planned links inside Domain Hubs.

---

### Task 1: Canonical Governance Rules & Git Security

**Files:**
- Create: `.gitignore`
- Create: `.env.example`
- Create: `CONVENTIONS.md`
- Create: `AGENTS.md`

**Interfaces:**
- Consumes: `docs/superpowers/specs/2026-12-26-kttc-second-brain-design.md`, `lo-trinh.md`
- Produces: Canonical governance contract (`CONVENTIONS.md`, `AGENTS.md`) and `.gitignore` blocking `.env` and Logseq recycle/backup files.

- [ ] **Step 1: Create `.gitignore` and `.env.example`**
  - `.gitignore` excludes `.env`, `.env.*`, `!.env.example`, `logseq/.recycle/`, `logseq/bak/`, `.DS_Store`, `Thumbs.db`.
  - `.env.example` documents `LOGSEQ_API_URL=http://127.0.0.1:12315` and `LOGSEQ_API_TOKEN=your_logseq_token_here`.
- [ ] **Step 2: Create `CONVENTIONS.md`**
  - Documents all rules from the spec: 4-tier graph architecture, naming conventions (Vietnamese flat titles + English `alias::`), Logseq Markdown outliner rules, Property schema & status lifecycle, 4 Templates, `#card` flashcard syntax, 4-step interactive learning workflow, and API/security rules.
- [ ] **Step 3: Create `AGENTS.md`**
  - Concise instructions requiring every AI agent session to read `CONVENTIONS.md`, use `scripts/logseq-api.mjs` (never raw unmanaged edits when API is needed, never expose `.env`), and respect `KTTC` Graph Guard.
- [ ] **Step 4: Verify `.env` is ignored by Git**
  - Run: `git status --short`
  - Expected: `.env` is NOT listed anywhere in `git status`.
- [ ] **Step 5: Commit**
  - Run: `git add .gitignore .env.example CONVENTIONS.md AGENTS.md && git commit -m "docs: add KTTC conventions, agent guide, and gitignore"`

---

### Task 2: Logseq Local API Helper (TDD)

**Files:**
- Test: `scripts/logseq-api.test.mjs`
- Create: `scripts/logseq-api.mjs`

**Interfaces:**
- Consumes: `.env` (`LOGSEQ_API_URL`, `LOGSEQ_API_TOKEN`)
- Produces:
  - Exports from `scripts/logseq-api.mjs`:
    - `parseEnv(text: string): Record<string, string>`
    - `parseOutlinerMarkdown(text: string): { properties: Record<string, string>, blocks: Array<{ content: string, children: Array<...> }> }`
    - `createLogseqClient({ apiUrl, token, expectedGraph = "KTTC", fetchImpl = fetch })` returning `{ call, ping, assertExpectedGraph, getPage, ensurePage, appendBlocks, query }`
  - CLI commands:
    - `node scripts/logseq-api.mjs ping`
    - `node scripts/logseq-api.mjs get-page "<Page>"`
    - `node scripts/logseq-api.mjs ensure-page "<Page>" --file <path> [--replace]`
    - `node scripts/logseq-api.mjs append-block "<Page>" (--file <path> | --content "<text>")`
    - `node scripts/logseq-api.mjs query "<Datalog>"`

- [ ] **Step 1: Write failing unit tests in `scripts/logseq-api.test.mjs`**
  - Test `parseEnv`: parses `KEY=VALUE`, strips quotes/comments/blank lines.
  - Test `parseOutlinerMarkdown`: extracts top page properties block (`type::`, `alias::`, etc.), parses nested `- ` blocks with tab or 2-space indentation, preserves `#card` parent/child Q&A and multiline continuation lines.
  - Test `createLogseqClient`:
    - Sends `Authorization: Bearer <token>` and JSON body to `<apiUrl>/api`.
    - `assertExpectedGraph` succeeds for `KTTC` and throws clear error when current graph is different.
    - `ensurePage` creates page with properties + inserts nested blocks when missing; skips overwrite by default when page exists; replaces existing blocks when `{ replace: true }`.
    - Error messages for `401` and network `ECONNREFUSED` never contain the raw token.
- [ ] **Step 2: Run test to verify RED**
  - Run: `node --test scripts/logseq-api.test.mjs`
  - Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./logseq-api.mjs`).
- [ ] **Step 3: Implement `scripts/logseq-api.mjs` minimally to pass all tests**
  - Implement `parseEnv`, `parseOutlinerMarkdown`, `createLogseqClient`, and CLI entrypoint guarded by `import.meta.url`.
- [ ] **Step 4: Run unit tests to verify GREEN**
  - Run: `node --test scripts/logseq-api.test.mjs`
  - Expected: 100% PASS, zero warnings.
- [ ] **Step 5: Run live integration smoke test**
  - Run: `node scripts/logseq-api.mjs ping`
  - Expected: Returns JSON with `"name": "KTTC"`.
- [ ] **Step 6: Commit**
  - Run: `git add scripts/logseq-api.mjs scripts/logseq-api.test.mjs && git commit -m "feat: add tested Node.js Logseq Local API helper with KTTC graph guard"`

---

### Task 3: Core Logseq Config, Sidebar, Templates, Quick Guide & Dashboard

**Files:**
- Modify: `logseq/config.edn` (uncomment & set `:default-home {:page "KTTC - Bản đồ tri thức", :sidebar "Contents"}`)
- Update via API / file: `pages/contents.md`
- Create via API: `[[Templates]]`
- Create via API: `[[KTTC - Quy ước Graph]]`
- Create via API: `[[KTTC - Bản đồ tri thức]]`

**Interfaces:**
- Consumes: `scripts/logseq-api.mjs`, `CONVENTIONS.md`
- Produces: Active KTTC Dashboard, right sidebar navigation, 4 ready-to-use `/template` blocks, and in-graph quick conventions guide.

- [ ] **Step 1: Update `logseq/config.edn`** to set `:default-home {:page "KTTC - Bản đồ tri thức", :sidebar "Contents"}`.
- [ ] **Step 2: Populate `Contents` (`pages/contents.md`), `Templates`, `KTTC - Quy ước Graph`, and `KTTC - Bản đồ tri thức`** via `node scripts/logseq-api.mjs ensure-page ... --replace`.
- [ ] **Step 3: Verify via `get-page` / `query`** that all 4 pages exist with valid block trees and properties.
- [ ] **Step 4: Commit**
  - Run: `git add logseq/config.edn pages/ && git commit -m "feat: scaffold KTTC dashboard, sidebar, templates, and quick guide"`

---

### Task 4: 4 Phase MOCs & 11 Domain Hubs

**Files:**
- Create via API (15 pages in `pages/`):
  - 4 Phase MOCs: `GĐ1 - Tiền tệ và Kinh tế cơ bản`, `GĐ2 - Tài chính cá nhân và Kế toán cơ bản`, `GĐ3 - Thị trường Tài chính và Đầu tư`, `GĐ4 - Kinh doanh và Tạo ra giá trị`
  - 11 Domain Hubs: `Tiền tệ và Hệ thống Tiền tệ`, `Kinh tế Vi mô`, `Kinh tế Vĩ mô`, `Tài chính Cá nhân`, `Kế toán và Đọc Báo cáo Tài chính`, `Các loại Tài sản Đầu tư`, `Cơ chế Thị trường Tài chính`, `Phân tích Đầu tư`, `Mô hình Kinh doanh`, `Marketing và Bán hàng`, `Kinh tế học Đơn vị`

**Interfaces:**
- Consumes: `scripts/logseq-api.mjs`, `CONVENTIONS.md`, `lo-trinh.md`
- Produces: Complete 4-phase + 11-hub learning map linked to Dashboard, planned concept links (without empty concept page shells), and VN/Global real-world reflection prompts.

- [ ] **Step 1: Create 4 Phase MOCs via `scripts/logseq-api.mjs`** linking to Dashboard, respective Domain Hubs, and suggested books/videos.
- [ ] **Step 2: Create 11 Domain Hubs via `scripts/logseq-api.mjs`** with exact properties (`type:: hub`, `phase::`, `alias::`, `context:: VN, Global`), learning objectives from `lo-trinh.md`, planned atomic concept links `[[...]]`, and real-world VN/Global questions.
- [ ] **Step 3: Verify all 15 pages exist in Logseq DB** via `node scripts/logseq-api.mjs query`.
- [ ] **Step 4: Commit**
  - Run: `git add pages/ && git commit -m "feat: scaffold 4 phase MOCs and 11 domain hubs from lo-trinh"`

---

### Task 5: Source Library, Practice Spaces & End-to-End Verification

**Files:**
- Create via API (3 pages in `pages/`):
  - `Thư viện Tài liệu KTTC` (1 video + 10 books from `lo-trinh.md`, grouped by phase, `to-read`)
  - `Phân tích Tin tức Thực tế` (hub + live Logseq query for `type:: news-case` + guiding prompts)
  - `Nhật ký Thực hành` (hub + live Logseq query for `type:: practice-log` + starter checklist for Phase 2/3 practice)

**Interfaces:**
- Consumes: `scripts/logseq-api.mjs`, `lo-trinh.md`, `CONVENTIONS.md`
- Produces: Completed KTTC Hybrid Second Brain ready for Phase 1 interactive study.

- [ ] **Step 1: Create `Thư viện Tài liệu KTTC`, `Phân tích Tin tức Thực tế`, and `Nhật ký Thực hành`** via `scripts/logseq-api.mjs`.
- [ ] **Step 2: Run full verification suite**:
  - `node --test scripts/logseq-api.test.mjs`
  - `node scripts/logseq-api.mjs ping`
  - `node scripts/logseq-api.mjs query "[:find ?name ?type :where [?p :block/original-name ?name] [?p :block/properties ?props] [(get ?props :type) ?type]]"` — verify all 21 scaffold pages are indexed cleanly in Logseq!
  - `git status --short` — verify `.env` is ignored and no stray temp files remain.
- [ ] **Step 3: Commit**
  - Run: `git add pages/ && git commit -m "feat: add KTTC source library and practice spaces"`
