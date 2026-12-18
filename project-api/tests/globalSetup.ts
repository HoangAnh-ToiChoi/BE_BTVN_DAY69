import { execSync } from 'node:child_process';

// Chạy một lần trước toàn bộ test: đưa DB test (DB_NAME_TEST) lên đúng migration mới nhất.
export default function globalSetup() {
  execSync('npx prisma migrate deploy', { stdio: 'ignore', env: { ...process.env, NODE_ENV: 'test' } });
}
