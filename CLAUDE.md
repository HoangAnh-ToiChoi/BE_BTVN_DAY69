# Todoist Clone (BTVN Day 69) — Quy ước dự án

Nguồn quy ước duy nhất cho người và AI. Phạm vi, quyết định và danh sách task: `docs/spec.md`. Tiến độ và kết quả đo: `docs/progress.md`.

| | |
|---|---|
| `project-api` | Express 5 + TypeScript (tsx), Prisma 7 + `@prisma/adapter-mariadb`, MySQL 8 (cổng 3306), zod, vitest + supertest |
| Database | **MySQL là lựa chọn chủ động**, dù đề gợi ý PostgreSQL. Không tự đổi |
| `project-ui` | React 18 + Vite + JavaScript, Tailwind 4, axios, react-router (app cho user, cổng 5173) |
| `project-admin` | Giống `project-ui` (app quản trị, cổng 5174) |
| Tham khảo giao diện | https://www.todoist.com/ |

Tài liệu lệch code thì **code là đúng**, rồi sửa tài liệu.

## 1. Quy trình

1. Mỗi task trong spec làm trên nhánh tách từ `dev`: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
2. Làm xong → đo theo cột "Cách đo" của task → ghi một dòng vào `docs/progress.md` → commit `feat|fix|docs|chore|test: mô tả ngắn`.
3. Đưa vào `dev`: push nhánh → `git checkout dev && git merge --no-ff <nhánh>` → `git push origin dev`. Làm tới đâu push và merge tới đó.
4. **Cấm:** commit thẳng trên `dev`/`main` · force-push · commit `.env`, mật khẩu, khóa API.

### 1.1 Quy tắc kiểm thử 3 lần

- Mỗi task đo **tối đa 3 lần**. Lần 1: làm rồi đo. Lần 2: fail thì ghi nguyên nhân, được sửa kể cả đổi cách làm.
- **Lần 3 giữ nguyên hướng của lần 2**, chỉ sửa lỗi trong hướng đó. Không thử hướng mới.
- Lần 3 vẫn fail → dừng task, ghi vào mục "Bị chặn" trong `docs/progress.md` (lỗi, 3 lần thử, giả thuyết), báo người dùng. Không làm tiếp task phụ thuộc.

### 1.2 Làm đúng việc được giao

| Người dùng nói | Được làm | Không được làm |
|---|---|---|
| review / kiểm tra / quét | Đọc, chạy lệnh đọc, báo cáo | Sửa code (muốn sửa thì hỏi trước) |
| tạo file / viết tài liệu | Đúng file đó | Sửa code "tiện tay" |
| sửa / làm / áp dụng | Đúng phạm vi được nêu | Mở rộng sang việc khác |

### 1.3 Checklist trước khi báo xong

```
□ Đã chạy /verify cho project vừa đổi (API: typecheck + test · FE: lint + build)
□ File không vượt ngưỡng số dòng (mục 2)
□ Route mới: có auth/requireRole? dữ liệu lọc theo userId? id của người khác → 404?
□ Không còn console.log (trừ server.ts), không `any`, không code bị comment
□ docs/progress.md đã có dòng kết quả đo
```

## 2. Quy ước code chung

- **Đơn giản trước.** Không thêm lớp trừu tượng khi chưa có ≥ 3 chỗ dùng.
- **Đặt tên:** file, thư mục, route, endpoint dùng `camelCase` (`/auth/forgotPassword`, `task.service.ts`). Component `PascalCase`, hook `useXxx`, hằng số `UPPER_SNAKE`, biến môi trường FE `VITE_UPPER_SNAKE`.
- **Comment tiếng Việt**, chỉ giải thích *vì sao* hoặc quy tắc nghiệp vụ.
- **Import 2 nhóm**, cách 1 dòng trống: thư viện ngoài, rồi file nội bộ.
- **Bất đồng bộ:** `async function` hoặc method `async ten() {}`; không async arrow function ở cấp module.
- **Giới hạn số dòng (vượt → tách):** BE controller 100 · BE service 200 · BE file khác 250 · FE component 200 · FE hook 150.

## 3. Lệnh

| Project | Lệnh |
|---|---|
| `project-api` | `npm run dev` · `npm run typecheck` · `npm test` · `npm run seed` · `npx prisma migrate dev` |
| `project-ui`, `project-admin` | `npm run dev` · `npm run lint` · `npm run build` |
| Hook | `node --test .claude/hooks/tests/*.test.mjs` (ở gốc repo) |

Skill: `/be-express-prisma` (cách viết backend) · `/new-endpoint` (thêm API) · `/verify` (cổng kiểm tra trước khi báo xong).
Skill giao diện (bản gốc của Anthropic): `/frontend-design` · `/theme-factory`.

## 4. Backend (`project-api`)

- Luồng: `routes/*.route.ts` → `controllers/*.controller.ts` → `services/*.service.ts` → Prisma (`src/libs/prisma.ts`). Không gọi Prisma trong controller.
- Validate bằng zod qua middleware `validate(schema, 'body'|'query'|'params')`. Schema đặt ở `src/validations/<nhóm>.validation.ts`.
- Lỗi: `throw new AppError(ERRORS.X)` với `ERRORS` trong `src/constants/errors.ts` (`{ status, code, message }`). Error handler chung trả `{ success: false, error: { code, message } }`. Thành công trả `res.success(data, status?)` → `{ success: true, data }`.
- **Quyền sở hữu:** mọi query project/task có `userId: req.user.id` trong `where`. Không thấy → 404, không trả 403.
- Ngày giờ: DB lưu UTC. Múi giờ người dùng lấy ở `req.tz` (header `X-Timezone`, mặc định `Asia/Ho_Chi_Minh`). Tính khoảng ngày bằng `src/utils/dateRange.ts`.
- Email: Brevo HTTPS API (`src/libs/mailer.ts`), biến `BREVO_API_URL`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` (= Day69). Không commit khóa.
- Test: `tests/*.test.ts`, chạy trên DB `todoist_test` (xóa sạch dữ liệu trước mỗi file). Mail trong test dùng transport giả.
- Không `SELECT *` thừa: dùng `select` khi trả dữ liệu cho client. Không query trong vòng lặp; đếm/gộp bằng `groupBy`/`_count`.

## 5. Frontend (`project-ui`, `project-admin`)

- Cấu trúc: `src/pages/<trang>/` (component trang + `components/` riêng), `src/components/` (dùng chung), `src/services/*.api.js` (gọi API), `src/hooks/`, `src/utils/`.
- Gọi API qua `src/services/http.js` (axios): tự gắn `Authorization` và `X-Timezone`, gặp 401 thì refresh một lần rồi gọi lại, refresh hỏng thì về `/login`.
- Mỗi màn hình có đủ 4 trạng thái: đang tải, rỗng, lỗi có nút thử lại, có dữ liệu. Rộng 360px không cuộn ngang.
- Priority màu: P1 `#d1453b` · P2 `#eb8909` · P3 `#246fe0` · P4 xám.
