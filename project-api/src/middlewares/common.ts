import type { NextFunction, Request, Response } from 'express';

import { AppError, ERRORS } from '../constants/errors.js';

const DEFAULT_TZ = 'Asia/Ho_Chi_Minh';

function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// Gắn res.success để mọi response thành công cùng dạng { success: true, data }.
export function responseHelpers(_req: Request, res: Response, next: NextFunction) {
  res.success = function success(data: unknown, status = 200) {
    return res.status(status).json({ success: true, data });
  };
  next();
}

// "Hôm nay" phụ thuộc múi giờ người dùng: FE gửi header X-Timezone, sai hoặc thiếu thì dùng giờ Việt Nam.
export function timezone(req: Request, _res: Response, next: NextFunction) {
  const header = req.get('X-Timezone')?.trim();
  req.tz = header && isValidTimeZone(header) ? header : DEFAULT_TZ;
  req.valid = {};
  next();
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError(ERRORS.ROUTE_NOT_FOUND));
}
