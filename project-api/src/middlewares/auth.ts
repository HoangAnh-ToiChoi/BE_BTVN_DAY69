import type { NextFunction, Request, Response } from 'express';

import { AppError, ERRORS } from '../constants/errors.js';
import { prisma } from '../libs/prisma.js';
import { verifyAccessToken } from '../utils/token.js';

// Kiểm tra JWT rồi đọc lại user từ DB: user bị khóa sẽ bị chặn ngay cả khi token cũ còn hạn.
export async function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw new AppError(ERRORS.UNAUTHORIZED);

  const payload = verifyAccessToken(token);
  if (!payload) throw new AppError(ERRORS.TOKEN_INVALID);

  const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, isLocked: true } });
  if (!user) throw new AppError(ERRORS.TOKEN_INVALID);
  if (user.isLocked) throw new AppError(ERRORS.ACCOUNT_LOCKED);

  req.user = { id: user.id, role: user.role };
  next();
}

export function requireRole(role: 'ADMIN' | 'USER') {
  return function requireRoleMiddleware(req: Request, _res: Response, next: NextFunction) {
    if (req.user?.role !== role) throw new AppError(ERRORS.FORBIDDEN);
    next();
  };
}
