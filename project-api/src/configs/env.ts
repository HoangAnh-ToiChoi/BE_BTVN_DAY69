import 'dotenv/config';

// Đọc biến môi trường một lần lúc khởi động; thiếu biến bắt buộc thì dừng app ngay thay vì lỗi giữa chừng.
function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Thiếu biến môi trường ${name} (xem .env.example)`);
  return value;
}

export const env = {
  port: Number(process.env.PORT || 3000),
  isTest: process.env.NODE_ENV === 'test',
  jwtAccessSecret: required('JWT_ACCESS_SECRET'),
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || '15m',
  refreshTtlDays: Number(process.env.REFRESH_TTL_DAYS || 7),
  appUrl: process.env.APP_URL || 'http://localhost:5173',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map((origin) => origin.trim()),
  // Tên biến theo quy ước Nodemailer + Gmail của các bài trước (MAIL_*, GOOGLE_API_PASSWORD = App Password)
  smtp: {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.MAIL_PORT || 587),
    secure: process.env.MAIL_SECURE === 'true',
    user: process.env.MAIL_AUTH_USER || '',
    pass: (process.env.GOOGLE_API_PASSWORD || '').replace(/\s/g, ''),
  },
};
