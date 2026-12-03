# project-admin

App quản trị cho Tasko. React 18 + Vite, Tailwind 4, React Query, axios, react-router.

- **Deploy:** chưa deploy đợt này. Local: `http://localhost:5174`.
- **Tài khoản test:** `admin@todo.local` / `Admin@123` (tạo bởi `npm run seed` ở project-api).

## Chạy

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev
```

## Tính năng

| Màn hình | Làm được |
|---|---|
| Đăng nhập | Chỉ tài khoản `ADMIN` vào được. Đăng nhập đúng mật khẩu nhưng là USER thì bị từ chối và đăng xuất phiên đó ngay |
| Thống kê | Tổng user, user mới trong 7 ngày, số user bị khóa, tổng task, đã xong (%), quá hạn; biểu đồ cột task theo P1–P4; top 5 user nhiều task |
| Người dùng | Bảng user (vai trò, trạng thái, số project/task, ngày tạo), tìm theo email, phân trang 10 dòng, khóa/mở khóa có xác nhận |

- Khóa một user: user đó bị đăng xuất ngay ở request kế tiếp trên project-ui, và không đăng nhập lại được.
- Admin không có nút tự khóa mình; API cũng chặn bằng lỗi `CANNOT_LOCK_SELF`.
- Số liệu thống kê đều do API đếm bằng `count` / `groupBy` / `_count` của Prisma; FE chỉ hiển thị.
- Token lưu ở khóa localStorage riêng (`taskoAdmin.*`), nên đăng nhập admin và user cùng lúc trên một trình duyệt không đè nhau.
