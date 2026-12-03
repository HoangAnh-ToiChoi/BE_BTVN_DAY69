import 'express';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'USER' | 'ADMIN' };
      tz: string;
      // Dữ liệu đã qua zod; express 5 không cho ghi đè req.query nên để riêng ở đây
      valid: { body?: unknown; query?: unknown; params?: unknown };
    }
    interface Response {
      success(data: unknown, status?: number): Response;
    }
  }
}

export {};
