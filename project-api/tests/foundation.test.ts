import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { createApp } from '../src/app.js';
import { auth, requireRole } from '../src/middlewares/auth.js';
import { responseHelpers, timezone } from '../src/middlewares/common.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { validate } from '../src/middlewares/validate.js';
import { createUser } from './helpers.js';

// App nhỏ chỉ để thử chuỗi middleware dùng chung (T1.3)
function middlewareApp() {
  const app = express();
  app.use(express.json(), responseHelpers, timezone);
  app.get('/me', auth, function me(req, res) {
    res.success({ id: req.user?.id, tz: req.tz });
  });
  app.get('/admin', auth, requireRole('ADMIN'), function admin(_req, res) {
    res.success('ok');
  });
  app.post('/echo', validate(z.object({ name: z.string().trim().min(1) })), function echo(req, res) {
    res.success(req.valid.body);
  });
  app.use(errorHandler);
  return app;
}

describe('T1.1 health', () => {
  it('GET /api/health trả db up', async () => {
    const res = await request(createApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { status: 'ok', db: 'up' } });
  });

  it('đường dẫn không tồn tại → 404 ROUTE_NOT_FOUND', async () => {
    const res = await request(createApp()).get('/api/khongCo');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});

describe('T1.3 middleware dùng chung', () => {
  const app = middlewareApp();

  it('thiếu token → 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/me');
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, error: { code: 'UNAUTHORIZED' } });
  });

  it('token rác → 401 TOKEN_INVALID', async () => {
    const res = await request(app).get('/me').set('Authorization', 'Bearer abc');
    expect(res.body.error.code).toBe('TOKEN_INVALID');
  });

  it('user thường gọi route admin → 403', async () => {
    const { auth: headers } = await createUser();
    const res = await request(app).get('/admin').set(headers);
    expect(res.status).toBe(403);
  });

  it('user bị khóa dùng token còn hạn → 403 ACCOUNT_LOCKED', async () => {
    const { auth: headers } = await createUser({ isLocked: true });
    const res = await request(app).get('/me').set(headers);
    expect(res.body.error.code).toBe('ACCOUNT_LOCKED');
  });

  it('body sai → 400 VALIDATION_ERROR kèm details; body đúng được trim', async () => {
    const bad = await request(app).post('/echo').send({ name: '' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.details[0].path).toBe('name');

    const good = await request(app).post('/echo').send({ name: '  Lan  ' });
    expect(good.body.data).toEqual({ name: 'Lan' });
  });

  it('X-Timezone hợp lệ được dùng, sai thì về Asia/Ho_Chi_Minh', async () => {
    const { auth: headers } = await createUser();
    const ok = await request(app).get('/me').set(headers).set('X-Timezone', 'Europe/London');
    const bad = await request(app).get('/me').set(headers).set('X-Timezone', 'Sao/Hoa');
    expect(ok.body.data.tz).toBe('Europe/London');
    expect(bad.body.data.tz).toBe('Asia/Ho_Chi_Minh');
  });
});
