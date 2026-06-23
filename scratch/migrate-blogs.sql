-- Auto-generated blog migration script

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  '10-useful-shadcn-ui-components-you-should-know',
  '10 Useful Shadcn UI Components You Should Know',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-15T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2021/08/13/12/51/sea-6543041_1280.jpg',
  '["finance"]',
  '# 10 Useful Shadcn UI Components You Should Know

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'a-beginners-guide-to-blockchain-for-engineers',
  'A beginner''s guide to blockchain for engineers',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-20T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2021/08/27/18/50/water-6579313_1280.jpg',
  '["technology"]',
  '# A beginner''s guide to blockchain for engineers

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'belajar-astro-v5',
  'Membangun Masa Depan Web dengan Astro v5 dan Tailwind CSS',
  'Eksplorasi performa mutakhir, arsitektur island, dan integrasi Content Layer yang revolusioner.',
  'Panduan lengkap mengeksplorasi performa mutakhir Astro v5, Islands Architecture, dan integrasi Content Layer baru.',
  'Pelajari bagaimana Astro v5 mengubah paradigma pengembangan web modern dengan optimasi performa tanpa mengorbankan pengalaman interaktivitas dinamis.',
  '2026-06-07T00:00:00.000Z',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
  '["technology"]',
  'Dunia pengembangan web bergerak sangat cepat. Ketika kita berpikir bahwa optimasi performa *Client-Side Rendering* (CSR) sudah mencapai batasnya, **Astro** datang membawa pendekatan yang berbeda: *Server-First Architecture* dengan konsep **Islands Architecture**. 

Di versi v5 ini, Astro memperkenalkan sistem manajemen data yang jauh lebih cepat dan terstruktur. Mari kita bedah mengapa kombinasi ini sangat digemari oleh para pengembang profesional saat ini.

---

## Mengapa Memilih Astro v5?

Astro tidak mengirimkan JavaScript seberat puluhan kilobita ke browser pengguna secara cuma-cuma. Semua komponen dirender menjadi HTML murni di sisi server (*static by default*). 

### 1. Zero JavaScript by Default
Jika Anda membuat komponen menggunakan React, Vue, atau Svelte, Astro akan mengekstrak kode tersebut dan hanya mengirimkan kerangka HTML statis ke klien. JavaScript baru akan dimuat secara dinamis hanya jika Anda memberikan instruksi khusus seperti `client:load` atau `client:visible`.

### 2. Content Layer yang Super Cepat
Pada versi terbaru ini, Astro mendesain ulang cara membaca berkas Markdown lokal maupun API eksternal. Hasilnya? Waktu *build* berkurang hingga **40%** dibandingkan versi pendahulunya.

> "Astro membuat Anda kembali fokus menulis konten dan kode esensial, tanpa perlu pusing memikirkan konfigurasi bundler yang rumit."

---

## Eksplorasi Fitur Kode Modern

Sebagai pengembang, menampilkan potongan kode yang rapi adalah hal wajib di sebuah blog teknologi. Mari kita tes bagaimana komponen `prose` menangani tag preformat teks:

```typescript
// Mengambil data artikel secara aman di Astro v5
import { getCollection, render } from "astro:content";

export async function AmbilArtikelPopuler() {
  const semuaArtikel = await getCollection("blogs");
  
  return semuaArtikel
    .filter(artikel => artikel.data.category === "Technology")
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'building-a-personal-blog-with-nextjs',
  'Building a Personal Blog with Next.js',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-12T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2017/06/22/20/24/dewdrops-2432391_1280.jpg',
  '["health"]',
  '# Building a Personal Blog with Next.js

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'deploying-full-stack-apps-on-vercel',
  'Deploying Full-Stack Apps on Vercel',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-05T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2016/03/27/18/54/technology-1283624_1280.jpg',
  '["science"]',
  '# Deploying Full-Stack Apps on Vercel

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'getting-started-with-modern-web-development',
  'Getting Started with Modern Web Development',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-02T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2017/08/30/12/45/girl-2696947_1280.jpg',
  '["sports"]',
  '# Getting Started with Modern Web Development

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'optimizing-web-performance-with-nextjs',
  'Optimizing Web Performance with Next.js',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-08T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2021/08/12/10/38/mountains-6540497_1280.jpg',
  '["politics"]',
  '# Optimizing Web Performance with Next.js

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'porto-astro-deskripsi-proyek',
  'Porto‑Astro – Portofolio Blog Modern dengan Astro & TailwindCSS',
  '',
  'Deskripsi lengkap tentang proyek Porto‑Astro, sebuah blog‑portofolio modern yang dibangun dengan Astro, TailwindCSS, dan Bun.',
  'Deskripsi lengkap tentang proyek Porto‑Astro, sebuah blog‑portofolio modern yang dibangun dengan Astro, TailwindCSS, dan Bun.',
  '2026-06-07T00:00:00.000Z',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
  '["general"]',
  '## Ringkasan
Porto‑Astro adalah sebuah **portofolio blog** yang dibangun menggunakan **Astro**, **TailwindCSS**, dan **Bun**. Proyek ini menampilkan cara membuat situs statik yang cepat, SEO‑friendly, dan mudah dikelola dengan konten berbasis **MDX**. Semua halaman dirender secara statik (SSG) dengan opsi untuk rendering dinamis bila diperlukan.

## Latar Belakang & Motivasi
- **Tujuan:** Menyajikan portofolio kerja serta artikel teknis dalam satu situs yang ringan dan responsif.
- **Masalah yang dipecahkan:** Kebanyakan portofolio menggunakan framework SPA yang mengirimkan JavaScript berlebih. Astro memungkinkan menghasilkan HTML statik dengan hanya menambahkan JavaScript bila dibutuhkan, sehingga performa lebih optimal.
- **Target audiens:** Developer web, desainer UI/UX, serta siapa pun yang ingin melihat contoh implementasi blog modern.

## Teknologi yang Digunakan
- **Astro** – framework rendering hybrid (SSR/SSG) dengan dukungan komponen dari berbagai ekosistem (React, Vue, Svelte, dll.).
- **TailwindCSS** – utility‑first CSS framework untuk styling cepat dan konsisten.
- **Bun** – runtime JavaScript modern yang menyediakan package manager, bundler, dan server dev yang sangat cepat.
- **TypeScript & TSX** – penulisan komponen UI yang tipe‑safety‑nya terjamin.
- **MDX** – Markdown dengan kemampuan menanamkan JSX/TSX di dalam konten.
- **GitHub Pages / Vercel (opsional)** – platform deploy statik.

## Arsitektur Proyek
```
web-porto/
├─ src/
│   ├─ pages/
│   │   └─ blog/
│   │        ├─ index.astro          # Daftar semua postingan blog
│   │        └─ [...slug].astro       # Halaman detail postingan (dynamic route)
│   ├─ components/
│   │   └─ blog-card.tsx            # Komponen kartu blog yang reusable
│   ├─ layouts/
│   │   └─ Layout.astro              # Layout utama situs
│   └─ content/
│       └─ blogs/
│           ├─ porto-astro-deskripsi-proyek.mdx   # <--- **File yang dibuat**
│           └─ belajar-astro-v5.mdx   # Contoh postingan lain
├─ public/           # aset statis (gambar, favicon, dll.)
├─ tailwind.config.mjs
└─ package.json
```

## Fitur Utama
- **Daftar blog dinamis** – memanfaatkan `import.meta.glob` untuk mengambil semua file MDX di folder `content/blogs`.
- **Komponen `BlogCard`** – kartu responsif dengan Tailwind, menampilkan judul, excerpt, dan thumbnail.
- **Konten MDX** – penulisan artikel dengan Markdown dan kemampuan menyisipkan komponen React/TSX secara langsung.
- **Dark mode** – konfigurasi Tailwind untuk tema gelap yang otomatis mengikuti preferensi pengguna.
- **Optimasi performa** – gambar lazy‑loaded, minimal JavaScript, dan prefetching link.

## Implementasi Detail
### Routing
- **`src/pages/blog/index.astro`** mengekspor sebuah halaman yang memetakan setiap file MDX menjadi objek postingan dan menampilkannya dalam grid `BlogCard`.
- **`src/pages/blog/[...slug].astro`** menangani rute dinamis; Astro mengekstrak slug dari URL, memuat file MDX terkait, dan merendernya dengan layout `Layout.astro`.

### Komponen `BlogCard`
```tsx
// src/components/components/blog-card.tsx
import type { ComponentProps } from "react";
import { Link } from "astro/router";

interface BlogCardProps extends ComponentProps<''article''> {
  title: string;
  excerpt: string;
  slug: string;
  thumbnail?: string;
}

export default function BlogCard({title, excerpt, slug, thumbnail}: BlogCardProps) {
  return (
    <article className="rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow">
      {thumbnail && (
        <img src={thumbnail} alt={title} className="w-full h-48 object-cover" />
      )}
      <div className="p-4">
        <h2 className="text-xl font-semibold mb-2">{title}</h2>
        <p className="text-gray-600 mb-4 line-clamp-3">{excerpt}</p>
        <Link href={`/blog/${slug}`} className="text-indigo-600 hover:underline">
          Baca selengkapnya →
        </Link>
      </div>
    </article>
  );
}
```

### Konten MDX
File MDX dimulai dengan front‑matter yang berisi metadata:
```mdx
---
title: "Porto‑Astro – Deskripsi Proyek"
date: "2026-06-07"
description: "Artikel yang menjelaskan arsitektur dan fitur utama proyek Porto‑Astro."
image: "/hero.jpg"
tags: ["Astro", "Tailwind", "Bun"]
---
```
Setelah itu Anda dapat menulis Markdown seperti biasa dan menyisipkan komponen TSX, misalnya:
```mdx
<BlogCard title="Contoh" excerpt="Ini contoh" slug="contoh" />
```

### Styling dengan Tailwind
`tailwind.config.mjs` berisi konfigurasi dark mode dan custom color palette yang dipilih untuk tampilan premium.
```js
export default {
  content: ["./src/**/*.{astro,js,ts,tsx,mdx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        primary: "hsl(220, 90%, 56%)",
        accent: "hsl(340, 80%, 60%)",
      },
    },
  },
  plugins: [],
};
```

### Pengembangan Lokal
```bash
# Instal dependensi
bun i
# Jalankan server dev (sudah berjalan pada proyek Anda)
bun run dev
# Build untuk produksi
bun run build
```

### Deploy
Anda dapat men-deploy hasil build (`dist/`) ke platform static hosting seperti Vercel, Netlify, atau GitHub Pages. Contoh dengan Vercel:
```bash
vercel --prod
```

## Instruksi Penggunaan
1. **Clone repo**
   ```bash
   git clone https://github.com/helmiariu/web-porto.git
   cd web-porto
   ```
2. **Instalasi**
   ```bash
   bun i
   ```
3. **Menjalankan lokal**
   ```bash
   bun run dev
   ```
4. **Menambahkan postingan baru**
   - Buat file MDX di `src/content/blogs/` dengan front‑matter seperti contoh di atas.
   - Tuliskan konten, commit, dan push.
5. **Build & Deploy**
   ```bash
   bun run build
   # Deploy hasil `dist/` ke hosting pilihan Anda
   ```

## Kustomisasi & Pengembangan Selanjutnya
- **Penambahan tag & kategori** – extend front‑matter dan buat halaman filter.
- **Pagination** – gunakan `astro:pagination` untuk membagi daftar blog.
- **Integrasi CMS** – hubungkan dengan Netlify CMS atau Storyblok untuk mengelola konten tanpa menulis file.
- **SEO tambahan** – tambahkan meta tag Open Graph, Twitter Card, dan schema.org di `Layout.astro`.
- **Testing** – tambahkan unit test untuk komponen TSX dengan Vitest.

## Kesimpulan
Porto‑Astro menunjukkan bagaimana memanfaatkan kekuatan Astro dan Tailwind untuk membangun situs portofolio yang **ringan**, **responsif**, dan **SEO‑friendly**. Dengan struktur konten berbasis MDX, menambah postingan baru menjadi sangat mudah, sementara komponen reusable memastikan konsistensi UI.

## Referensi
- https://astro.build
- https://tailwindcss.com
- https://bun.sh
- https://mdxjs.com
- https://vercel.com

---
*Artikel ini ditulis menggunakan MDX sehingga dapat langsung diproses oleh Astro pada tahap build.*',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'the-complete-guide-to-typescript-for-beginners',
  'The Complete Guide to TypeScript for Beginners',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-10T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2013/07/21/13/00/rose-165819_1280.jpg',
  '["lifestyle"]',
  '# The Complete Guide to TypeScript for Beginners

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

INSERT INTO blogs (slug, title, subtitle, description, summary, published_at, image, tags, content, is_featured, is_hidden) VALUES (
  'understanding-react-server-components',
  'Understanding React Server Components',
  '',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsa consequatur minus dicta accusantium quos, ratione suscipit id adipisci voluptatibus. Nulla sint repudiandae fugiat tenetur dolores.',
  '2024-11-18T00:00:00.000Z',
  'https://cdn.pixabay.com/photo/2020/02/13/06/49/seascape-4844697_1280.jpg',
  '["business"]',
  '# Understanding React Server Components

This is a dummy content for your blog post. You can write your markdown or MDX elements here.',
  0,
  0
) ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  description = excluded.description,
  summary = excluded.summary,
  published_at = excluded.published_at,
  image = excluded.image,
  tags = excluded.tags,
  content = excluded.content;

