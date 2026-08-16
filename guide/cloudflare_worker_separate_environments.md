# Panduan Pemisahan Cloudflare Worker (Development vs Production)

Dokumen ini menjelaskan petunjuk langkah demi langkah untuk memisahkan deployment Cloudflare Worker antara lingkungan **Development/Staging** (branch `feature/*`) dan lingkungan **Production** (branch `main`) menggunakan file konfigurasi Wrangler terpisah.

---

## Metodologi: File Konfigurasi Terpisah (`wrangler.toml` & `wrangler.prod.toml`)

Pendekatan ini memisahkan file konfigurasi menjadi 2 file terpisah agar pengelolaan variabel lingkungan, database (D1), KV namespace, R2 bucket, dan Custom Domain menjadi bersih, aman, dan tidak mudah tertukar.

### 1. Ringkasan Struktur Konfigurasi

| Environment | Branch Git | File Konfigurasi | Nama Worker | Domain / Route |
| :--- | :--- | :--- | :--- | :--- |
| **Development / Staging** | `feature/*` | `wrangler.toml` | `auth-web-porto-dev` | Cloudflare Workers Subdomain (`*.workers.dev`) |
| **Production** | `main` | `wrangler.prod.toml` | `auth-web-porto` | Custom Domain (`auth.helmiari.my.id`) |

---

## 2. Konfigurasi Development (`wrangler.toml`)

Gunakan file `wrangler.toml` untuk kebutuhan development atau pengujian fitur baru pada branch fitur. Resource yang digunakan idealnya terpisah dari data production agar aman saat pengujian.

```toml
# wrangler.toml (Development / Staging)
name = "auth-web-porto-dev"
main = "src/worker.ts"
account_id = "aad5dedf7e6b22b552cd6c1184a70710"
compatibility_date = "2026-05-19"
compatibility_flags = [ "nodejs_compat" ]

[observability]
enabled = true

[observability.logs]
enabled = true
head_sampling_rate = 1
persist = true
invocation_logs = true

# KV Namespace (Dev/Staging)
[[kv_namespaces]]
binding = "prod-web-porto"
id = "<DEV_KV_ID>"

[[kv_namespaces]]
binding = "SESSION"
id = "<DEV_SESSION_KV_ID>"

# D1 Database (Dev/Staging)
[[d1_databases]]
binding = "DB"
database_name = "dev-porto-db"
database_id = "<DEV_DATABASE_ID>"
migrations_dir = "drizzle"
remote = true

# R2 Bucket (Dev/Staging)
[[r2_buckets]]
binding = "GALLERY_BUCKET"
bucket_name = "dev-web-porto-r2"
remote = true

[vars]
GALLERY_BUCKET_NAME = "dev-web-porto-r2"
PUBLIC_TURNSTILE_SITE_KEY = "0x4AAAAAADqwbcbB7pMxinXu"
RESEND_TO_EMAIL = "helmiarimbawa46@gmail.com"

[durable_objects]
bindings = [
    { name = "CHAT_DO", class_name = "ChatLobbyDO" }
]
```

---

## 3. Konfigurasi Production (`wrangler.prod.toml`)

File `wrangler.prod.toml` digunakan khusus untuk deployment dari branch `main` yang terhubung langsung ke domain live/publik dan resource utama.

```toml
# wrangler.prod.toml (Production / Main Branch)
name = "auth-web-porto"
main = "src/worker.ts"
account_id = "aad5dedf7e6b22b552cd6c1184a70710"
compatibility_date = "2026-05-19"
compatibility_flags = [ "nodejs_compat" ]

# Custom Domain khusus Production
routes = [
    { pattern = "auth.helmiari.my.id", zone_name = "helmiari.my.id", custom_domain = true, enabled = true, previews_enabled = false }
]

[observability]
enabled = true

[observability.logs]
enabled = true
head_sampling_rate = 1
persist = true
invocation_logs = true

# KV Namespace (Production)
[[kv_namespaces]]
binding = "prod-web-porto"
id = "76bea9b089d24d238e818a3059b511ee"

[[kv_namespaces]]
binding = "SESSION"
id = "afe3bbe4dd5d446c908154f9446907dd"

# D1 Database (Production)
[[d1_databases]]
binding = "DB"
database_name = "prod-porto-db"
database_id = "4b4c452c-c34d-4c2c-9de8-18cdbd9b0438"
migrations_dir = "drizzle"
remote = true

# R2 Bucket (Production)
[[r2_buckets]]
binding = "GALLERY_BUCKET"
bucket_name = "prod-web-porto-r2"
remote = true

[vars]
GALLERY_BUCKET_NAME = "prod-web-porto-r2"
PUBLIC_TURNSTILE_SITE_KEY = "0x4AAAAAADqwbcbB7pMxinXu"
RESEND_TO_EMAIL = "helmiarimbawa46@gmail.com"

[durable_objects]
bindings = [
    { name = "CHAT_DO", class_name = "ChatLobbyDO" }
]
```

---

## 4. Perintah Deployment (Deployment Commands)

### A. Deploy ke Lingkungan Development / Staging
Saat Anda sedang di branch `feature/*` dan ingin menguji di lingkungan dev:
```bash
npx wrangler deploy
```
*Perintah ini secara otomatis membaca file `wrangler.toml`.*

### B. Deploy ke Lingkungan Production (`main`)
Saat Anda telah melakukan merge ke branch `main` dan siap mempublikasikan ke live server:
```bash
npx wrangler deploy --config wrangler.prod.toml
# atau versi singkat:
npx wrangler deploy -c wrangler.prod.toml
```
*Perintah ini menginstruksikan Wrangler untuk menggunakan file `wrangler.prod.toml`.*

---

## 5. Integrasi npm / bun Scripts (`package.json`)

Agar perintah deploy lebih mudah diingat dan dipanggil, Anda dapat menambahkan skrip berikut di bagian `scripts` pada file `package.json`:

```json
"scripts": {
  "deploy:dev": "wrangler deploy",
  "deploy:prod": "wrangler deploy --config wrangler.prod.toml"
}
```

Dengan konfigurasi tersebut, Anda cukup menjalankan perintah:
* `bun run deploy:dev` untuk lingkungan development.
* `bun run deploy:prod` untuk lingkungan production.
