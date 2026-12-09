# Toko Sumber Rejeki — Aplikasi Akuntansi & Stok (multi-perangkat)

Aplikasi web untuk toko kelontong: kasir, kulakan, pengeluaran, stok, barang yang harus dibeli,
buku besar, laba rugi, posisi keuangan, backup dan restore.
Tampilan berjalan di **GitHub Pages**, data tersimpan di **Supabase** sehingga beberapa
perangkat bisa mencatat ke data yang sama.

> Panduan langkah demi langkah: lihat **PANDUAN_LENGKAP.md** (di paket unduhan; jangan diunggah bila berisi catatan pribadi).

## Struktur

| Berkas | Fungsi |
|---|---|
| `index.html` | Halaman utama dan gaya tampilan |
| `config.js` | **Isi dengan URL dan kunci publik Supabase Anda** |
| `js/app.js` | Logika aplikasi (akuntansi, kasir, stok, laporan) |
| `js/cloud.js` | Login dan sinkron data dengan Supabase |
| `assets/logo.webp` | Logo toko |
| `supabase/schema.sql` | Skema database + aturan keamanan (dijalankan sekali di Supabase) |
| `.nojekyll`, `.gitignore` | Pendukung GitHub Pages / pencegah data ikut terunggah |

## Ringkas cara kerja

- Login memakai email + password dari Supabase Auth (pendaftaran umum dimatikan).
- Setiap perubahan hanya mengirim baris yang berubah; perangkat lain menerima lewat Realtime.
- Tidak ada data toko di repositori ini. Data awal diimpor sekali dari file cadangan milik Anda.
- Kunci `anon/publishable` di `config.js` memang publik; keamanan dijaga login dan aturan RLS.
  **Jangan pernah** menaruh kunci `service_role` / `secret` di repositori.

## Mencoba di komputer

```
python3 -m http.server 8000      # lalu buka http://localhost:8000
```
