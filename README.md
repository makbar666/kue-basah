# Om Saf Kue

Katalog kue basah dengan Astro. Identitas dan logo mengikuti gambar yang diberikan pemilik. Foto dan deskripsi produk masih contoh.

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://localhost:4321`. Jalankan `npm run build` untuk membuat situs statis di `dist`.

Data awal ada di `src/data/catalog.json`; data aktif dibaca dari tabel `products` Neon. Foto disimpan di `public/images`, dan satu produk dapat memakai beberapa foto.

## Kelola katalog dari website

Buka `/admin/`, buat akun Neon Auth dengan email pemilik, lalu masuk. Endpoint server memeriksa token Neon Auth dan hanya mengizinkan alamat pada `ADMIN_EMAIL` untuk menyimpan katalog. Setelah login, Anda dapat mengubah nama, bahan, deskripsi, kategori, daftar foto, dan urutan produk. Perubahan disimpan langsung di Postgres dan segera dibaca halaman katalog; GitHub/Vercel tidak perlu membangun ulang setelah setiap edit.

Untuk menyiapkan database lokal dan mengisi empat produk awal, jalankan `npm run db:seed`. Di Vercel, set environment variables berikut lalu redeploy:

- `DATABASE_URL`: pooled URL Neon untuk query aplikasi.
- `NEON_AUTH_BASE_URL` dan `NEON_AUTH_JWKS_URL`: URL yang dibuat saat Neon Auth diaktifkan.
- `PUBLIC_NEON_AUTH_BASE_URL`: samakan dengan `NEON_AUTH_BASE_URL`; dipakai browser untuk login.
- `ADMIN_EMAIL`: email terverifikasi yang diizinkan mengubah katalog.

Login Neon Auth harus menerima origin situs produksi `https://kue-basah-mauve.vercel.app` di trusted origins. Pendaftaran akun dapat dilakukan dari `/admin/`, tetapi hanya email terverifikasi yang sama persis dengan `ADMIN_EMAIL` dapat membuka pengelola dan menyimpan perubahan. Atur `ADMIN_EMAIL` di Vercel ke email yang Anda gunakan untuk mendaftar. Untuk memindahkan admin ke email lain, ubah nilai tersebut di Vercel.

Foto saat ini tetap disimpan di GitHub di `public/images`; admin mengubah daftar path foto, belum mengunggah file. Tambahkan file foto melalui GitHub sebelum memasukkan path baru seperti `/images/kue-baru.webp`.

## Keranjang dan checkout

Pengunjung dapat menambah kue, mengubah jumlah, dan mengisi data pemesan. Keranjang disimpan di localStorage browser. Checkout membuka WhatsApp ke nomor Om Saf Kue yang tercetak pada logo (`081375259962`), dengan rincian pesanan siap dikirim. Pengunjung masih perlu menekan **Kirim** di WhatsApp. Harga dan ketersediaan dikonfirmasi oleh penjual; situs ini belum menghitung total atau memproses pembayaran.

Nomor tujuan berada pada atribut `data-whatsapp` di dialog `#cart-dialog` dalam `src/pages/index.astro`. Gunakan format internasional tanpa tanda plus. Jika nomor dihapus, checkout kembali menampilkan ringkasan lokal tanpa mengirim pesan.

## Deploy ke Vercel

Impor repository GitHub ini melalui **Add New > Project** dan pilih framework **Astro**. Build menggunakan Astro Vercel adapter. Variabel lingkungan di atas diperlukan untuk membaca katalog dan login admin.

## Gerak antarmuka

Hero masuk saat halaman dibuka; katalog, kartu kue, cerita, dan footer bergerak saat terlihat. Tombol, keranjang, dan langkah checkout memberi respons singkat. Gerak non-esensial dimatikan saat pengunjung memilih pengurangan gerak di sistem operasi.

## Detail produk

Klik foto, nama, atau area kartu kue untuk membuka dialog detail. Dialog menampilkan seluruh foto produk, kategori, bahan, deskripsi, dan tombol untuk memasukkan kue ke keranjang. Tombol Escape menutup dialog dan mengembalikan fokus ke produk.
