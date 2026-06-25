import { SOCIAL_LINKS } from "@/lib/constants/socials";

// Template 1: Email Notifikasi ke Admin (Pemilik Porto)
export function getAdminNotificationHtml(name: string, email: string, message: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #0f172a; margin-top: 0;">Pesan Baru dari Form Kontak Portofolio</h3>
      <p><strong>Nama:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Pesan:</strong></p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; border-left: 4px solid #6366f1; white-space: pre-wrap; font-style: italic;">
        "${message}"
      </div>
    </div>
  `;
}

// Template 2: Email Auto-Reply ke Pengirim (Desain Premium Dark Mode)
export function getAutoReplyHtml(name: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #0d0e12; color: #cbd5e1; }
        .wrapper { width: 100%; background-color: #0d0e12; padding: 40px 0; }
        .container { max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #161822 0%, #0f1016 100%); border: 1px solid #27272a; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(90deg, #6366f1 0%, #a855f7 100%); padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; }
        .content { padding: 32px 24px; line-height: 1.6; }
        .greeting { font-size: 18px; font-weight: 600; color: #ffffff; margin-bottom: 16px; }
        .text { color: #94a3b8; font-size: 15px; margin-bottom: 24px; }
        .quote-box { background-color: #1e1b4b; border-left: 4px solid #6366f1; padding: 16px; border-radius: 8px; margin: 24px 0; }
        .quote-title { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #818cf8; margin-bottom: 8px; letter-spacing: 0.05em; }
        .quote-text { color: #e2e8f0; font-size: 14px; font-style: italic; margin: 0; }
        .button-container { text-align: center; margin: 32px 0; }
        .button { background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff !important; text-decoration: none; padding: 12px 28px; font-size: 14px; font-weight: 600; border-radius: 9999px; display: inline-block; }
        .footer { padding: 24px; text-align: center; border-top: 1px solid #27272a; background-color: #0f1016; }
        .footer-text { font-size: 12px; color: #64748b; margin-bottom: 16px; }
        .social-links a { color: #94a3b8; text-decoration: none; margin: 0 10px; font-size: 12px; }
        .social-links a:hover { color: #ffffff; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="header">
            <h1>Pesan Anda Telah Diterima</h1>
          </div>
          <div class="content">
            <div class="greeting">Halo ${name},</div>
            <div class="text">
              Terima kasih telah menghubungi saya melalui form kontak portofolio. Pesan Anda telah berhasil masuk dan akan segera saya baca.
            </div>
            <div class="text">
              Saya biasanya membalas pesan dalam waktu 1-2 hari kerja. Berikut adalah salinan pesan yang Anda kirimkan sebelumnya:
            </div>
            <div class="quote-box">
              <div class="quote-title">Pesan Anda:</div>
              <p class="quote-text">"${message}"</p>
            </div>
            <div class="button-container">
              <a href="https://helmiari.my.id" class="button">Kunjungi Portofolio</a>
            </div>
          </div>
          <div class="footer">
            <div class="footer-text">
              Email ini dikirim secara otomatis. Mohon tidak membalas email ini secara langsung.
            </div>
            <div class="social-links">
              <a href="${SOCIAL_LINKS.github}" target="_blank">GitHub</a>
              <a href="${SOCIAL_LINKS.linkedin}" target="_blank">LinkedIn</a>
              <a href="${SOCIAL_LINKS.instagram}" target="_blank">Instagram</a>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
