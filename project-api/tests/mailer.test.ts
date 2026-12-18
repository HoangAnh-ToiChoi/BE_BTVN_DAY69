import { afterEach, describe, expect, it, vi } from 'vitest';

const mail = { to: 'lan@test.local', subject: 'Chào', html: '<a href="http://x">x</a>' };

// env đọc một lần lúc import, nên đặt biến xong mới nạp lại module
async function loadMailer() {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('BREVO_API_KEY', 'key-gia');
  vi.stubEnv('BREVO_SENDER_EMAIL', 'sender@test.local');
  vi.stubEnv('BREVO_SENDER_NAME', 'Day69');
  vi.stubEnv('BREVO_API_URL', 'https://api.brevo.com/v3/smtp/email');
  vi.resetModules();
  return import('../src/libs/mailer.js');
}

describe('gửi mail qua Brevo', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('gọi API Brevo với api-key, tên người gửi và nội dung', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"messageId":"1"}', { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const { sendMail } = await loadMailer();

    await sendMail(mail);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(options.headers['api-key']).toBe('key-gia');
    expect(JSON.parse(options.body)).toEqual({
      sender: { name: 'Day69', email: 'sender@test.local' },
      to: [{ email: mail.to }],
      subject: mail.subject,
      htmlContent: mail.html,
    });
  });

  it('Brevo trả lỗi thì ném lỗi, không im lặng', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"code":"unauthorized"}', { status: 401 })));
    const { sendMail } = await loadMailer();

    await expect(sendMail(mail)).rejects.toThrow('401');
  });
});
