import { createHash, randomBytes } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { env } from '../configs/env.js';

type AccessPayload = { sub: string; role: 'USER' | 'ADMIN' };

export function signAccessToken(payload: AccessPayload) {
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessTtl as jwt.SignOptions['expiresIn'] });
}

// Trả null khi token sai/hết hạn để middleware tự quyết mã lỗi.
export function verifyAccessToken(token: string): AccessPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string') return null;
    return { sub: decoded.sub, role: decoded.role === 'ADMIN' ? 'ADMIN' : 'USER' };
  } catch {
    return null;
  }
}

// Token một lần (xác thực email, reset, refresh): gửi bản gốc cho người dùng, DB chỉ giữ SHA-256.
export function randomToken() {
  return randomBytes(32).toString('hex');
}

export function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}
