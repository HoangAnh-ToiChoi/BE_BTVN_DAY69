import type { Prisma, TokenType } from '../../generated/prisma/client.js';
import { env } from '../configs/env.js';
import { AppError, ERRORS } from '../constants/errors.js';
import { prisma } from '../libs/prisma.js';
import { randomToken, sha256 } from '../utils/token.js';

type Db = Prisma.TransactionClient | typeof prisma;

const TTL_MS: Record<TokenType, number> = {
  VERIFY_EMAIL: 24 * 60 * 60 * 1000,
  RESET_PASSWORD: 30 * 60 * 1000,
  REFRESH: env.refreshTtlDays * 24 * 60 * 60 * 1000,
};

class AuthTokenService {
  // Tạo token mới, trả bản gốc (để gửi cho người dùng); DB chỉ giữ hash.
  async issue(userId: string, type: TokenType, db: Db = prisma) {
    const token = randomToken();
    await db.authToken.create({ data: { userId, type, tokenHash: sha256(token), expiresAt: new Date(Date.now() + TTL_MS[type]) } });
    return token;
  }

  // Dùng token đúng một lần: updateMany có điều kiện nên 2 request song song chỉ một cái thắng.
  async consume(token: string, type: TokenType, db: Db = prisma) {
    const tokenHash = sha256(token);
    const now = new Date();
    const { count } = await db.authToken.updateMany({ where: { tokenHash, type, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
    if (count !== 1) throw new AppError(type === 'REFRESH' ? ERRORS.TOKEN_INVALID : ERRORS.TOKEN_EXPIRED_OR_USED);

    const record = await db.authToken.findUniqueOrThrow({ where: { tokenHash }, select: { userId: true } });
    return record.userId;
  }

  // Thu hồi mọi token còn hiệu lực của một loại (vd: reset mật khẩu xong thì đăng xuất mọi nơi).
  async revokeAll(userId: string, type: TokenType, db: Db = prisma) {
    await db.authToken.updateMany({ where: { userId, type, usedAt: null }, data: { usedAt: new Date() } });
  }
}

export const authTokenService = new AuthTokenService();
