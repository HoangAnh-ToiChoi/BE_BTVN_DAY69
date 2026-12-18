import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app.js';
import { createUser } from './helpers.js';

const app = createApp();
const VN = { 'X-Timezone': 'Asia/Ho_Chi_Minh' };
const UTC = { 'X-Timezone': 'UTC' };

// "Bây giờ" = 17:30 UTC ngày 04/12 = 00:30 ngày 05/12 giờ Việt Nam (đã sang ngày mới ở VN, UTC vẫn là hôm qua)
const NOW = new Date('2026-12-04T17:30:00.000Z');

let user: Awaited<ReturnType<typeof createUser>>;
let projectId: string;

async function task(title: string, due: Record<string, string> | null, extra: Record<string, unknown> = {}) {
  const res = await request(app).post('/api/tasks').set(user.auth).set(VN).send({ title, projectId, due, ...extra });
  return res.body.data;
}

function titles(tasks: { title: string }[]) {
  return tasks.map((t) => t.title).sort();
}

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);

  user = await createUser();
  projectId = (await request(app).post('/api/projects').set(user.auth).send({ name: 'Cá nhân', color: '#246fe0' })).body.data.id;

  await task('Hôm nay chỉ ngày', { date: '2026-12-05' });
  await task('Hôm nay 9h', { date: '2026-12-05', time: '09:00' });
  const done = await task('Hôm nay đã xong', { date: '2026-12-05' });
  await request(app).patch(`/api/tasks/${done.id}/complete`).set(user.auth).send({ isCompleted: true });
  await task('Tối qua 23h', { date: '2026-12-04', time: '23:00' });
  await task('Hôm qua chỉ ngày', { date: '2026-12-04' });
  const root = await task('Ngày mai', { date: '2026-12-06' });
  await task('Con ngày 11', { date: '2026-12-11' }, { parentId: root.id });
  await task('Ngày 12 ngoài 7 ngày', { date: '2026-12-12' });
  await task('Không deadline', null);
});

afterAll(() => {
  vi.useRealTimers();
});

describe('T3.4 Today / Upcoming / Overdue theo múi giờ', () => {
  it('Today (VN) = các task ngày 05/12, gồm cả task đã xong, kèm project', async () => {
    const res = await request(app).get('/api/tasks/today').set(user.auth).set(VN);
    expect(titles(res.body.data)).toEqual(['Hôm nay 9h', 'Hôm nay chỉ ngày', 'Hôm nay đã xong']);
    expect(res.body.data[0].project).toMatchObject({ id: projectId, name: 'Cá nhân' });
  });

  it('Cùng thời điểm, tz=UTC thì "hôm nay" là 04/12 → task 23h tối qua (giờ VN) nằm trong Today', async () => {
    const res = await request(app).get('/api/tasks/today').set(user.auth).set(UTC);
    expect(titles(res.body.data)).toContain('Tối qua 23h');
    expect(titles(res.body.data)).not.toContain('Hôm nay 9h');
  });

  it('Overdue (VN) = chưa xong và đã quá hạn, cũ nhất trước', async () => {
    const res = await request(app).get('/api/tasks/overdue').set(user.auth).set(VN);
    expect(res.body.data.map((t: { title: string }) => t.title)).toEqual(['Hôm qua chỉ ngày', 'Tối qua 23h']);
  });

  it('Task chỉ có ngày hôm nay chưa bị tính quá hạn dù đã qua 00:00', async () => {
    const res = await request(app).get('/api/tasks/overdue').set(user.auth).set(VN);
    expect(titles(res.body.data)).not.toContain('Hôm nay chỉ ngày');
  });

  it('Upcoming luôn 7 nhóm 05→11/12, nhóm theo ngày VN, có sub-task, bỏ task đã xong và ngoài 7 ngày', async () => {
    const res = await request(app).get('/api/tasks/upcoming').set(user.auth).set(VN);
    const groups = res.body.data as { date: string; tasks: { title: string; parent: { title: string } | null }[] }[];

    expect(groups.map((g) => g.date)).toEqual(['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']);
    expect(titles(groups[0].tasks)).toEqual(['Hôm nay 9h', 'Hôm nay chỉ ngày']);
    expect(titles(groups[1].tasks)).toEqual(['Ngày mai']);
    expect(groups[2].tasks).toEqual([]);
    expect(groups[6].tasks[0]).toMatchObject({ title: 'Con ngày 11', parent: { title: 'Ngày mai' } });
  });
});

describe('T3.5 tìm kiếm', () => {
  it('không phân biệt hoa thường, xuyên project, không lộ task người khác', async () => {
    const other = await createUser();
    const otherProject = (await request(app).post('/api/projects').set(other.auth).send({ name: 'B', color: '#000000' })).body.data.id;
    await request(app).post('/api/tasks').set(other.auth).send({ title: 'Làm đồ án của B', projectId: otherProject });

    const secondProject = (await request(app).post('/api/projects').set(user.auth).send({ name: 'Học tập', color: '#058527' })).body.data.id;
    await request(app).post('/api/tasks').set(user.auth).send({ title: 'Làm ĐỒ ÁN', projectId: secondProject });
    await request(app).post('/api/tasks').set(user.auth).send({ title: 'đồ án nhóm', projectId });

    const res = await request(app).get('/api/tasks/search').query({ q: 'đồ án' }).set(user.auth);
    expect(titles(res.body.data)).toEqual(['Làm ĐỒ ÁN', 'đồ án nhóm']);
    expect(res.body.data.find((t: { title: string }) => t.title === 'Làm ĐỒ ÁN').project.name).toBe('Học tập');
  });

  it('q rỗng → 400', async () => {
    const res = await request(app).get('/api/tasks/search').query({ q: '  ' }).set(user.auth);
    expect(res.status).toBe(400);
  });
});
