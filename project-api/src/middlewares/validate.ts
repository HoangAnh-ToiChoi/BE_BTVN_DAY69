import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type Source = 'body' | 'query' | 'params';

// Parse bằng zod rồi để kết quả (đã trim, ép kiểu) ở req.valid[source]; lỗi ZodError do errorHandler đổi ra 400.
export function validate(schema: ZodType, source: Source = 'body') {
  return function validateMiddleware(req: Request, _res: Response, next: NextFunction) {
    req.valid[source] = schema.parse(req[source] ?? {});
    next();
  };
}
