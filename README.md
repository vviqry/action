# Gudang Kue — Katalog Digital (Payakumbuh)

Web katalog statis untuk ghost kitchen **Gudang Kue** (Payakumbuh, Sumatera Barat), dirancang mobile-first untuk dipasang di link bio Instagram [`@gudang.kue`](https://www.instagram.com/gudang.kue/).

- **Sepenuhnya statis**: React + Vite + Tailwind CSS + `lucide-react` (tanpa backend, database, login, atau API key).
- **Font lokal**: Fredoka & Nunito dibundel lokal via `@fontsource` tanpa request ke server luar.
- **Pemesanan langsung**: Tombol **Pesan via WA** di tiap kartu produk dan tombol WA mengambang menuju `6285169175438` dengan pesan otomatis URL-encoded.
- **Keamanan**: CSP ketat di `vercel.json`, `frame-ancestors 'none'`, validasi input & `localStorage`, batas tipe/ukuran foto, tanpa `dangerouslySetInnerHTML` atau `eval`.

---

## Struktur Proyek

```text
gudang-kue/
├── public/
│   ├── logo.png                 # Logo header & og:image
│   ├── favicon.png              # Favicon browser
│   ├── apple-touch-icon.png     # Ikon layar utama HP
│   └── images/products/         # Foto produk (.webp)
├── src/
│   ├── data/products.json       # Data katalog produk
│   ├── components/              # Komponen UI & EditorPanel (Mode Edit)
│   └── lib/                     # Helper WA, validasi, kompresi WebP, ZIP export
├── tests/                       # Unit test (`npm test`)
├── vercel.json                  # Konfigurasi build & security headers Vercel
└── vite.config.js               # Konfigurasi Vite + preview security headers
```

---

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Pengujian & build:

```bash
npm test         # Menjalankan unit test
npm run build    # Build produksi ke folder dist/
npm run preview  # Preview hasil build beserta security headers
npm audit        # Audit kerentanan dependensi
```

---

## Cara Edit Katalog (Mode Edit / Draft)

Katalog memiliki **Mode Edit** bawaan langsung di browser:

1. **Membuka Mode Edit**:
   - **Di komputer/laptop**: tekan **`Ctrl + X`** (tidak aktif saat kursor berada di kolom input/textarea agar fungsi *Cut* tetap normal).
   - **Di HP**: **tap logo Gudang Kue 5 kali** berturut-turut dalam ~2,5 detik.
2. **Mengedit menu**:
   - **Tambah** produk baru, **Ubah** detail produk, **Hapus** produk, atau **Naik/Turunkan** urutan tampil.
   - Pilih hingga **3 foto** per produk (JPG/PNG/WebP, maks. 10 MB per foto) — foto otomatis dikompres ke **WebP** di browser, dan Anda bisa mengatur urutan foto utama.
   - Kosongkan harga agar tampil sebagai **"Tanya harga"**.
3. **Draft lokal**:
   - Semua perubahan otomatis tersimpan di penyimpanan browser (`IndexedDB`) Anda saja sebagai draft (ditandai label **"Draft, belum dipublikasikan"**). Pengunjung lain belum melihat perubahan tersebut sampai Anda mem-publish ke GitHub.
   - Tekan **Reset** kapan saja untuk membatalkan draft dan kembali ke data asli `src/data/products.json`.

---

## Cara Publish Perubahan lewat GitHub

Agar perubahan dari Mode Edit tampil untuk semua pengunjung:

1. Di panel Mode Edit, tekan tombol **Export** untuk mengunduh `gudang-kue-export.zip` (atau tekan **Unduh products.json saja** jika tidak menambah foto baru).
2. Ekstrak `gudang-kue-export.zip` ke folder root proyek dan timpa file lama:
   - `src/data/products.json`
   - `public/images/products/*.webp` (foto-foto baru)
3. Commit dan push ke GitHub:
   ```bash
   git add src/data/products.json public/images/products/
   git commit -m "update menu gudang kue"
   git push
   ```
   *(Tanpa terminal/komputer, Anda juga bisa mengunggah file lewat website GitHub: buka repositori → **Add file** → **Upload files**.)*
4. Setelah Vercel selesai deploy (±1 menit), buka kembali web katalog, masuk ke Mode Edit, lalu tekan **Reset** agar browser memakai data publik terbaru.

---

## Cara Deploy ke Vercel lewat GitHub

1. **Push proyek ke GitHub** (pastikan `.env` dan `node_modules/` tidak ikut ter-commit; sudah diatur di `.gitignore`):
   ```bash
   git init
   git add .
   git commit -m "initial commit katalog gudang kue"
   git branch -M main
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```
2. **Hubungkan ke Vercel**:
   - Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repositori GitHub Anda.
   - Pengaturan build otomatis terbaca dari `vercel.json`:
     - **Framework Preset**: Vite
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Klik **Deploy**.
3. **Pasang di Bio Instagram**:
   - Salin URL `.vercel.app` (atau domain kustom Anda) ke bio Instagram `@gudang.kue`.
   - Setiap kali ada `git push` baru ke branch `main`, Vercel otomatis mem-build dan memperbarui situs.
