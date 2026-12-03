import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';
import { outbox } from '../src/libs/mailer.js';
import { prisma } from '../src/libs/prisma.js';
import { createUser, PASSWORD } from './helpers.js';

const app = createApp();

function tokenFromLastMail() {
  const html = outbox.at(-1)?.html ?? '';
  return html.match(/token=([a-f0-9]{64})/)?.[1] ?? '';
}

async function login(email: string, password = PASSWORD) {
  return request(app).post('/api/auth/login').send({ email, password });
}

beforeEach(() => {
  outbox.length = 0;
});

describe('T2.1 đăng ký', () => {
  it('đăng ký đúng → 201, user chưa xác thực, có 1 mail chứa link', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Lan', email: ' LAN@Test.local ', password: 'matkhau123' });
    expect(res.status).toBe(201);
    expect(res.body.data.user).toMatchObject({ email: 'lan@test.local', isVerified: false });
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const tokens = await prisma.authToken.count({ where: { userId: res.body.data.user.id, type: 'VERIFY_EMAIL' } });
    expect(tokens).toBe(1);
    expect(outbox).toHaveLength(1);
    expect(outbox[0].to).toBe('lan@test.local');
    expect(tokenFromLastMail()).toHaveLength(64);
  });

  it('email trùng → 409 EMAIL_TAKEN', async () => {
    const { user } = await createUser();
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: user.email, password: 'matkhau123' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('mật khẩu ngắn, email sai → 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: 'sai', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toHaveLength(2);
  });
});

describe('T2.2 xác thực email', () => {
  it('token đúng → isVerified; dùng lại → 400; resend tạo token mới', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Mai', email: 'mai@test.local', password: 'matkhau123' });
    const first = tokenFromLastMail();

    const blocked = await login('mai@test.local', 'matkhau123');
    expect(blocked.body.error.code).toBe('EMAIL_NOT_VERIFIED');

    await request(app).post('/api/auth/resendVerification').send({ email: 'mai@test.local' });
    const second = tokenFromLastMail();
    const old = await request(app).post('/api/auth/verifyEmail').send({ token: first });
    expect(old.status).toBe(400);

    const ok = await request(app).post('/api/auth/verifyEmail').send({ token: second });
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.isVerified).toBe(true);

    const reused = await request(app).post('/api/auth/verifyEmail').send({ token: second });
    expect(reused.body.error.code).toBe('TOKEN_EXPIRED_OR_USED');
  });

  it('token hết hạn → 400', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Hoa', email: 'hoa@test.local', password: 'matkhau123' });
    const token = tokenFromLastMail();
    await prisma.authToken.updateMany({ where: { type: 'VERIFY_EMAIL' }, data: { expiresAt: new Date(Date.now() - 1000) } });

    const res = await request(app).post('/api/auth/verifyEmail').send({ token });
    expect(res.status).toBe(400);
  });
});

describe('T2.3 đăng nhập / refresh / đăng xuất', () => {
  it('sai mật khẩu và email lạ đều → 401 INVALID_CREDENTIALS', async () => {
    const { user } = await createUser();
    expect((await login(user.email, 'saimatkhau')).body.error.code).toBe('INVALID_CREDENTIALS');
    expect((await login('khongco@test.local')).status).toBe(401);
  });

  it('bị khóa → 403 ACCOUNT_LOCKED', async () => {
    const { user } = await createUser({ isLocked: true });
    const res = await login(user.email);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_LOCKED');
  });

  it('đăng nhập → me → refresh xoay vòng → logout chặn refresh', async () => {
    const { user } = await createUser();
    const res = await login(user.email);
    expect(res.status).toBe(200);
    const { accessToken, refreshToken } = res.body.data;

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);
    expect(me.body.data.user.email).toBe(user.email);

    const rotated = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(rotated.status).toBe(200);
    const reuseOld = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(reuseOld.status).toBe(401);

    const next = rotated.body.data;
    await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${next.accessToken}`).send({ refreshToken: next.refreshToken });
    const afterLogout = await request(app).post('/api/auth/refresh').send({ refreshToken: next.refreshToken });
    expect(afterLogout.status).toBe(401);
  });
});

describe('T2.4 quên / đặt lại mật khẩu', () => {
  it('email lạ → vẫn 200 và không gửi mail', async () => {
    const res = await request(app).post('/api/auth/forgotPassword').send({ email: 'ma@test.local' });
    expect(res.status).toBe(200);
    expect(outbox).toHaveLength(0);
  });

  it('reset xong: đăng nhập bằng mật khẩu mới, refresh cũ bị thu hồi, token reset dùng 1 lần', async () => {
    const { user } = await createUser();
    const session = (await login(user.email)).body.data;

    await request(app).post('/api/auth/forgotPassword').send({ email: user.email });
    expect(outbox).toHaveLength(1);
    const token = tokenFromLastMail();

    const reset = await request(app).post('/api/auth/resetPassword').send({ token, password: 'MatKhauMoi99' });
    expect(reset.status).toBe(200);

    expect((await login(user.email)).status).toBe(401);
    expect((await login(user.email, 'MatKhauMoi99')).status).toBe(200);
    expect((await request(app).post('/api/auth/refresh').send({ refreshToken: session.refreshToken })).status).toBe(401);
    expect((await request(app).post('/api/auth/resetPassword').send({ token, password: 'KhacNua123' })).status).toBe(400);
  });
});
