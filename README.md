# Tasko — Clone Todoist (BTVN Day 69)

Quản lý công việc cá nhân theo kiểu Todoist: **Projects → Tasks → Sub-tasks (3 tầng)**, deadline (ngày, có thể kèm giờ), priority P1–P4, ba view Today / Upcoming / Overdue và tìm kiếm xuyên project. Có app quản trị riêng.

| Thư mục | Vai trò | Công nghệ | Cổng local |
|---|---|---|---|
| [`project-api`](project-api/README.md) | REST API | Express 5 + TypeScript, Prisma 7, MySQL 8 | 3000 |
| [`project-ui`](project-ui/README.md) | App cho người dùng | React 18 + Vite, Tailwind 4, React Query | 5173 |
| [`project-admin`](project-admin/README.md) | App quản trị | React 18 + Vite, Tailwind 4, React Query | 5174 |

## Deploy

Đã deploy trên Railway:

| Phần | Link |
|---|---|
| App người dùng | https://ui-production-01aa5d7a.up.railway.app |
| App quản trị | https://admin-production-f586e125.up.railway.app |
| API (kiểm tra) | https://api-production-a0e7abee.up.railway.app/api/health |

Tài khoản để chấm ở mục dưới. Cách deploy: [docs/deploy.md](docs/deploy.md).

## Tài khoản test (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu | Dùng ở |
|---|---|---|---|
| Admin | `admin@todo.local` | `Admin@123` | project-admin |
| User (có sẵn 3 project, 16 task, sub-task 3 tầng) | `user@todo.local` | `User@1234` | project-ui |
| User | `minh@todo.local` | `User@1234` | project-ui |

## Chạy local nhanh

Cần Node 22.12 trở lên (hoặc 24) và MySQL 8 đang chạy ở cổng 3306.

```bash
# 1. API
cd project-api
cp .env.example .env              # điền DB_USER, DB_PASS, JWT_ACCESS_SECRET (và BREVO_API_KEY, BREVO_SENDER_EMAIL nếu muốn gửi mail thật)
npm install                       # tự chạy prisma generate
npx prisma migrate deploy         # tạo DB + bảng
npm run seed                      # tạo 3 tài khoản test + dữ liệu mẫu
npm run dev                       # http://localhost:3000/api/health

# 2. App người dùng (terminal khác)
cd project-ui && cp .env.example .env && npm install && npm run dev      # http://localhost:5173

# 3. App quản trị (terminal khác)
cd project-admin && cp .env.example .env && npm install && npm run dev   # http://localhost:5174
```

Chưa điền BREVO_API_KEY thì email xác thực và đặt lại mật khẩu **in link ra terminal của API**, bấm link đó là được.

## Ba quyết định kỹ thuật chính

1. **Xoá task cha → cascade** (task con và cháu bị xoá theo). Lý do và cách làm: [project-api/README.md](project-api/README.md#xoá-task-cha-cascade-hay-set-null).
2. **Múi giờ theo trình duyệt**: FE gửi header `X-Timezone`, BE tính "hôm nay" theo múi giờ đó.
3. **MySQL thay vì PostgreSQL (mình chủ động chọn)**: đề gợi ý PostgreSQL, mình chọn MySQL cho đồng bộ với môi trường các bài trước. Prisma che gần hết khác biệt; điểm khác đáng kể nằm ở phần collation khi tìm kiếm.

## Tài liệu

- `docs/spec.md`: phạm vi (làm / không làm), dữ liệu, quy tắc nghiệp vụ, danh sách task kèm tiêu chí đo.
- `docs/progress.md`: nhật ký đo từng task (mỗi task tối đa 3 lần thử).
- `CLAUDE.md` + `.claude/`: quy ước, hook và skill cho Claude Code.
