# Nhật ký tiến độ

Mỗi lần đo một dòng: `Task | Lần | Kết quả | Lệnh | Ghi chú`. Tối đa 3 lần/task; lần 3 không đổi hướng (CLAUDE.md mục 1.1).

## Bị chặn

(chưa có)

## Chờ sếp

- **T2.5 gửi mail thật qua Brevo:** chờ sếp chép biến `BREVO_*` vào `project-api/.env`, đăng ký thử và xác nhận nhận được mail.

## Nhật ký đo

| Task | Lần | Kết quả | Lệnh | Ghi chú |
|---|---|---|---|---|
| T0.1 | 1 | PASS | `git status` · `git check-ignore project-api/.env` | Repo public HoangAnh-ToiChoi/BE_BTVN_DAY69, nhánh main + dev |
| T0.2 | 1 | PASS | `wc -l CLAUDE.md` → 79 dòng | Đủ 6 mục: stack, cấu trúc, đặt tên, giới hạn dòng, quy tắc 3 lần, checklist |
| T0.3 | 1 | PASS | kiểm tra frontmatter 3 SKILL.md | be-express-prisma, new-endpoint, verify |
| T0.4 | 1 | FAIL | `node --test .claude/hooks/tests/` · giả lập guardFiles | Node 24 không nhận thư mục làm đối số test; JSON giả lập bị shell ăn dấu `\` |
| T0.4 | 2 | PASS | `node --test .claude/hooks/tests/*.test.mjs` 6/6 · giả lập sửa `project-api/.env` → deny · `rm -rf` → deny | Cùng hướng, sửa lệnh test và cách tạo JSON giả lập |
| T1.1 | 1 | PASS | `npm run typecheck` 0 lỗi · test `GET /api/health` → 200 `{db:"up"}` | Bật server thật bằng tay bị chặn quyền tắt process, đo qua supertest |
| T1.2 | 1 | PASS | `npx prisma migrate dev --name init` · `SHOW CREATE TABLE tasks` | `tasks_parentId_fkey … ON DELETE CASCADE` |
| T1.3 | 1 | FAIL | `npm test` | Pool MySQL lỗi: `prisma.ts` đọc DB_* trước khi dotenv nạp `.env` |
| T1.3 | 2 | PASS | `npm test` 8/8 | Nạp `dotenv/config` trong `configs/db.ts` (cùng hướng) |
| T1.4 | 1 | PASS | `npm test` chạy 2 lần liên tiếp, đều 8/8 | DB test `todoist_day69_test`, xóa users trước mỗi file |
| T2.1–T2.4 | 1 | PASS | `npm run typecheck` · `npm test` 18/18 | Đăng ký, xác thực, resend, login/refresh xoay vòng/logout, quên + đặt lại mật khẩu |
| T2.5 | — | CHỜ | — | Cần sếp điền `SMTP_USER`, `SMTP_PASS` (Gmail App Password) vào `project-api/.env` rồi đăng ký thử. Chưa có thì mail in ra terminal |
| T3.1–T3.5 | 1 | PASS | `npm run typecheck` · `npm test` 37/37 | Project CRUD + 404 khi không phải chủ; task + sub-task 3 tầng, tick độc lập, cascade (đếm DB = 0); 3 view với giờ giả 00:30 05/12 VN; search |
| T3.4 | — | Ghi chú | — | Sửa câu đo trong spec: ca "chỉ-ngày 05/12 không hiện khi tz=UTC" sai logic, thay bằng ca "23h 04/12 giờ VN" |
| T4.1–T4.2 | 1 | PASS | `npm test` 42/42 | User thường → 403; phân trang/tìm email; tự khóa → 400; khóa thì token cũ bị chặn ngay; stats khớp số biết trước |
| T4.3 | 1 | PASS | `npm run seed` ×2 → 3 users · 4 projects · 17 tasks · depth max 3 | Không nhân đôi dữ liệu |
| T5.1 | 1 | PASS | `npm run lint` 0 lỗi · `npm run build` OK | React 18 + Vite 8 + Tailwind 4 + React Query |
| T5.2 | 1 | PASS | Trình duyệt: đăng ký flow@todo.local → link xác thực (in ở log API) → xác thực → quên mật khẩu → đặt lại → đăng nhập mật khẩu mới | StrictMode không làm token xác thực bị dùng 2 lần (chặn bằng useRef) |
| T5.3 | 1 | FAIL | Tạo project "Học tập" bằng phím Enter | Lỗi cách thao tác test: focus đang ở nút màu nên Enter không submit |
| T5.3 | 2 | PASS | Bấm nút "Thêm" → F5 → "Học tập" vẫn ở sidebar | |
| T5.4 | 1 | PASS | Tạo Đồ án → Viết API → Route đăng nhập; tầng 3 không có nút "thêm con"; xóa gốc hỏi "kèm 2 task con", xong cả nhánh mất | |
| T5.5 | 1 | PASS | user@todo.local: Today 4 (3 chưa xong), Overdue 4, Upcoming 11 / 7 nhóm, search "route" 2 — khớp API | Trình duyệt gửi X-Timezone=Asia/Bangkok (UTC+7) |
| T5.6 | 1 | FAIL | Tắt API rồi mở /overdue | Bị đá về /login: AuthProvider xóa token khi /auth/me lỗi mạng |
| T5.6 | 2 | PASS | Tắt API → trang hiện lỗi + nút Thử lại, vẫn giữ phiên; bật API, bấm Thử lại ra dữ liệu; 360px scrollWidth = 360 | Chỉ xóa phiên khi BE trả lỗi; mất mạng dùng user đã lưu (cùng hướng) |
| T6.1 | 1 | FAIL | `npm run lint` | 1 warning react-refresh: `NotAdminError` nằm chung file với component |
| T6.1 | 2 | PASS | lint 0 · build OK · trình duyệt: user@todo.local bị từ chối "không có quyền quản trị", admin@todo.local vào /stats | Tách `NotAdminError` ra file riêng (cùng hướng) |
| T6.2 | 1 | PASS | Khóa user@todo.local → tab project-ui của Lan bị đá về /login?reason=locked; mở khóa lại; tìm "minh" ra 1 user; dòng admin không có nút Khóa | |
| T6.3 | 1 | PASS | So 6 thẻ số với `/admin/stats` → khớp; priority 4,5,2,6 = 17 task | |
| T7.1 | 1 | PASS | DB trống mới: `prisma migrate deploy` + `npm run seed` → đăng nhập được 3 tài khoản test | README gốc + 3 project: chạy local, biến môi trường, tài khoản, cascade, múi giờ, MySQL |
| T7.2 | 1 | PASS | hook 6/6 · API typecheck + 42/42 test · UI lint+build · admin lint+build · quét quy ước 83 file: 0 vấn đề | Sửa README: collation thực tế là utf8mb4_unicode_ci |
| T2.5 | 1 | FAIL | `transporter.verify()` | Code đọc `SMTP_*` nhưng .env của sếp dùng `MAIL_*` + `GOOGLE_API_PASSWORD` (quy ước Day56–57); thêm lỗi chính tả `MAIL_HOST=stmp.gmail.com` |
| T2.5 | 2 | PASS (đăng nhập) | đổi code sang tên biến của sếp · `verify()` với host đúng → Gmail chấp nhận | Chưa gửi mail thật: chờ sếp sửa host trong .env (hook không cho AI sửa .env) |
| T2.5 | 3 | PASS (gửi) | Đổi transporter sang `service: "gmail"` theo cấu hình của sếp · `verify()` OK · đăng ký bằng Gmail thật → 201, không in `[mail]` ra terminal | Cùng hướng lần 2 (Nodemailer + Gmail), chỉ bỏ host/port theo yêu cầu sếp. Chờ sếp xác nhận đã nhận mail |
| Fix CSS | 1 | PASS | Sếp báo trang login trắng, không style. CSS trả về có preflight nhưng không có `.flex`, `min-h-full` → Tailwind không quét được JSX | Server Vite chạy từ folder phiên cũ; sau khi đổi thư mục, Tailwind 4 tự dò nguồn sai chỗ. Sửa: `@import 'tailwindcss' source('.')` ở ui + admin, bật lại server từ thư mục dự án. Kiểm: CSS có `.flex`, `bg-brand-50`; ảnh chụp login + admin stats đủ style |
| Bổ sung | 1 | PASS | hook 8/8 · API typecheck + 44/44 test | Hook bắt cả PowerShell; thêm skill frontend-design, theme-factory; mẫu code cho skill backend; mail đổi sang Brevo; ghi chú MySQL là chủ động chọn; docs/deploy.md |
| Deploy | 1 | PASS | `railway up` + gọi link thật | health db up; login user + admin; CORS 2 origin; đăng ký gửi mail qua Brevo 201. Lần đặt preDeploy đầu không được lưu, đặt lại bằng JSON |
