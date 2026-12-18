import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Email không hợp lệ').max(191);
// bcrypt chỉ dùng 72 byte đầu nên chặn ở 72
const password = z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(72, 'Mật khẩu tối đa 72 ký tự');
const token = z.string().trim().regex(/^[a-f0-9]{64}$/, 'Token không hợp lệ');

export const registerSchema = z.object({ name: z.string().trim().min(1, 'Tên không được trống').max(100), email, password });
export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
export const emailSchema = z.object({ email });
export const tokenSchema = z.object({ token });
export const refreshSchema = z.object({ refreshToken: token });
export const resetPasswordSchema = z.object({ token, password });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type EmailInput = z.infer<typeof emailSchema>;
export type TokenInput = z.infer<typeof tokenSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
