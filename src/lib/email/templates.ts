import { SOCIAL_LINKS } from "@/lib/constants/socials";

// Template 1: Email Notifikasi ke Admin (Pemilik Porto) - Shadcn Dark Style
export function getAdminNotificationHtml(name: string, email: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif; background-color: #09090b; color: #fafafa; -webkit-font-smoothing: antialiased; }
        .wrapper { width: 100%; background-color: #09090b; padding: 48px 0; }
        .container { max-width: 520px; margin: 0 auto; background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 40px; }
        .logo-badge { display: inline-block; font-size: 11px; font-weight: 500; background-color: #18181b; color: #a1a1aa; padding: 4px 12px; border-radius: 9999px; border: 1px solid #27272a; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 24px; }
        .title { font-size: 20px; font-weight: 600; letter-spacing: -0.02em; color: #fafafa; margin: 0 0 16px 0; }
        .text { font-size: 14.5px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px 0; }
        .info-card { background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px; margin: 24px 0; }
        .info-item { font-size: 14px; line-height: 1.6; color: #fafafa; margin: 0 0 10px 0; }
        .info-item:last-child { margin-bottom: 0; }
        .quote-title { font-size: 11px; font-weight: 600; color: #71717a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
        .quote-text { font-size: 14px; line-height: 1.5; color: #e4e4e7; margin: 0; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="logo-badge">helmiari.my.id • inbox</div>
          <h2 class="title">Pesan Masuk Baru</h2>
          <p class="text">Form kontak portofolio Anda menerima tanggapan baru. Detail pengirim:</p>
          
          <div class="info-card">
            <p class="info-item"><strong>Nama:</strong> ${name}</p>
            <p class="info-item"><strong>Email:</strong> <a href="mailto:${email}" style="color: #fafafa; text-decoration: underline;">${email}</a></p>
            <hr style="border: 0; border-top: 1px solid #27272a; margin: 16px 0;" />
            <div class="quote-title">Isi Pesan</div>
            <p class="quote-text">${message}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Template 2: Email Auto-Reply ke Pengirim - Shadcn Dark Style (Premium, Clean & Personal)
export function getAutoReplyHtml(name: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif; background-color: #09090b; color: #fafafa; -webkit-font-smoothing: antialiased; }
        .wrapper { width: 100%; background-color: #09090b; padding: 48px 0; }
        .container { max-width: 520px; margin: 0 auto; background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 40px; }
        .logo-badge { display: inline-block; font-size: 11px; font-weight: 500; background-color: #18181b; color: #a1a1aa; padding: 4px 12px; border-radius: 9999px; border: 1px solid #27272a; letter-spacing: 0.05em; margin-bottom: 24px; }
        .title { font-size: 20px; font-weight: 600; letter-spacing: -0.02em; color: #fafafa; margin: 0 0 16px 0; }
        .text { font-size: 14.5px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px 0; }
        .quote-card { background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px; margin: 24px 0; }
        .quote-title { font-size: 11px; font-weight: 600; color: #71717a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
        .quote-text { font-size: 13.5px; line-height: 1.5; color: #e4e4e7; margin: 0; white-space: pre-wrap; }
        .button-container { margin: 32px 0; }
        .button { display: inline-block; background-color: #fafafa; color: #09090b !important; text-decoration: none; padding: 10px 20px; font-size: 13.0px; font-weight: 600; border-radius: 6px; }
        .footer { border-top: 1px solid #18181b; padding-top: 24px; margin-top: 36px; }
        .footer-text { font-size: 11.5px; color: #71717a; line-height: 1.6; margin: 0 0 16px 0; }
        .social-links { font-size: 11.5px; }
        .social-links a { color: #a1a1aa; text-decoration: none; margin-right: 16px; font-weight: 500; }
        .social-links a:hover { color: #fafafa; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="logo-badge">helmiari.my.id</div>
          
          <h2 class="title">Pesan Anda Telah Diterima</h2>
          
          <p class="text">
            Halo <strong>${name}</strong>,<br><br>
            Terima kasih telah menghubungi saya. Pesan Anda sudah berhasil diterima oleh sistem dan akan segera saya tinjau secara langsung.
          </p>
          
          <p class="text">
            Saya biasanya merespons pesan dalam waktu 1-2 hari kerja. Di bawah ini adalah salinan isi pesan yang Anda kirimkan:
          </p>
          
          <div class="quote-card">
            <div class="quote-title">Pesan Anda</div>
            <p class="quote-text">"${message}"</p>
          </div>

          <div style="margin-top: 36px; padding-top: 12px;">
            <p class="text" style="margin-bottom: 16px; color: #fafafa;">Salam hangat,</p>
            <!-- Signature Block dengan Tabel untuk support email client maksimal -->
            <table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
              <tr>
                <td style="vertical-align: middle; padding-right: 14px;">
                  <img src="https://lh3.googleusercontent.com/a/ACg8ocILB-hlqIgGPT5AzsTVLrwwdrnva_tUkk-M2N6hpu8y-6_Qd4qW=s96-c" alt="Helmi Arimbawa" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid #27272a; display: block;" />
                </td>
                <td style="vertical-align: middle; line-height: 1.4;">
                  <div style="font-size: 14.5px; font-weight: 600; color: #fafafa;">Helmi Arimbawa</div>
                  <div style="font-size: 12.0px; color: #71717a;">Fullstack Developer | 3D Modeler | Maker</div>
                </td>
              </tr>
            </table>
          </div>

          <div class="button-container">
            <a href="https://helmiari.my.id" class="button" target="_blank">Kunjungi Portofolio</a>
          </div>

          <!-- Footer diletakkan di dalam container agar menyatu secara visual dan terstruktur -->
          <div class="footer">
            <p class="footer-text">
              Email ini dikirim secara otomatis oleh sistem portofolio. Mohon untuk tidak membalas email ini secara langsung.
            </p>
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