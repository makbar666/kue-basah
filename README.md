# Om Saf Kue

Katalog kue basah dengan Astro. Identitas dan logo mengikuti gambar yang diberikan pemilik. Foto dan deskripsi produk masih contoh.

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://localhost:4321`. Jalankan `npm run build` untuk membuat situs statis di `dist`.

Data produk ada di `src/pages/index.astro`, foto WebP di `public/images`, dan gaya halaman di `public/styles.css`. Setiap kue memiliki dua foto yang bisa dipilih dan deskripsi singkat.

## Keranjang dan checkout

Pengunjung dapat menambah kue, mengubah jumlah, dan mengisi data pemesan. Keranjang disimpan di localStorage browser. Checkout membuka WhatsApp ke nomor Om Saf Kue yang tercetak pada logo (`081375259962`), dengan rincian pesanan siap dikirim. Pengunjung masih perlu menekan **Kirim** di WhatsApp. Harga dan ketersediaan dikonfirmasi oleh penjual; situs ini belum menghitung total atau memproses pembayaran.

Nomor tujuan berada pada atribut `data-whatsapp` di dialog `#cart-dialog` dalam `src/pages/index.astro`. Gunakan format internasional tanpa tanda plus. Jika nomor dihapus, checkout kembali menampilkan ringkasan lokal tanpa mengirim pesan.

## Deploy ke Vercel

Impor repository GitHub ini melalui **Add New > Project** dan pilih framework **Astro**. Vercel mendeteksi build command `npm run build` dan output `dist` secara otomatis. Proyek statis ini tidak membutuhkan variabel lingkungan.

## Gerak antarmuka

Hero masuk saat halaman dibuka; katalog, kartu kue, cerita, dan footer bergerak saat terlihat. Tombol, keranjang, dan langkah checkout memberi respons singkat. Gerak non-esensial dimatikan saat pengunjung memilih pengurangan gerak di sistem operasi.

## Detail produk

Klik foto, nama, atau area kartu kue untuk membuka dialog detail. Dialog menampilkan dua foto, kategori, bahan, deskripsi, dan tombol untuk memasukkan kue ke keranjang. Tombol Escape menutup dialog dan mengembalikan fokus ke produk.
