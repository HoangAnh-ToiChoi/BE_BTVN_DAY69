---
name: new-endpoint
description: Thêm endpoint hoặc nhóm API cho project-api đúng luồng route → controller → service → prisma, kèm validation zod, mã lỗi và test vitest/supertest. Dùng khi cần thêm API, route mới, hoặc người dùng gõ /new-endpoint <mô tả>.
argument-hint: "<nhóm> <METHOD> <đường dẫn> — mô tả"
---

# Endpoint mới — project-api

Đọc mục 4 CLAUDE.md và skill `be-express-prisma`. Mẫu tham chiếu: `src/routes/project.route.ts`, `src/controllers/project.controller.ts`, `src/services/project.service.ts`, `tests/project.test.ts`.

## 0. Làm rõ (hỏi nếu `$ARGUMENTS` chưa nói)
- Ai được gọi: công khai / `auth` / `requireRole('ADMIN')`?
- Dữ liệu thuộc user? → `where` có `userId`, không thấy thì 404.
- Cần đổi schema? → sửa `prisma/schema.prisma`, chạy `npx prisma migrate dev --name <tên>` trước.

## 1. Thứ tự viết (test trước)
1. `src/validations/<nhóm>.validation.ts`: schema zod, xuất type bằng `z.infer`.
2. `tests/<nhóm>.test.ts`: ca đúng, đầu vào sai (400), không quyền hoặc không tìm thấy (401/403/404). Chạy `npm test` → đỏ.
3. `src/constants/errors.ts`: thêm mã lỗi mới nếu cần.
4. `src/services/<nhóm>.service.ts`: nghiệp vụ, nhận `userId` làm tham số đầu, ném `AppError`.
5. `src/controllers/<nhóm>.controller.ts`: lấy input, gọi service, `res.success(data)`. Không try/catch.
6. `src/routes/<nhóm>.route.ts`: khai báo middleware, gắn vào `src/routes/index.ts`.

## 2. Kết thúc
Chạy `/verify`. Báo lại: file đã tạo, route + quyền, mã lỗi mới, số test thêm vào.
