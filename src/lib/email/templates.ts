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

// Template 2: Auto-Reply (Adaptive Theme / Chameleon - Berubah otomatis Light/Dark)
export function getAutoReplyHtml(name: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html lang="id" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="color-scheme" content="light dark">
      <meta name="supported-color-schemes" content="light dark">
      
      <!-- Reset Font Outlook -->
      <!--[if mso]>
      <style type="text/css">
        table, td, div, p, a, span { font-family: Arial, Helvetica, sans-serif !important; }
      </style>
      <![endif]-->

      <style>
        /* 1. DARK MODE STANDAR (Apple Mail, iOS, Android, dll) */
        @media (prefers-color-scheme: dark) {
          .bg-body { background-color: #09090b !important; }
          .bg-card { background-color: #09090b !important; border-color: #27272a !important; }
          .text-main { color: #fafafa !important; }
          .text-muted { color: #a1a1aa !important; }
          .bg-quote { background-color: #18181b !important; border-left-color: #fafafa !important; }
          .btn { background-color: #fafafa !important; color: #09090b !important; }
          .badge { background-color: #18181b !important; border-color: #27272a !important; color: #a1a1aa !important; }
          .border-divider { border-color: #27272a !important; }
        }

        /* 2. HACKS DARK MODE OUTLOOK.COM WEB */
        [data-ogsb] .bg-body, [data-ogsb] .bg-card { background-color: #09090b !important; border-color: #27272a !important; }
        [data-ogsc] .text-main { color: #fafafa !important; }
        [data-ogsc] .text-muted { color: #a1a1aa !important; }
        [data-ogsb] .bg-quote { background-color: #18181b !important; border-left-color: #fafafa !important; }
        [data-ogsb] .btn { background-color: #fafafa !important; color: #09090b !important; }
        [data-ogsb] .badge { background-color: #18181b !important; border-color: #27272a !important; }
        [data-ogsc] .badge { color: #a1a1aa !important; }
        [data-ogsb] .border-divider { border-color: #27272a !important; }
      </style>
    </head>
    
    <!-- Warna dasar (Light Mode) diset eksplisit -->
    <body class="bg-body" style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; background-color: #f4f4f5;">
      
      <div class="bg-body" style="width: 100%; padding: 48px 16px; box-sizing: border-box; text-align: center; background-color: #f4f4f5;">
        
        <!-- Ghost Table untuk HRD (Outlook Desktop) -->
        <!--[if mso | IE]>
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center" style="padding: 48px 16px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="580" style="width:580px; background-color:#ffffff; border: 1px solid #e4e4e7;">
                <tr>
                  <td align="left">
        <![endif]-->
        
        <!-- Container Kartu -->
        <div class="bg-card" style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); text-align: left;">
          
          <!-- Header Area -->
          <div class="border-divider" style="padding: 40px 32px 24px 32px; text-align: center; border-bottom: 1px solid #e4e4e7;">
            <div class="badge" style="display: inline-block; background-color: #f4f4f5; font-size: 11px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; padding: 6px 16px; border-radius: 9999px; border: 1px solid #e4e4e7; margin-bottom: 24px;">
              <a href="https://helmiari.my.id" class="text-muted" style="color: #71717a; text-decoration: none;">helmiari.my.id</a>
            </div>
            
            <h1 class="text-main" style="margin: 0; color: #18181b; font-size: 22px; font-weight: 600; letter-spacing: -0.01em;">Pesan Anda Telah Diterima</h1>
          </div>
          
          <!-- Content Area -->
          <div style="padding: 32px; line-height: 1.6;">
            <div class="text-main" style="font-size: 16px; font-weight: 500; color: #18181b; margin-bottom: 16px;">
              Halo ${name},
            </div>
            <div class="text-muted" style="color: #52525b; font-size: 15px; margin-bottom: 24px;">
              Terima kasih telah menghubungi saya melalui form kontak portofolio. Pesan Anda telah berhasil masuk dan akan segera saya baca.
            </div>
            <div class="text-muted" style="color: #52525b; font-size: 15px; margin-bottom: 24px;">
              Saya biasanya membalas pesan dalam waktu 1-2 hari kerja. Berikut adalah salinan pesan yang Anda kirimkan:
            </div>
            
            <!-- Quote Box -->
            <div class="bg-quote" style="background-color: #f4f4f5; border-left: 3px solid #18181b; padding: 20px; border-radius: 6px; margin: 32px 0;">
              <div class="text-muted" style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #71717a; margin-bottom: 12px; letter-spacing: 0.05em;">Pesan Anda:</div>
              <p class="text-main" style="color: #3f3f46; font-size: 14.5px; font-style: italic; margin: 0; white-space: pre-wrap;">"${message}"</p>
            </div>
            
            <div style="text-align: center; margin: 40px 0 16px 0;">
              <!-- Tombol CTA Dinamis -->
              <a href="https://helmiari.my.id" class="btn" style="background-color: #09090b; color: #ffffff; text-decoration: none; padding: 14px 32px; font-size: 14px; font-weight: 600; border-radius: 9999px; display: inline-block;" target="_blank">Kunjungi Portofolio</a>
            </div>
          </div>
          
          <!-- Footer Area -->
          <div class="border-divider bg-body" style="padding: 24px 32px; text-align: center; border-top: 1px solid #e4e4e7; background-color: #f4f4f5;">
            <div class="text-muted" style="font-size: 12px; color: #71717a; margin-bottom: 16px; line-height: 1.6;">
              Email ini dikirim secara otomatis oleh sistem portofolio. Mohon tidak membalas pesan ini.
            </div>
            <div class="social-links">
              <a href="${SOCIAL_LINKS.github}" class="text-muted" style="color: #71717a; text-decoration: none; margin: 0 12px; font-size: 12px; font-weight: 500;" target="_blank">GitHub</a>
              <a href="${SOCIAL_LINKS.linkedin}" class="text-muted" style="color: #71717a; text-decoration: none; margin: 0 12px; font-size: 12px; font-weight: 500;" target="_blank">LinkedIn</a>
              <a href="${SOCIAL_LINKS.instagram}" class="text-muted" style="color: #71717a; text-decoration: none; margin: 0 12px; font-size: 12px; font-weight: 500;" target="_blank">Instagram</a>
            </div>
          </div>
          
        </div>
        
        <!-- Penutup Ghost Table -->
        <!--[if mso | IE]>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <![endif]-->
        
      </div>
    </body>
    </html>
  `;
}