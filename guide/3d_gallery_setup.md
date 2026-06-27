# Panduan Setup Aset 3D Gallery (Final, No Light, & Wireframe)

Panduan ini menjelaskan cara mempersiapkan, menamai, dan mengunggah aset 3D agar dapat ditampilkan dengan benar di fitur **3D Gallery** dalam 3 mode tampilan: **Final**, **No Light (Unlit)**, dan **Wireframe**.

---

## 📂 Struktur Direktori Aset di Cloudflare R2

Semua aset untuk satu album galeri 3D harus diletakkan dalam satu folder khusus di Cloudflare R2 Bucket (`dev-web-porto-r2` untuk lokal/dev, atau bucket produksi) dengan struktur berikut:

```text
assets/3Dgallery/[album-slug]/
├── [nama_model].glb              <-- Model utama untuk mode "Final" & "No Light"
├── [nama_model]_wireframe.glb    <-- Model wireframe untuk mode "Wireframe"
├── preview.png                   <-- Gambar screenshot/render utama (index 0)
├── detail_1.jpg                  <-- Gambar detail/render tambahan
└── detail_2.jpg                  <-- Gambar detail/render tambahan
```

> [!NOTE]
> Ganti `[album-slug]` dengan slug album yang sesuai (misalnya: `helmet`, `sci-fi-sword`, dll.). Slug ini harus unik dan akan dicocokkan dengan data di database D1.

---

## 🏷️ Aturan Penamaan File Aset

Agar sistem dapat mengidentifikasi tipe file secara otomatis, Anda harus mengikuti aturan penamaan berikut:

### 1. Model Utama (Mode **Final** & **No Light**)
- **Format File**: `.glb` (GL Transmission Format Binary).
- **Aturan Nama**: Bebas, asalkan **tidak mengandung kata "wireframe"** di dalam nama filenya.
- **Contoh**: `model.glb`, `helmet.glb`, atau `sword_main.glb`.
- **Fungsi**:
  - **Final**: Menampilkan model dengan material/lighting default (PBR shading).
  - **No Light**: Menampilkan model yang sama dengan mengabaikan pencahayaan sekitar (Flat shading / Unlit texture).

### 2. Model Wireframe (Mode **Wireframe**)
- **Format File**: `.glb`.
- **Aturan Nama**: Nama file **wajib mengandung kata "wireframe"** (case-insensitive).
- **Contoh**: `model_wireframe.glb`, `helmet-wireframe.glb`, atau `sword_Wireframe.glb`.
- **Fungsi**: Menampilkan bentuk garis-garis mesh (wireframe) dari model 3D Anda. Anda perlu mengekspor model versi wireframe secara terpisah dari software 3D Anda (misalnya Blender) ke format `.glb`.

### 3. Gambar & Screenshot (`images`)
- **Format File**: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`, `.svg`.
- **Aturan Nama**: Bebas. File gambar pertama yang ditemukan akan dijadikan poster/thumbnail utama saat model sedang dimuat.

---

## 🗄️ Konfigurasi Database D1 (`album_metadata`)

Agar album 3D terdaftar di halaman galeri, tambahkan baris baru ke tabel `album_metadata` dengan ketentuan berikut:

1. **`albumSlug`**: Harus sama persis dengan nama folder `[album-slug]` di R2 (misal: `helmet`).
2. **`title`**: Judul album yang akan ditampilkan di web.
3. **`softwareList`**: Array JSON berisi slug software 3D yang digunakan (misal: `["blender", "substance-painter"]`).
4. **`isHidden`**: Set ke `0` (atau `false`) agar album tampil secara publik.

---

## 💡 Tips Ekspor Model 3D

### Mode Wireframe di Blender
Jika Anda menggunakan Blender, Anda dapat membuat model wireframe dengan cara:
1. Gandakan model Anda.
2. Tambahkan modifier **Wireframe** pada model duplikat tersebut.
3. Berikan material sederhana (misalnya emisi warna hijau/putih tanpa bayangan).
4. Ekspor model duplikat tersebut secara terpisah sebagai `.glb` dengan nama berakhiran `_wireframe.glb`.
