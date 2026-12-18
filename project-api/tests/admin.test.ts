import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';
import { prisma } from '../src/libs/prisma.js';
import { createUser, PASSWORD } from './helpers.js';

const app = createApp();

let admin: Awaited<ReturnType<typeof createUser>>;
let lan: Awaited<ReturnType<typeof createUser>>;
let minh: Awaited<ReturnType<typeof createUser>>;

async function addTasks(owner: Awaited<ReturnType<typeof createUser>>, specs: { priority: number; done?: boolean; overdue?: boolean }[]) {
  const project = await prisma.project.create({ data: { name: 'P', color: '#000000', userId: owner.user.id } });
  const yesterday = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  for (const spec of specs) {
    await prisma.task.create({
      data: { title: 't', priority: spec.priority, isCompleted: Boolean(spec.done), dueAt: spec.overdue ? yesterday : null, projectId: project.id, userId: owner.user.id },
    });
  }
}

beforeAll(async () => {
  admin = await createUser({ role: 'ADMIN', email: 'admin@test.local' });
  lan = await createUser({ email: 'lan@test.local' });
  minh = await createUser({ email: 'minh@test.local' });
  // Lan 3 task (1 xong, 1 quá hạn), Minh 1 task — biết trước để so số thống kê
  await addTasks(lan, [{ priority: 1, done: true }, { priority: 1, overdue: true }, { priority: 4 }]);
  await addTasks(minh, [{ priority: 2 }]);
});

describe('T4.1 danh sách user + khóa', () => {
  it('user thường gọi API admin → 403', async () => {
    const res = await request(app).get('/api/admin/users').set(lan.auth);
    expect(res.status).toBe(403);
  });

  it('phân trang, tìm theo email, không lộ passwordHash', async () => {
    const page = await request(app).get('/api/admin/users').query({ page: 1, pageSize: 2 }).set(admin.auth);
    expect(page.body.data).toMatchObject({ total: 3, totalPages: 2, page: 1 });
    expect(page.body.data.items).toHaveLength(2);
    expect(page.body.data.items[0].passwordHash).toBeUndefined();

    const search = await request(app).get('/api/admin/users').query({ q: 'LAN@' }).set(admin.auth);
    expect(search.body.data.items).toHaveLength(1);
    expect(search.body.data.items[0]).toMatchObject({ email: 'lan@test.local', taskCount: 3, projectCount: 1 });
  });

  it('admin tự khóa mình → 400; id không tồn tại → 404', async () => {
    const self = await request(app).patch(`/api/admin/users/${admin.user.id}/lock`).set(admin.auth).send({ isLocked: true });
    expect(self.body.error.code).toBe('CANNOT_LOCK_SELF');
    const missing = await request(app).patch('/api/admin/users/khongco/lock').set(admin.auth).send({ isLocked: true });
    expect(missing.status).toBe(404);
  });

  it('khóa Minh: token cũ bị chặn ngay, đăng nhập bị chặn; mở khóa thì đăng nhập lại được', async () => {
    const locked = await request(app).patch(`/api/admin/users/${minh.user.id}/lock`).set(admin.auth).send({ isLocked: true });
    expect(locked.body.data.isLocked).toBe(true);

    const blocked = await request(app).get('/api/projects').set(minh.auth);
    expect(blocked.body.error.code).toBe('ACCOUNT_LOCKED');
    expect((await request(app).post('/api/auth/login').send({ email: 'minh@test.local', password: PASSWORD })).status).toBe(403);

    await request(app).patch(`/api/admin/users/${minh.user.id}/lock`).set(admin.auth).send({ isLocked: false });
    expect((await request(app).post('/api/auth/login').send({ email: 'minh@test.local', password: PASSWORD })).status).toBe(200);
  });
});

describe('T4.2 thống kê', () => {
  it('số liệu khớp dữ liệu đã biết trước', async () => {
    const res = await request(app).get('/api/admin/stats').set(admin.auth);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      users: { total: 3, newLast7Days: 3, locked: 0 },
      tasks: { total: 4, completed: 1, open: 3, overdue: 1 },
      byPriority: [
        { priority: 1, count: 2 },
        { priority: 2, count: 1 },
        { priority: 3, count: 0 },
        { priority: 4, count: 1 },
      ],
      topUsers: [
        { id: lan.user.id, email: 'lan@test.local', name: lan.user.name, taskCount: 3 },
        { id: minh.user.id, email: 'minh@test.local', name: minh.user.name, taskCount: 1 },
      ],
    });
  });
});
