# Rasa Rumah

Contoh landing page katalog kue basah dengan Astro. Nama merek, informasi produk, dan foto masih dummy.

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://localhost:4321`. Untuk membuat versi statis, jalankan `npm run build`; hasilnya ada di folder `dist`.

Data produk ada di `src/pages/index.astro`, foto WebP di `public/images`, dan gaya halaman di `public/styles.css`.

## Keranjang dan checkout contoh

Pengunjung dapat menambah kue, mengubah jumlah, dan mengisi data pemesan. Keranjang disimpan di localStorage browser. Harga belum tersedia, jadi checkout tidak menghitung total atau memproses pembayaran.

Untuk mengirim ringkasan ke WhatsApp penjual, isi nomor tujuan internasional tanpa tanda plus pada atribut `data-whatsapp` di dialog `#cart-dialog` dalam `src/pages/index.astro`, misalnya `6281234567890`. Jika atribut kosong, checkout hanya menampilkan ringkasan lokal dan tidak mengirim pesanan.

## Deploy ke Vercel

1. Impor repository GitHub ini di Vercel melalui **Add New > Project**.
2. Pilih framework **Astro**. Untuk proyek statis ini, Vercel mendeteksi build command `npm run build` dan output `dist` secara otomatis.
3. Deploy tanpa variabel lingkungan tambahan.

Situs ini masih contoh: keranjang tersimpan di browser pengunjung, tidak ada basis data atau pembayaran, dan checkout tidak mengirim pesanan sampai nomor WhatsApp penjual diisi pada atribut `data-whatsapp`.

## Gerak antarmuka

Hero masuk saat halaman dibuka; katalog, kartu kue, bagian cerita, dan footer bergerak saat terlihat. Tombol, keranjang, dan langkah checkout memberi respons singkat. Semua gerak non-esensial berhenti ketika pengunjung memilih pengurangan gerak di sistem operasi.

## Galeri foto produk

Setiap kue memiliki dua foto dummy. Klik foto mini di bawah gambar utama untuk melihat sudut pengambilan lain. Foto pengganti disimpan di `public/images` dengan akhiran `-2.webp`.

## Deskripsi produk

Tiap kartu menampilkan ringkasan bahan dan deskripsi singkat. Teks contoh berada pada array `cakes` di `src/pages/index.astro`; ganti dengan informasi produk asli saat tersedia.
