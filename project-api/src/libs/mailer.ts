import nodemailer from 'nodemailer';

import { env } from '../configs/env.js';

type Mail = { to: string; subject: string; html: string };

// Hộp thư giả: khi test hoặc chưa điền tài khoản Gmail, mail được giữ ở đây thay vì gửi thật.
export const outbox: Mail[] = [];

const useRealMail = !env.isTest && Boolean(env.mail.user);

// service: 'gmail' để Nodemailer tự biết máy chủ Gmail, không phải khai host/port
const transporter = useRealMail ? nodemailer.createTransport({ service: 'gmail', auth: { user: env.mail.user, pass: env.mail.pass } }) : null;

// Gmail chỉ cho gửi dưới tên chính tài khoản đăng nhập
const FROM = `"Tasko" <${env.mail.user}>`;

export async function sendMail(mail: Mail) {
  if (!transporter) {
    outbox.push(mail);
    // Dev chưa có SMTP: in link ra terminal để vẫn bấm xác thực được
    if (!env.isTest) process.stdout.write(`[mail] ${mail.to} | ${mail.subject}\n${mail.html.match(/href="([^"]+)"/)?.[1] ?? ''}\n`);
    return;
  }
  await transporter.sendMail({ from: FROM, ...mail });
}

function layout(title: string, body: string, link: string, action: string) {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
  <h2 style="color:#db4c3f">${title}</h2>
  <p>${body}</p>
  <p><a href="${link}" style="display:inline-block;background:#db4c3f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">${action}</a></p>
  <p style="color:#888;font-size:12px">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
</div>`;
}

export function verifyEmailMail(to: string, name: string, token: string) {
  const link = `${env.appUrl}/verifyEmail?token=${token}`;
  return { to, subject: 'Xác thực email — Todoist Clone', html: layout(`Chào ${name}!`, 'Bấm nút dưới để xác thực email. Liên kết có hiệu lực 24 giờ.', link, 'Xác thực email') };
}

export function resetPasswordMail(to: string, name: string, token: string) {
  const link = `${env.appUrl}/resetPassword?token=${token}`;
  return { to, subject: 'Đặt lại mật khẩu — Todoist Clone', html: layout(`Chào ${name}!`, 'Bấm nút dưới để đặt mật khẩu mới. Liên kết có hiệu lực 30 phút.', link, 'Đặt lại mật khẩu') };
}
