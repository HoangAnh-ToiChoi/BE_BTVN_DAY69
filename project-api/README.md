# project-api

REST API cho Tasko (clone Todoist): Express 5 + TypeScript (chạy bằng `tsx`), Prisma 7 + `@prisma/adapter-mariadb`, MySQL 8, zod, vitest + supertest.

- **Deploy:** `https://api-production-a0e7abee.up.railway.app/api` (kiểm tra: https://api-production-a0e7abee.up.railway.app/api/health). Local: `http://localhost:3000/api`.
- **Tài khoản test** (sau `npm run seed`): admin `admin@todo.local` / `Admin@123` · user `user@todo.local` / `User@1234`.

## Chạy

```bash
cp .env.example .env        # DB_*, JWT_ACCESS_SECRET bắt buộc; BREVO_* tùy chọn
npm install
npx prisma migrate deploy   # hoặc: npm run db:migrate khi đang phát triển schema
npm run seed
npm run dev
```

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy API, tự reload |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | 42 test API trên DB riêng `DB_NAME_TEST` (bị xóa sạch mỗi lần chạy) |
| `npm run seed` | Tạo / làm mới 3 tài khoản test và dữ liệu mẫu; chạy lại nhiều lần không nhân đôi |

### Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASS` | Kết nối MySQL |
| `DB_NAME_TEST` | DB dùng khi chạy test |
| `JWT_ACCESS_SECRET` | Khóa ký access token (≥ 32 byte ngẫu nhiên) |
| `JWT_ACCESS_TTL` · `REFRESH_TTL_DAYS` | Hạn access token (mặc định 15m) và refresh token (7 ngày) |
| `BREVO_API_KEY` `BREVO_SENDER_EMAIL` `BREVO_SENDER_NAME` `BREVO_API_URL` | Gửi mail qua Brevo HTTPS API. Người gửi phải được xác minh trong Brevo. Để trống `BREVO_API_KEY` thì mail in link ra terminal |
| `APP_URL` | Địa chỉ project-ui, dùng để ghép link trong email |
| `CORS_ORIGINS` | Origin FE được phép gọi, cách nhau dấu phẩy |

## Cấu trúc

```
src/
├── app.ts, server.ts
├── configs/      env.ts (đọc + kiểm biến môi trường), db.ts
├── constants/    errors.ts (bảng mã lỗi + AppError)
├── middlewares/  auth (JWT + chặn user bị khóa), requireRole, validate (zod), timezone, errorHandler
├── routes/ → controllers/ → services/   (controller không gọi Prisma)
├── validations/  schema zod từng nhóm
└── utils/        dateRange.ts (tính khoảng ngày theo múi giờ), token.ts
prisma/  schema.prisma, migrations/, seed.ts
tests/   auth, project, task, views, admin, foundation
```

Mọi response có dạng `{ success: true, data }` hoặc `{ success: false, error: { code, message, details? } }`.

## API

| Nhóm | Endpoint | Quyền |
|---|---|---|
| auth | `POST /auth/register` · `/verifyEmail` · `/resendVerification` · `/login` · `/refresh` · `/forgotPassword` · `/resetPassword` | công khai |
| auth | `POST /auth/logout` · `GET /auth/me` | đăng nhập |
| projects | `GET /projects` (kèm `openTaskCount`) · `POST /projects` · `PATCH /projects/:id` · `DELETE /projects/:id` · `GET /projects/:id/tasks` (cây) | user |
| tasks | `POST /tasks` (có `parentId` là task con) · `PATCH /tasks/:id` · `PATCH /tasks/:id/complete` · `DELETE /tasks/:id` | user |
| views | `GET /tasks/today` · `/tasks/upcoming` · `/tasks/overdue` · `/tasks/search?q=` | user |
| admin | `GET /admin/users?page&pageSize&q` · `PATCH /admin/users/:id/lock` · `GET /admin/stats` | admin |

Deadline gửi lên theo **giờ địa phương**: `"due": { "date": "2026-12-05", "time": "14:30" }`. Bỏ `time` nếu chỉ có ngày; gửi `null` để xóa deadline.

## Xoá task cha: cascade hay set null?

**Chọn cascade**: xoá task cha thì task con và cháu bị xoá theo.

- **Vì sao:** sub-task là "các bước nhỏ của một việc lớn". Việc lớn đã bỏ thì các bước của nó cũng mất nghĩa. Nếu set null, các bước như "Viết route login" sẽ trồi lên thành task gốc, lạc ngữ cảnh và làm rối danh sách. Todoist thật cũng xoá cả nhánh.
- **Cách làm:** khóa ngoại tự tham chiếu trong Prisma:
  ```prisma
  parent   Task?  @relation("TaskTree", fields: [parentId], references: [id], onDelete: Cascade, onUpdate: NoAction)
  children Task[] @relation("TaskTree")
  ```
  Migration sinh ra `FOREIGN KEY (parentId) REFERENCES tasks(id) ON DELETE CASCADE`, nên **chính MySQL** xoá dây chuyền, không cần code đệ quy. `onUpdate: NoAction` là bắt buộc với quan hệ tự trỏ để tránh vòng cập nhật.
- **Giảm rủi ro xoá nhầm:** trước khi xoá, FE hiện hộp xác nhận ghi rõ "kèm N task con". API trả về `deletedSubtasks` để biết số task đã mất theo.
- **Có test chứng minh:** `tests/task.test.ts`, ca "xóa gốc thì cả nhánh mất" (đếm trong DB còn 0).

## Sub-task tối đa 3 tầng

Cột `depth` (1 gốc, 2 con, 3 cháu). Khi tạo task con, BE đọc task cha của chính user đó, lấy `depth + 1`, vượt 3 thì trả 400 `TASK_DEPTH_EXCEEDED`. `projectId` của task con lấy theo cha, **không** nhận từ client. Tick cha hay tick con đều độc lập, không tự lan sang task khác.

## Múi giờ

- DB luôn lưu thời điểm **UTC** (`dueAt`), kèm `hasTime` để phân biệt deadline chỉ có ngày.
- FE gửi header `X-Timezone` (lấy từ `Intl.DateTimeFormat().resolvedOptions().timeZone`). Header sai hoặc thiếu thì dùng `Asia/Ho_Chi_Minh`.
- "Hôm nay" = khoảng nửa mở `[00:00 hôm nay, 00:00 ngày mai)` tính theo múi giờ đó, đổi ra UTC rồi mới query (`src/utils/dateRange.ts`, dùng `@date-fns/tz`).
- **Overdue:** chưa xong và (có giờ: `dueAt < bây giờ`; chỉ có ngày: `dueAt < đầu ngày hôm nay`). Task chỉ-ngày của hôm nay không bị coi là quá hạn sau 00:00.
- **Upcoming:** 7 ngày kể từ hôm nay, luôn trả đủ 7 nhóm theo ngày địa phương.
- **Test sát nửa đêm:** `tests/views.test.ts` cố định đồng hồ ở 17:30 UTC ngày 04/12, tức 00:30 ngày 05/12 giờ VN. Cùng một thời điểm đó, task "23h tối 04/12" nằm trong Overdue với múi giờ VN, nhưng lại nằm trong Today với múi giờ UTC.

## Bảo mật và quyền sở hữu

- Mọi query project/task đều có `userId` trong `where`. Đụng vào id của người khác thì trả **404** (không trả 403, để không lộ là id đó tồn tại).
- Mật khẩu hash bằng bcrypt. Token xác thực email (24h), reset mật khẩu (30 phút) và refresh (7 ngày) chỉ lưu **SHA-256**, mỗi token dùng đúng một lần. Việc tiêu token dùng `updateMany` có điều kiện nên an toàn khi có 2 request song song.
- Refresh token xoay vòng (dùng xong cấp token mới). Reset mật khẩu sẽ thu hồi mọi phiên đăng nhập. Quên mật khẩu luôn trả 200.
- Middleware `auth` đọc lại user ở mỗi request: admin khóa tài khoản thì token cũ bị chặn ngay ở request kế tiếp.

## Tìm kiếm và MySQL

Dùng `contains` của Prisma (ra `LIKE` trong MySQL). Bảng do Prisma tạo dùng collation `utf8mb4_unicode_ci`, vốn không phân biệt hoa thường, nên "đồ án" tìm ra cả "ĐỒ ÁN". Với PostgreSQL thì phải thêm `mode: 'insensitive'`. Đây là chỗ khác biệt đáng kể duy nhất giữa hai DB trong bài này.
