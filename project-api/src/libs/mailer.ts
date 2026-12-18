import { env } from '../configs/env.js';

type Mail = { to: string; subject: string; html: string };

// Hộp thư giả: khi test hoặc chưa điền khóa Brevo, mail được giữ ở đây thay vì gửi thật.
export const outbox: Mail[] = [];

const useRealMail = !env.isTest && Boolean(env.mail.apiKey && env.mail.senderEmail);

// Gửi qua HTTPS API của Brevo (không dùng SMTP vì nhiều máy chủ deploy chặn cổng SMTP)
export async function sendMail(mail: Mail) {
  if (!useRealMail) {
    outbox.push(mail);
    // Dev chưa có khóa: in link ra terminal để vẫn bấm xác thực được
    if (!env.isTest) process.stdout.write(`[mail] ${mail.to} | ${mail.subject}\n${mail.html.match(/href="([^"]+)"/)?.[1] ?? ''}\n`);
    return;
  }

  const response = await fetch(env.mail.apiUrl, {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json', 'api-key': env.mail.apiKey },
    body: JSON.stringify({
      sender: { name: env.mail.senderName, email: env.mail.senderEmail },
      to: [{ email: mail.to }],
      subject: mail.subject,
      htmlContent: mail.html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Brevo gửi mail lỗi ${response.status}: ${await response.text()}`);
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
