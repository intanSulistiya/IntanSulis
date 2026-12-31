# Porto Intan Sulistiya

Portofolio Next.js (App Router) dalam dua bahasa (EN/ID), dengan mode gelap.

## Menjalankan

```bash
npm ci
npm run dev
```

Buka http://localhost:3000.

## Halaman

- `/` porto: profil, proyek, dan kontak.
- `/play` meja 3D (three.js, hanya dimuat di halaman ini) dan game "Bubu tangkap stroberi".

## Lokasi isi

- Teks: `src/locales/translations.ts`
- Proyek: `src/components/const.tsx` (data EN dan ID terpisah, ubah keduanya)
- Gaya: `src/app/globals.css`
- CV: `public/pdf/`

## Screenshot proyek

Simpan gambar di `public/image/projects/` (webp, 1280×720), lalu isi `image` (dan `images` untuk tambahan) pada proyek di `const.tsx`, di data EN dan ID.
Di dialog detail, dua gambar atau lebih otomatis menjadi slider (`src/components/ImageSlider.tsx`).
Gambar yang ada diambil dari aplikasi yang dijalankan lokal dengan data demo.
Selama isinya masih `/api/placeholder/...`, kartu menampilkan "Screenshot coming soon".

## Belum tersambung

Tombol musik masih memutar melodi contoh, belum playlist Spotify.

## Deploy

Vercel, project `intan-porto`. Branch untuk tampilan ini: `porto.V3`.
