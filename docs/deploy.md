# Deploy (chưa thực hiện)

Đề bắt buộc nộp link chạy thật. File này ghi những gì đã sẵn sàng và việc còn phải chốt.

## Đã sẵn sàng
- `prisma` và `tsx` nằm trong `dependencies`, máy chủ cài bản production vẫn migrate và chạy được.
- API đọc `PORT`, `CORS_ORIGINS`, `APP_URL` từ biến môi trường. UI và admin đọc `VITE_API_URL` lúc build.

## Lệnh trên máy chủ
| Phần | Build | Chạy |
|---|---|---|
| project-api | `npm ci` | `npx prisma migrate deploy && npm start` |
| project-ui, project-admin | `npm ci && npm run build` | phục vụ thư mục `dist`, mọi đường dẫn trả về `index.html` (nginx: `try_files $uri /index.html`) |

## Cần chốt trước khi deploy
1. Nền tảng và tài khoản dùng để deploy.
2. Email: đã dùng Brevo qua HTTPS nên không bị chặn cổng SMTP. Trên máy chủ cần đặt `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`.
3. Tài khoản test ghi công khai trong README: trên bản deploy, ai đọc repo cũng đăng nhập được admin.
