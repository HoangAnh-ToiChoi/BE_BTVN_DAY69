import type { Request, Response } from 'express';

import { authService } from '../services/auth.service.js';
import type { EmailInput, LoginInput, RefreshInput, RegisterInput, ResetPasswordInput, TokenInput } from '../validations/auth.validation.js';

const SENT_IF_EXISTS = { message: 'Nếu email tồn tại trong hệ thống, chúng tôi đã gửi hướng dẫn tới hộp thư.' };

class AuthController {
  async register(req: Request, res: Response) {
    const user = await authService.register(req.valid.body as RegisterInput);
    return res.success({ user, message: 'Đăng ký thành công. Kiểm tra email để xác thực tài khoản.' }, 201);
  }

  async verifyEmail(req: Request, res: Response) {
    const user = await authService.verifyEmail((req.valid.body as TokenInput).token);
    return res.success({ user });
  }

  async resendVerification(req: Request, res: Response) {
    await authService.resendVerification(req.valid.body as EmailInput);
    return res.success(SENT_IF_EXISTS);
  }

  async login(req: Request, res: Response) {
    return res.success(await authService.login(req.valid.body as LoginInput));
  }

  async refresh(req: Request, res: Response) {
    return res.success(await authService.refresh((req.valid.body as RefreshInput).refreshToken));
  }

  async logout(req: Request, res: Response) {
    await authService.logout((req.valid.body as RefreshInput).refreshToken);
    return res.success({ message: 'Đã đăng xuất' });
  }

  async me(req: Request, res: Response) {
    return res.success({ user: await authService.me(req.user!.id) });
  }

  async forgotPassword(req: Request, res: Response) {
    await authService.forgotPassword(req.valid.body as EmailInput);
    return res.success(SENT_IF_EXISTS);
  }

  async resetPassword(req: Request, res: Response) {
    await authService.resetPassword(req.valid.body as ResetPasswordInput);
    return res.success({ message: 'Đổi mật khẩu thành công. Hãy đăng nhập lại.' });
  }
}

export const authController = new AuthController();
