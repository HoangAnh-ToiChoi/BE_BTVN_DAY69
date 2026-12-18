# project-ui

App quản lý công việc cho người dùng (Tasko). React 18 + Vite, Tailwind 4, React Query, axios, react-router, date-fns.

- **Deploy:** chưa deploy đợt này. Local: `http://localhost:5173`.
- **Tài khoản test:** `user@todo.local` / `User@1234` (có sẵn 3 project, 16 task, sub-task 3 tầng sau khi API chạy `npm run seed`).

## Chạy

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev
```

`npm run lint` · `npm run build` phải ra 0 lỗi trước khi merge.

## Tính năng

| Màn hình | Người dùng làm được |
|---|---|
| Đăng ký / Đăng nhập / Xác thực email / Quên + đặt lại mật khẩu | Chưa xác thực email thì đăng nhập sẽ báo lỗi kèm nút "Gửi lại email" |
| Sidebar | Ô tìm kiếm, Hôm nay / Sắp tới / Quá hạn (có số đếm), danh sách project có chấm màu và số task chưa xong |
| Project | Cây task 3 tầng: thêm, sửa tại chỗ, tick, xóa (có xác nhận "kèm N task con"). Đổi tên/màu và xóa project |
| Hôm nay | Task có deadline hôm nay (cả task đã xong, hiện gạch ngang). Thêm task kèm chọn project |
| Sắp tới | 7 ngày, chia nhóm theo ngày |
| Quá hạn | Task chưa xong đã qua deadline, cũ nhất lên đầu |
| Tìm kiếm | Theo tên task trong mọi project, kèm tên project và task cha |

Mỗi màn hình có đủ 4 trạng thái: đang tải (skeleton), rỗng, lỗi (có nút Thử lại), có dữ liệu. Rộng 360px không bị cuộn ngang; ở màn hẹp, sidebar trượt ra từ nút menu.

## Cách hoạt động

- **`src/services/http.js`:** axios tự gắn `Authorization` và `X-Timezone` (múi giờ trình duyệt). Gặp 401 thì gọi refresh **một lần** cho mọi request đang chờ, rồi gọi lại. Refresh hỏng thì về `/login`. Tài khoản bị khóa thì về `/login?reason=locked`.
- **React Query** giữ dữ liệu server. Sau mỗi thao tác sửa task/project thì làm mới mọi query, vì một task đổi có thể ảnh hưởng nhiều view cùng lúc (Today, Upcoming, Overdue, số đếm sidebar).
- **Deadline:** form gửi `{ date, time? }` theo giờ địa phương; BE tự đổi ra UTC theo `X-Timezone`.
- **Mất kết nối API:** vẫn giữ phiên (user lưu ở localStorage), các trang hiện lỗi kèm nút Thử lại thay vì đăng xuất.
