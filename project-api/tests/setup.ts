import { afterAll, beforeAll } from 'vitest';

import { prisma } from '../src/libs/prisma.js';

// Mỗi file test bắt đầu với DB trống. Xóa users là đủ: projects, tasks, tokens cascade theo.
beforeAll(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
