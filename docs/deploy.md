# Deploy (Railway, project `tasko-day69`)

| Service | Link | Ghi chú |
|---|---|---|
| api | https://api-production-a0e7abee.up.railway.app/api | Trước mỗi lần deploy chạy `npx prisma migrate deploy`; healthcheck `/api/health` |
| ui | https://ui-production-01aa5d7a.up.railway.app | Build Vite, `VITE_API_URL` trỏ về api |
| admin | https://admin-production-f586e125.up.railway.app | Như ui |
| MySQL | chỉ truy cập nội bộ | Ổ dữ liệu riêng |

## Biến môi trường
- api: `NODE_ENV`, `PORT`, `DB_*` (tham chiếu service MySQL), `JWT_ACCESS_SECRET`, `APP_URL`, `CORS_ORIGINS`, `BREVO_*`.
- ui, admin: `PORT`, `VITE_API_URL` (đổi thì phải build lại).

## Cập nhật bản deploy
Code đẩy lên bằng Railway CLI, **không tự deploy khi push GitHub**:

```bash
railway up ./project-api --path-as-root -s api
railway up ./project-ui --path-as-root -s ui
railway up ./project-admin --path-as-root -s admin
```

Chạy từ một bản code sạch (không kèm `.env`, `node_modules`).

## Lưu ý
Mật khẩu tài khoản test nằm công khai trong README. Chấm xong nên đổi mật khẩu admin hoặc tắt project.
