import 'dotenv/config';

// Cấu hình MySQL đọc từ biến DB_*. Khi chạy test (NODE_ENV=test) dùng DB_NAME_TEST để không đụng dữ liệu dev.
export function dbConfig() {
  const isTest = process.env.NODE_ENV === 'test';

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: (isTest ? process.env.DB_NAME_TEST : process.env.DB_NAME) || 'todoist_day69',
    // MySQL 8 ở máy: cho driver xin khóa RSA khi đăng nhập bằng caching_sha2_password
    allowPublicKeyRetrieval: true,
  };
}

export function databaseUrl() {
  const { host, port, user, password, database } = dbConfig();
  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
}
