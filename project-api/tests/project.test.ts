import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';
import { prisma } from '../src/libs/prisma.js';
import { createUser } from './helpers.js';

const app = createApp();

describe('T3.1 project CRUD + quyền sở hữu', () => {
  it('tạo, liệt kê kèm số task chưa xong, đổi tên/màu', async () => {
    const { auth } = await createUser();
    const created = await request(app).post('/api/projects').set(auth).send({ name: ' Học tập ', color: '#246FE0' });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ name: 'Học tập', color: '#246fe0' });

    const id = created.body.data.id;
    await request(app).post('/api/tasks').set(auth).send({ title: 'Đọc sách', projectId: id });
    const done = await request(app).post('/api/tasks').set(auth).send({ title: 'Xong rồi', projectId: id });
    await request(app).patch(`/api/tasks/${done.body.data.id}/complete`).set(auth).send({ isCompleted: true });

    const list = await request(app).get('/api/projects').set(auth);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].openTaskCount).toBe(1);

    const updated = await request(app).patch(`/api/projects/${id}`).set(auth).send({ color: '#d1453b' });
    expect(updated.body.data).toMatchObject({ name: 'Học tập', color: '#d1453b' });
  });

  it('màu sai định dạng, tên trống → 400', async () => {
    const { auth } = await createUser();
    const res = await request(app).post('/api/projects').set(auth).send({ name: '', color: 'red' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toHaveLength(2);
  });

  it('user B không thấy, không sửa, không xóa được project của A → 404', async () => {
    const a = await createUser();
    const b = await createUser();
    const project = await request(app).post('/api/projects').set(a.auth).send({ name: 'Riêng A', color: '#000000' });
    const id = project.body.data.id;

    expect((await request(app).get('/api/projects').set(b.auth)).body.data).toHaveLength(0);
    expect((await request(app).patch(`/api/projects/${id}`).set(b.auth).send({ name: 'Hack' })).status).toBe(404);
    expect((await request(app).delete(`/api/projects/${id}`).set(b.auth)).status).toBe(404);
    expect((await request(app).get(`/api/projects/${id}/tasks`).set(b.auth)).status).toBe(404);
  });

  it('xóa project → toàn bộ task bên trong mất theo', async () => {
    const { auth } = await createUser();
    const project = await request(app).post('/api/projects').set(auth).send({ name: 'Tạm', color: '#123456' });
    const id = project.body.data.id;
    const root = await request(app).post('/api/tasks').set(auth).send({ title: 'Gốc', projectId: id });
    await request(app).post('/api/tasks').set(auth).send({ title: 'Con', parentId: root.body.data.id });

    const res = await request(app).delete(`/api/projects/${id}`).set(auth);
    expect(res.status).toBe(200);
    expect(await prisma.task.count({ where: { projectId: id } })).toBe(0);
  });
});
