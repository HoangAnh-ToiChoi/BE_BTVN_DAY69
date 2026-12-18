import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';
import { prisma } from '../src/libs/prisma.js';
import { createUser } from './helpers.js';

const app = createApp();
const VN = { 'X-Timezone': 'Asia/Ho_Chi_Minh' };

let owner: Awaited<ReturnType<typeof createUser>>;
let projectId: string;

async function createTask(body: Record<string, unknown>, headers = owner.auth) {
  return request(app).post('/api/tasks').set(headers).set(VN).send({ projectId, ...body });
}

beforeAll(async () => {
  owner = await createUser();
  const project = await request(app).post('/api/projects').set(owner.auth).send({ name: 'Công việc', color: '#db4c3f' });
  projectId = project.body.data.id;
});

describe('T3.2 task CRUD + complete', () => {
  it('tạo task đủ trường; deadline có giờ lưu UTC đúng', async () => {
    const res = await createTask({ title: 'Nộp báo cáo', description: 'Gửi thầy', priority: 1, due: { date: '2026-12-05', time: '14:30' } });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ title: 'Nộp báo cáo', priority: 1, hasTime: true, depth: 1, isCompleted: false });
    expect(res.body.data.dueAt).toBe('2026-12-05T07:30:00.000Z');
  });

  it('deadline chỉ có ngày → 00:00 giờ VN, hasTime=false; sửa due=null thì xóa deadline', async () => {
    const res = await createTask({ title: 'Đi chợ', due: { date: '2026-12-05' } });
    expect(res.body.data).toMatchObject({ dueAt: '2026-12-04T17:00:00.000Z', hasTime: false, priority: 4 });

    const cleared = await request(app).patch(`/api/tasks/${res.body.data.id}`).set(owner.auth).send({ due: null, title: 'Đi siêu thị' });
    expect(cleared.body.data).toMatchObject({ dueAt: null, title: 'Đi siêu thị' });
  });

  it('priority ngoài 1–4, ngày không tồn tại, thiếu project → 400', async () => {
    expect((await createTask({ title: 'X', priority: 5 })).status).toBe(400);
    expect((await createTask({ title: 'X', due: { date: '2026-02-30' } })).status).toBe(400);
    expect((await request(app).post('/api/tasks').set(owner.auth).send({ title: 'X' })).status).toBe(400);
  });

  it('tạo task vào project người khác, sửa task người khác → 404', async () => {
    const other = await createUser();
    expect((await createTask({ title: 'Lén' }, other.auth)).status).toBe(404);

    const mine = await createTask({ title: 'Của tôi' });
    const res = await request(app).patch(`/api/tasks/${mine.body.data.id}`).set(other.auth).send({ title: 'Đổi' });
    expect(res.status).toBe(404);
  });

  it('complete có completedAt, bỏ complete thì completedAt null', async () => {
    const task = await createTask({ title: 'Tick' });
    const done = await request(app).patch(`/api/tasks/${task.body.data.id}/complete`).set(owner.auth).send({ isCompleted: true });
    expect(done.body.data.completedAt).not.toBeNull();
    const undo = await request(app).patch(`/api/tasks/${task.body.data.id}/complete`).set(owner.auth).send({ isCompleted: false });
    expect(undo.body.data).toMatchObject({ isCompleted: false, completedAt: null });
  });
});

describe('T3.3 sub-task 3 tầng, tick độc lập, cascade', () => {
  it('gốc → con → cháu được; con của cháu → 400 TASK_DEPTH_EXCEEDED; con theo project của cha', async () => {
    const root = await createTask({ title: 'Đồ án' });
    const child = await createTask({ title: 'Viết API', parentId: root.body.data.id, projectId: 'bo-qua' });
    expect(child.body.data).toMatchObject({ depth: 2, projectId });

    const grandchild = await createTask({ title: 'Route login', parentId: child.body.data.id });
    expect(grandchild.status).toBe(201);
    expect(grandchild.body.data.depth).toBe(3);

    const tooDeep = await createTask({ title: 'Quá sâu', parentId: grandchild.body.data.id });
    expect(tooDeep.status).toBe(400);
    expect(tooDeep.body.error.code).toBe('TASK_DEPTH_EXCEEDED');
  });

  it('tick cha không tick con và ngược lại', async () => {
    const root = await createTask({ title: 'Cha' });
    const child = await createTask({ title: 'Con', parentId: root.body.data.id });

    await request(app).patch(`/api/tasks/${root.body.data.id}/complete`).set(owner.auth).send({ isCompleted: true });
    expect((await prisma.task.findUnique({ where: { id: child.body.data.id } }))?.isCompleted).toBe(false);

    await request(app).patch(`/api/tasks/${root.body.data.id}/complete`).set(owner.auth).send({ isCompleted: false });
    await request(app).patch(`/api/tasks/${child.body.data.id}/complete`).set(owner.auth).send({ isCompleted: true });
    expect((await prisma.task.findUnique({ where: { id: root.body.data.id } }))?.isCompleted).toBe(false);
  });

  it('GET /projects/:id/tasks trả cây lồng 3 cấp; xóa gốc thì cả nhánh mất', async () => {
    const project = await request(app).post('/api/projects').set(owner.auth).send({ name: 'Cây', color: '#058527' });
    const pid = project.body.data.id;
    const root = await createTask({ title: 'A', projectId: pid });
    const child = await createTask({ title: 'A.1', parentId: root.body.data.id });
    await createTask({ title: 'A.1.a', parentId: child.body.data.id });
    await createTask({ title: 'A.2', parentId: root.body.data.id });

    const tree = await request(app).get(`/api/projects/${pid}/tasks`).set(owner.auth);
    expect(tree.body.data.tasks).toHaveLength(1);
    expect(tree.body.data.tasks[0].children.map((t: { title: string }) => t.title)).toEqual(['A.1', 'A.2']);
    expect(tree.body.data.tasks[0].children[0].children[0].title).toBe('A.1.a');

    const removed = await request(app).delete(`/api/tasks/${root.body.data.id}`).set(owner.auth);
    expect(removed.body.data.deletedSubtasks).toBe(3);
    expect(await prisma.task.count({ where: { projectId: pid } })).toBe(0);
  });
});
