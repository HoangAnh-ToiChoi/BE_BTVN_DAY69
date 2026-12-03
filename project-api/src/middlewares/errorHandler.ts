import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError, ERRORS, type ErrorDef } from '../constants/errors.js';

function prismaCode(err: unknown) {
  if (typeof err === 'object' && err !== null && 'code' in err && typeof err.code === 'string') return err.code;
  return null;
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
    return new AppError(ERRORS.VALIDATION_ERROR, details);
  }
  // Body JSON hỏng do express.json() ném ra
  if (err instanceof SyntaxError && 'status' in err && err.status === 400) return new AppError(ERRORS.VALIDATION_ERROR);

  const prismaMap: Record<string, ErrorDef> = { P2002: ERRORS.CONFLICT, P2025: ERRORS.NOT_FOUND };
  const code = prismaCode(err);
  if (code && prismaMap[code]) return new AppError(prismaMap[code]);

  return new AppError(ERRORS.INTERNAL);
}

// Middleware lỗi cuối chuỗi: đổi mọi lỗi ra { success: false, error: { code, message, details? } }.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const appError = toAppError(err);
  if (appError.status >= 500) process.stderr.write(`${err instanceof Error ? err.stack : String(err)}\n`);

  const error = { code: appError.code, message: appError.message, ...(appError.details ? { details: appError.details } : {}) };
  res.status(appError.status).json({ success: false, error });
}
