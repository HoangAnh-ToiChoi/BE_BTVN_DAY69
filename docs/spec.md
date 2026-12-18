# Spec — Clone Todoist (BTVN Day 69)

Tài liệu này là nguồn duy nhất cho phạm vi bài. Làm theo thứ tự task ở mục 7. Mỗi task chỉ được coi là xong khi **tiêu chí đo** của nó đạt.

---

## 1. Quyết định đã chốt

| Chủ đề | Chốt | Ghi chú |
|---|---|---|
| Database | **MySQL 8, cổng 3306, chạy ở máy** | Đề gợi ý PostgreSQL. **Chủ động** chọn MySQL như các bài trước, ghi lý do vào README. |
| ORM | Prisma 7 + `@prisma/adapter-mariadb` | Giống `BE_BTVN_DAY68`. Dùng `prisma.config.ts` và biến `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASS`. |
| Backend | Express 5 + TypeScript (chạy bằng `tsx`) | Validate bằng zod, test bằng vitest + supertest. |
| Frontend (ui + admin) | React 18 + Vite + **JavaScript**, Tailwind 4, axios, react-router | Giống `FE_BTVN_DAY68`. |
| Xoá task cha | **Cascade**: task con và cháu bị xoá theo | FE hiện hộp xác nhận "kèm N task con". |
| Độ sâu sub-task | **3 tầng**: gốc → con → cháu | Tạo task con cho "cháu" thì bị lỗi `TASK_DEPTH_EXCEEDED`. |
| Múi giờ | **Theo trình duyệt** | FE gửi header `X-Timezone` (vd `Asia/Ho_Chi_Minh`). Thiếu hoặc sai thì dùng `Asia/Ho_Chi_Minh`. |
| Admin | Danh sách user, khoá/mở khoá, thống kê | Admin không xem task của user. |
| Email | Brevo HTTPS API | Đổi từ Gmail SMTP ngày 18/12/2026 để deploy không bị chặn cổng SMTP. Biến `BREVO_*`, người gửi "Day69". |
| Deploy | Railway (đổi ngày 18/12/2026) | MySQL, API, UI, admin. Xem `docs/deploy.md`. |
| Harness AI | `CLAUDE.md` + hook + skill trong `.claude/` | Dựa theo `SchoolarsGo-main`, thu gọn lại. |

---

## 2. Làm và không làm

### Làm
- Auth: đăng ký, xác thực email, đăng nhập, refresh, đăng xuất, quên mật khẩu, đặt lại mật khẩu.
- Project: tạo, đổi tên, đổi màu, xoá (xoá project thì xoá toàn bộ task bên trong).
- Task: tạo, sửa, xoá; có tên, mô tả, deadline (chỉ ngày, hoặc ngày + giờ), priority P1–P4, trạng thái chưa làm/hoàn thành.
- Sub-task tối đa 3 tầng. Tick cha và tick con độc lập với nhau.
- 3 view: Today, Upcoming (7 ngày, nhóm theo ngày), Overdue.
- Tìm task theo tên, xuyên suốt mọi project của chính user đó.
- Admin: danh sách user (phân trang, tìm theo email), khoá/mở khoá, trang thống kê.
- Quyền sở hữu: user chỉ thấy và sửa được dữ liệu của mình.
- Seed sẵn 1 admin và 1 user có dữ liệu mẫu.
- README cho 3 project, `CLAUDE.md`, hook và skill cho Claude Code.

### Không làm (đợt này)
- Deploy, Docker, CI.
- Kéo thả sắp xếp task, label, filter tuỳ chỉnh, task lặp lại (recurring), nhắc nhở, comment, chia sẻ project.
- Di chuyển task sang project khác hoặc đổi task cha sau khi đã tạo.
- Đăng nhập Google/OAuth, upload avatar.
- Tìm kiếm không dấu (gõ "lam do an" ra "Làm đồ án").
- Admin xem hoặc sửa project/task của user.
- Dark mode, đa ngôn ngữ, PWA/offline.

---

## 3. Cấu trúc thư mục

```
BE_BTVN_DAY69/
├── CLAUDE.md              # quy ước cho người và AI
├── .claude/
│   ├── settings.json      # đăng ký hook + quyền
│   ├── hooks/             # guardFiles, guardBash, checkConventions, stopGate (+ tests/)
│   └── skills/            # be-express-prisma, new-endpoint, verify
├── docs/
│   ├── spec.md            # file này
│   └── progress.md        # nhật ký từng task: lần thử, kết quả đo
├── project-api/           # Express + TS + Prisma 7 + MySQL
├── project-ui/            # React app cho user
└── project-admin/         # React app cho admin
```

---

## 4. Dữ liệu

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  role         Role     @default(USER)     // USER | ADMIN
  isVerified   Boolean  @default(false)
  isLocked     Boolean  @default(false)
  createdAt    DateTime @default(now())
  projects     Project[]
  tasks        Task[]
  tokens       AuthToken[]
}

model Project {
  id        String  @id @default(cuid())
  name      String  @db.VarChar(100)
  color     String  @db.Char(7)            // "#db4c3f"
  userId    String
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks     Task[]
  @@index([userId])
}

model Task {
  id          String    @id @default(cuid())
  title       String    @db.VarChar(255)
  description String?   @db.Text
  dueAt       DateTime?                     // UTC
  hasTime     Boolean   @default(false)     // false = deadline chỉ có ngày
  priority    Int       @default(4)         // 1 = P1 (gấp nhất) … 4 = P4
  isCompleted Boolean   @default(false)
  completedAt DateTime?
  depth       Int       @default(1)         // 1 gốc, 2 con, 3 cháu
  projectId   String
  userId      String                        // lặp lại để lọc quyền và query view nhanh
  parentId    String?
  parent      Task?     @relation("TaskTree", fields: [parentId], references: [id], onDelete: Cascade, onUpdate: NoAction)
  children    Task[]    @relation("TaskTree")
  @@index([userId, dueAt])
  @@index([projectId])
  @@index([parentId])
}

model AuthToken {                         // xác thực email, reset mật khẩu, refresh
  id        String    @id @default(cuid())
  userId    String
  type      TokenType                     // VERIFY_EMAIL | RESET_PASSWORD | REFRESH
  tokenHash String    @unique             // lưu hash, không lưu token gốc
  expiresAt DateTime
  usedAt    DateTime?
}
```

---

## 5. Quy tắc nghiệp vụ

**Quyền sở hữu.** Mọi query project/task đều lọc theo `userId` lấy từ JWT. Gọi vào id của người khác thì trả **404** (không trả 403), để không lộ ra là id đó có tồn tại.

**Sub-task.**
- Task con lấy `projectId` và `userId` theo cha, không nhận từ client.
- `depth = parent.depth + 1`. Nếu kết quả > 3 thì trả 400 `TASK_DEPTH_EXCEEDED`.
- Tick hoặc bỏ tick một task không động vào task cha hay task con của nó.
- Xoá task cha thì DB tự xoá theo con và cháu (cascade).

**Deadline và múi giờ.** Gọi `tz` là header `X-Timezone`.
- **Có giờ:** FE gửi ISO có offset, BE lưu UTC, `hasTime = true`.
- **Chỉ ngày:** FE gửi `"2026-12-05"`, BE đổi thành 00:00 ngày đó theo `tz` rồi ra UTC, `hasTime = false`.
- **Today:** `dueAt ∈ [đầu ngày hôm nay theo tz, đầu ngày mai theo tz)`. Có hiện cả task đã hoàn thành (gạch ngang).
- **Upcoming:** `dueAt ∈ [đầu ngày hôm nay, đầu ngày hôm nay + 7 ngày)`, chưa hoàn thành, nhóm theo ngày tính theo `tz`. Luôn trả đủ 7 nhóm, nhóm không có task thì là mảng rỗng.
- **Overdue:** chưa hoàn thành và:
  - có giờ: `dueAt < bây giờ`;
  - chỉ ngày: `dueAt < đầu ngày hôm nay`.
  - Sắp xếp theo deadline cũ nhất trước.
- Các view lấy cả task con lẫn cháu nếu chúng có deadline. Mỗi task trả kèm `project { id, name, color }` và `parentTitle`.

**Tìm kiếm.** `q` dài 1–100 ký tự, tìm theo `title` có chứa chuỗi `q`. Collation `utf8mb4_unicode_ci` của MySQL đã sẵn không phân biệt hoa thường. Trả tối đa 50 kết quả.

**Tài khoản.**
- Chưa xác thực email thì đăng nhập bị 403 `EMAIL_NOT_VERIFIED`.
- Bị khoá thì đăng nhập bị 403 `ACCOUNT_LOCKED`. Middleware `auth` kiểm tra `isLocked` ở mỗi request, nên token cũ cũng bị chặn ngay.
- Token xác thực email sống 24h, token reset mật khẩu sống 30 phút. Mỗi token dùng được đúng 1 lần.
- Quên mật khẩu với email không tồn tại vẫn trả 200, để không lộ email nào đã đăng ký.
- Reset mật khẩu xong thì thu hồi toàn bộ refresh token của user đó.
- Access token JWT sống 15 phút; refresh token sống 7 ngày, lưu dạng hash trong `AuthToken`.
- Admin không khoá được chính mình.

---

## 6. API (tiền tố `/api`)

Mọi response có dạng `{ success, data }` hoặc `{ success: false, error: { code, message } }`.

| Nhóm | Method + đường dẫn | Quyền |
|---|---|---|
| auth | `POST /auth/register` · `POST /auth/verifyEmail` · `POST /auth/resendVerification` · `POST /auth/login` · `POST /auth/refresh` · `POST /auth/logout` · `POST /auth/forgotPassword` · `POST /auth/resetPassword` · `GET /auth/me` | công khai (`me`, `logout` cần đăng nhập) |
| projects | `GET /projects` (kèm số task chưa xong) · `POST /projects` · `PATCH /projects/:id` · `DELETE /projects/:id` | user |
| tasks | `GET /projects/:id/tasks` (trả dạng cây) · `POST /tasks` (có `parentId` thì là task con) · `PATCH /tasks/:id` · `PATCH /tasks/:id/complete` · `DELETE /tasks/:id` | user |
| views | `GET /tasks/today` · `GET /tasks/upcoming` · `GET /tasks/overdue` | user |
| search | `GET /tasks/search?q=` | user |
| admin | `GET /admin/users?page=&q=` · `PATCH /admin/users/:id/lock` · `GET /admin/stats` | admin |

`/admin/stats` trả về:
- tổng số user và số user mới trong 7 ngày;
- tổng số task, số đã xong, số chưa xong, số quá hạn;
- số task theo priority;
- top 5 user có nhiều task nhất.

Dùng `groupBy` và `_count` của Prisma, không đếm trong vòng lặp.

---

## 7. Danh sách task

**Quy tắc kiểm thử (áp dụng cho mọi task):**
- Mỗi task chạy phần "Cách đo" **tối đa 3 lần**:
  - **Lần 1:** làm, rồi đo.
  - **Lần 2:** nếu fail, ghi nguyên nhân vào `docs/progress.md`. Được sửa, kể cả đổi cách làm.
  - **Lần 3:** **giữ nguyên hướng của lần 2**, chỉ sửa lỗi nằm trong hướng đó. **Không được thử hướng mới.**
- Lần 3 vẫn fail thì **dừng task đó**. Ghi vào `docs/progress.md` mục "Bị chặn" gồm lỗi, 3 lần đã thử và giả thuyết. Báo sếp, không tự làm tiếp task phụ thuộc.
- Mỗi lần đo ghi một dòng vào `docs/progress.md`: `T-id | lần n | PASS/FAIL | lệnh đã chạy | kết quả`.

### Giai đoạn 0 — Nền và harness

| ID | Việc | Đầu ra | Cách đo |
|---|---|---|---|
| T0.1 | `git init`, `.gitignore` gốc (node_modules, .env, dist, generated), tạo 3 thư mục project | repo có commit đầu | `git status` sạch; `git check-ignore project-api/.env` in ra đường dẫn |
| T0.2 | Viết `CLAUDE.md` gốc: stack, cấu trúc, quy ước đặt tên, giới hạn số dòng, quy tắc kiểm thử 3 lần, checklist trước khi báo xong | `CLAUDE.md` | Có đủ 6 mục trên; dưới 300 dòng |
| T0.3 | Skill `be-express-prisma` (theo khung skill Frontend design: mục đích, nguyên tắc, cấu trúc thư mục, mẫu code route→controller→service, lỗi hay gặp với Prisma 7 + MySQL), cùng skill `new-endpoint` và `verify` | `.claude/skills/*/SKILL.md` | Mỗi file có frontmatter `name` và `description`; mở phiên Claude mới thấy 3 skill trong danh sách |
| T0.4 | Hook: `guardFiles` chặn sửa `.env` và migration đã có; `guardBash` chặn `git push --force`, `rm -rf`, `prisma migrate reset`; `checkConventions` báo file vượt số dòng, `console.log`, `any`; `stopGate` nhắc chạy `/verify` khi có file `src/` đổi | `.claude/hooks/*.mjs` + `settings.json` | `node --test .claude/hooks/tests/*.test.mjs` pass; thử Edit `project-api/.env` thì bị chặn |

### Giai đoạn 1 — API nền

| ID | Việc | Đầu ra | Cách đo |
|---|---|---|---|
| T1.1 | Khởi tạo `project-api`: TS strict, Express 5, Prisma 7 + adapter-mariadb, `.env.example` (DB_*, JWT_*, MAIL_*, GOOGLE_API_PASSWORD, APP_URL), script `dev/build/typecheck/test/seed` | khung chạy được | `npm run typecheck` 0 lỗi; `GET /api/health` trả 200 `{ db: "up" }` khi MySQL bật |
| T1.2 | Schema mục 4 + migration đầu | `prisma/schema.prisma`, `migrations/` | `npx prisma migrate dev` thành công; `SHOW CREATE TABLE Task` có `FOREIGN KEY (parentId) … ON DELETE CASCADE` |
| T1.3 | Khung dùng chung: `AppError` + bảng mã lỗi, middleware response, error handler, `validate(zod)`, `auth`, `requireRole`, đọc `X-Timezone` | `src/middlewares`, `src/constants/errors.ts` | Test: thiếu token → 401; token user gọi route admin → 403; body sai → 400 kèm `VALIDATION_ERROR` |
| T1.4 | Môi trường test: DB `todoist_test`, reset dữ liệu trước mỗi file test | `vitest.config.ts`, `tests/setup.ts` | `npm test` chạy được và cho kết quả giống nhau khi chạy 2 lần liên tiếp |

### Giai đoạn 2 — Auth

| ID | Việc | Cách đo (test tự động) |
|---|---|---|
| T2.1 | Đăng ký + gửi mail xác thực (Nodemailer; trong test thì mock transport) | Email trùng → 409; đăng ký đúng → 201, DB có user `isVerified=false` và 1 token VERIFY_EMAIL; mock nhận đúng 1 mail |
| T2.2 | Xác thực email + gửi lại mail | Token đúng → `isVerified=true`; dùng lại token → 400; token hết hạn → 400 |
| T2.3 | Đăng nhập / refresh / đăng xuất / `me` | Sai mật khẩu → 401; chưa xác thực → 403 `EMAIL_NOT_VERIFIED`; bị khoá → 403 `ACCOUNT_LOCKED`; refresh sau khi đã logout → 401 |
| T2.4 | Quên / đặt lại mật khẩu | Email lạ → vẫn 200 và không gửi mail; reset xong thì đăng nhập được bằng mật khẩu mới, refresh token cũ → 401 |
| T2.5 | Gửi mail thật qua Brevo | Đăng ký bằng email thật của sếp, mail tới hộp thư trong 1 phút, bấm link mở đúng trang `project-ui/verifyEmail` |

### Giai đoạn 3 — Project, Task, View, Search

| ID | Việc | Cách đo (test tự động) |
|---|---|---|
| T3.1 | Project CRUD | Màu không đúng `#RRGGBB` → 400; user B sửa project của A → 404; xoá project → các task trong đó cũng mất |
| T3.2 | Task CRUD + complete | priority ngoài 1–4 → 400; tạo task vào project của người khác → 404; complete thì `completedAt` có giá trị, bỏ complete thì `completedAt` về null |
| T3.3 | Sub-task 3 tầng + cây + cascade | Tạo cháu → 201 `depth=3`; tạo con của cháu → 400 `TASK_DEPTH_EXCEEDED`; complete cha thì con vẫn `false` và ngược lại; xoá gốc thì cả 3 tầng mất (đếm DB = 0); `GET /projects/:id/tasks` trả cây lồng nhau đúng 3 cấp |
| T3.4 | Today / Upcoming / Overdue theo múi giờ | Cố định "bây giờ" = `2026-12-04T17:30Z` (tức 00:30 ngày 05/12 giờ VN). Task có deadline 05/12 (chỉ ngày) nằm trong Today khi `tz=Asia/Ho_Chi_Minh` và chưa bị tính quá hạn. Task có deadline 04/12 lúc 23:00 giờ VN, chưa xong: với tz VN thì nằm trong Overdue, không nằm trong Today; với `tz=UTC` thì nằm trong Today (vì UTC vẫn là ngày 04/12). Upcoming luôn trả 7 nhóm |
| T3.5 | Search | Gõ "đồ án" ra task "Làm ĐỒ ÁN"; không bao giờ ra task của user khác; `q` rỗng → 400 |

### Giai đoạn 4 — Admin API + seed

| ID | Việc | Cách đo |
|---|---|---|
| T4.1 | Danh sách user + khoá/mở khoá | User thường gọi → 403; admin tự khoá mình → 400; user bị khoá gọi `/projects` bằng token cũ → 403 |
| T4.2 | `/admin/stats` | Với dữ liệu seed đã biết trước, mọi con số khớp kết quả mong đợi viết sẵn trong test |
| T4.3 | Seed: `admin@todo.local` và `user@todo.local` (đã xác thực), 3 project, khoảng 15 task trải đủ hôm nay / 7 ngày tới / quá hạn / có sub-task 3 tầng | `npm run seed` chạy 2 lần không lỗi và không nhân đôi dữ liệu |

### Giai đoạn 5 — project-ui

| ID | Việc | Cách đo (thao tác tay trên trình duyệt, ghi kết quả vào progress) |
|---|---|---|
| T5.1 | Khởi tạo Vite + Tailwind + router + axios (tự gắn token và `X-Timezone`, tự refresh khi gặp 401) | `npm run build` và `npm run lint` 0 lỗi |
| T5.2 | Các trang auth: đăng ký, xác thực email, đăng nhập, quên mật khẩu, đặt lại mật khẩu | Đi trọn luồng đăng ký → mail → xác thực → đăng nhập → quên mật khẩu → đặt lại → đăng nhập lại, không lỗi console |
| T5.3 | Layout: sidebar gồm Today / Upcoming / Overdue / danh sách project có chấm màu; form tạo và sửa project | Tạo project "Học tập" màu xanh thì sidebar hiện ngay, F5 vẫn còn |
| T5.4 | Trang project: cây task 3 tầng, thêm/sửa/xoá, tick, chọn deadline (ngày, có thể thêm giờ), chọn priority có màu P1–P4; xoá task cha có hộp xác nhận ghi số task con | Tạo đủ 3 tầng; nút "thêm con" không hiện ở tầng 3; xoá cha thì cả nhánh biến mất |
| T5.5 | 3 trang view + ô tìm kiếm | Đăng nhập `user@todo.local` thì số task ở mỗi view khớp với seed; gõ tìm kiếm ra kết quả kèm tên project |
| T5.6 | Đủ 4 trạng thái màn hình (đang tải, rỗng, lỗi có nút thử lại, có dữ liệu); rộng 360px không bị cuộn ngang | Tắt API thì thấy thông báo lỗi và nút thử lại; mở DevTools ở 360px kiểm tra |

### Giai đoạn 6 — project-admin

| ID | Việc | Cách đo |
|---|---|---|
| T6.1 | Khởi tạo + đăng nhập (chỉ cho tài khoản ADMIN vào) | Đăng nhập bằng `user@todo.local` thì bị từ chối kèm thông báo; bằng `admin@todo.local` thì vào được |
| T6.2 | Trang danh sách user: bảng, phân trang, tìm theo email, nút khoá/mở khoá | Khoá `user@todo.local` thì tab project-ui đang mở bị đá ra trang đăng nhập ở request kế tiếp |
| T6.3 | Trang thống kê: thẻ số liệu + biểu đồ cột theo priority | Số liệu trên trang khớp với response `/admin/stats` |

### Giai đoạn 7 — Hoàn thiện

| ID | Việc | Cách đo |
|---|---|---|
| T7.1 | README cho 3 project: cách chạy local, biến môi trường, tài khoản test, lý do chọn **cascade**, lý do dùng **MySQL**, cách xử lý **múi giờ** | Người khác clone về, làm theo README, chạy được trong 10 phút |
| T7.2 | Kiểm thử cuối: chạy `/verify` cho cả 3 project, đi lại checklist mục 8 | Mọi mục ở mục 8 được tick |

---

## 8. Kết quả cuối cùng (Definition of Done)

```
□ project-api: npm run typecheck · npm test đều xanh; số test ≥ 40
□ project-ui, project-admin: npm run lint · npm run build 0 lỗi
□ Tạo DB mới hoàn toàn: migrate + seed → đăng nhập được bằng 2 tài khoản test
□ Luồng auth chạy với mail thật (Brevo) (đăng ký, xác thực, quên mật khẩu)
□ Sub-task 3 tầng, tick độc lập, xoá cha thì cascade (có test chứng minh)
□ Today / Upcoming / Overdue đúng theo X-Timezone (có test lúc 00:30 giờ VN)
□ User A không thấy và không sửa được dữ liệu của user B (có test)
□ Admin khoá user thì user bị chặn ngay
□ CLAUDE.md, 3 skill, 4 hook có test và đang chạy
□ docs/progress.md có kết quả đo của mọi task, không còn mục "Bị chặn" chưa xử lý
□ README đủ thông tin như T7.1
```
