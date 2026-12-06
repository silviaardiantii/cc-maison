# Maison Fleur — Flower Boutique

Website toko bunga responsif dengan katalog, pencarian, filter kategori, keranjang, checkout, dan pelacakan pesanan.

## Teknologi
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js serverless functions (Vercel)
- Database: PostgreSQL di Neon
- Tidak ada pembayaran online otomatis. Pilihan pembayaran hanya dicatat untuk konfirmasi manual oleh admin.

## 1. Siapkan database Neon
1. Buat database PostgreSQL gratis di https://neon.tech/
2. Buka SQL Editor di dashboard Neon.
3. Salin dan jalankan seluruh isi `database/schema.sql`.
4. Salin connection string dari menu **Connect**. Gunakan pooled connection string bila tersedia.

## 2. Jalankan lokal
Pastikan Node.js sudah terpasang. Dari terminal di folder project:

```bash
npm.cmd install
```

Buat file `.env` berdasarkan `.env.example`, lalu isi `DATABASE_URL` dengan connection string Neon.

Install Vercel CLI (jika belum ada):

```bash
npm.cmd install -g vercel
```

Jalankan:

```bash
npx vercel dev
```

Buka alamat lokal yang ditampilkan (biasanya http://localhost:3000).

> Di Windows PowerShell, jika `npm` diblokir oleh Execution Policy, gunakan `npm.cmd` seperti contoh di atas.

## 3. Deploy ke Vercel
1. Upload folder project ke GitHub.
2. Masuk ke https://vercel.com/ lalu **Add New → Project**.
3. Import repository GitHub tersebut.
4. Framework Preset pilih **Other**. Root Directory gunakan folder project.
5. Di **Settings → Environment Variables**, tambahkan:
   - Name: `DATABASE_URL`
   - Value: connection string Neon
6. Deploy. Setiap perubahan yang di-push ke GitHub akan memicu deployment baru.

## API
- `GET /api/products` — daftar produk aktif
- `POST /api/orders` — membuat pesanan, menyimpan item dan mengurangi stok
- `GET /api/track?code=KODE&phone=08...` — melacak pesanan dengan kode dan nomor telepon

## Struktur database
- `products`: katalog, harga, kategori, gambar, stok, status aktif
- `orders`: data pelanggan, alamat, metode pembayaran, total, status
- `order_items`: rincian barang pada setiap pesanan

## Catatan operasional
- Status pesanan awal adalah `Menunggu Konfirmasi`. Ubah status langsung di tabel `orders` melalui Neon SQL Editor setelah pesanan diproses.
- Belum ada dashboard admin, autentikasi admin, integrasi WhatsApp otomatis, atau payment gateway. Jangan menaruh kredensial database di frontend.
- Untuk toko sungguhan, tambahkan autentikasi admin dan transaksi database yang aman sebelum membuka pengelolaan stok/status ke publik.
