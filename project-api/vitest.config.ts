import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: { NODE_ENV: 'test' },
    globalSetup: ['tests/globalSetup.ts'],
    setupFiles: ['tests/setup.ts'],
    // Mọi file test dùng chung một DB test nên chạy lần lượt
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000,
  },
});
