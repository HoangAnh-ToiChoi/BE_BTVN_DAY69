import bcrypt from 'bcrypt';

import { AppError, ERRORS } from '../constants/errors.js';
import { resetPasswordMail, sendMail, verifyEmailMail } from '../libs/mailer.js';
import { prisma } from '../libs/prisma.js';
import { signAccessToken } from '../utils/token.js';
import type { EmailInput, LoginInput, RegisterInput, ResetPasswordInput } from '../validations/auth.validation.js';
import { authTokenService } from './authToken.service.js';

const BCRYPT_ROUNDS = 10;

export const PUBLIC_USER = { id: true, email: true, name: true, role: true, isVerified: true, createdAt: true } as const;

class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
    if (existing) throw new AppError(ERRORS.EMAIL_TAKEN);

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await prisma.user.create({ data: { name: input.name, email: input.email, passwordHash }, select: PUBLIC_USER });
    const token = await authTokenService.issue(user.id, 'VERIFY_EMAIL');
    await sendMail(verifyEmailMail(user.email, user.name, token));

    return user;
  }

  async verifyEmail(token: string) {
    const userId = await authTokenService.consume(token, 'VERIFY_EMAIL');
    return prisma.user.update({ where: { id: userId }, data: { isVerified: true }, select: PUBLIC_USER });
  }

  // Luôn trả về bình thường dù email không tồn tại, để không lộ email nào đã đăng ký.
  async resendVerification({ email }: EmailInput) {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, isVerified: true } });
    if (!user || user.isVerified) return;

    await authTokenService.revokeAll(user.id, 'VERIFY_EMAIL');
    const token = await authTokenService.issue(user.id, 'VERIFY_EMAIL');
    await sendMail(verifyEmailMail(email, user.name, token));
  }

  async login({ email, password }: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email } });
    const matched = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !matched) throw new AppError(ERRORS.INVALID_CREDENTIALS);
    if (!user.isVerified) throw new AppError(ERRORS.EMAIL_NOT_VERIFIED);
    if (user.isLocked) throw new AppError(ERRORS.ACCOUNT_LOCKED);

    const tokens = await this.#issueSession(user.id, user.role);
    const { passwordHash: _hash, isLocked: _locked, updatedAt: _updated, ...publicUser } = user;

    return { ...tokens, user: publicUser };
  }

  // Xoay vòng: refresh token cũ bị đánh dấu đã dùng, cấp cặp token mới.
  async refresh(refreshToken: string) {
    const userId = await authTokenService.consume(refreshToken, 'REFRESH');
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, role: true, isLocked: true } });
    if (user.isLocked) throw new AppError(ERRORS.ACCOUNT_LOCKED);

    return this.#issueSession(user.id, user.role);
  }

  async logout(refreshToken: string) {
    await authTokenService.consume(refreshToken, 'REFRESH').catch(() => undefined);
  }

  async me(userId: string) {
    return prisma.user.findUniqueOrThrow({ where: { id: userId }, select: PUBLIC_USER });
  }

  async forgotPassword({ email }: EmailInput) {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true } });
    if (!user) return;

    await authTokenService.revokeAll(user.id, 'RESET_PASSWORD');
    const token = await authTokenService.issue(user.id, 'RESET_PASSWORD');
    await sendMail(resetPasswordMail(email, user.name, token));
  }

  // Đổi mật khẩu và thu hồi mọi phiên đăng nhập trong cùng một giao dịch.
  async resetPassword({ token, password }: ResetPasswordInput) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    await prisma.$transaction(async (tx) => {
      const userId = await authTokenService.consume(token, 'RESET_PASSWORD', tx);
      await tx.user.update({ where: { id: userId }, data: { passwordHash } });
      await authTokenService.revokeAll(userId, 'REFRESH', tx);
    });
  }

  async #issueSession(userId: string, role: 'USER' | 'ADMIN') {
    const accessToken = signAccessToken({ sub: userId, role });
    const refreshToken = await authTokenService.issue(userId, 'REFRESH');
    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
