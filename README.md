# Om Saf Kue

Katalog kue basah dengan Astro. Identitas dan logo mengikuti gambar yang diberikan pemilik. Foto dan deskripsi produk masih contoh.

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://localhost:4321`. Jalankan `npm run build` untuk membuat situs statis di `dist`.

Data produk ada di `src/data/catalog.json`, foto di `public/images`, dan gaya halaman di `public/styles.css`. Setiap kue bisa memiliki satu atau lebih foto.

## Kelola katalog dari website

Setelah konfigurasi login selesai, buka `https://domain-anda/admin/` dan masuk dengan akun GitHub yang memiliki akses tulis ke repository `makbar666/kue-basah`. Buka **Katalog → Daftar kue**, lalu tambah, ubah, urutkan, atau hapus produk. Setiap produk memerlukan nama, rasa/bahan singkat, deskripsi, kategori, dan minimal satu foto. Tekan **Publish** untuk menyimpan perubahan ke GitHub. Vercel akan membangun ulang situs dari commit tersebut; perubahan tidak langsung tampil sebelum deployment selesai.

Admin memakai Decap CMS. Untuk mengaktifkan login pada deployment Vercel:

1. Tentukan domain produksi yang akan dipakai (contoh: `https://kue-basah-mauve.vercel.app`).
2. Di GitHub, buka **Settings → Developer settings → OAuth Apps → New OAuth App**. Isi Homepage URL dengan domain produksi dan Authorization callback URL dengan `https://domain-anda/api/callback`.
3. Di Vercel Project Settings → Environment Variables, tambahkan `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, dan `CMS_SITE_URL` (URL produksi lengkap, tanpa slash di akhir). Simpan secret hanya di Vercel, jangan di repository.
4. Redeploy proyek. Buka `/admin/` pada domain yang sama dengan `CMS_SITE_URL`. URL preview Vercel tidak dipakai untuk login admin.

Hanya akun GitHub dengan izin tulis ke repository yang dapat mempublikasikan konten. Repo ini publik, sehingga permintaan OAuth dibatasi ke izin `public_repo`. Endpoint `/api/auth` dan `/api/callback` berjalan sebagai Vercel Functions dan tidak tersedia lewat `astro dev` biasa; uji login pada deployment Vercel.

## Keranjang dan checkout

Pengunjung dapat menambah kue, mengubah jumlah, dan mengisi data pemesan. Keranjang disimpan di localStorage browser. Checkout membuka WhatsApp ke nomor Om Saf Kue yang tercetak pada logo (`081375259962`), dengan rincian pesanan siap dikirim. Pengunjung masih perlu menekan **Kirim** di WhatsApp. Harga dan ketersediaan dikonfirmasi oleh penjual; situs ini belum menghitung total atau memproses pembayaran.

Nomor tujuan berada pada atribut `data-whatsapp` di dialog `#cart-dialog` dalam `src/pages/index.astro`. Gunakan format internasional tanpa tanda plus. Jika nomor dihapus, checkout kembali menampilkan ringkasan lokal tanpa mengirim pesan.

## Deploy ke Vercel

Impor repository GitHub ini melalui **Add New > Project** dan pilih framework **Astro**. Vercel mendeteksi build command `npm run build` dan output `dist` secara otomatis. Katalog publik tetap statis; variabel lingkungan di atas diperlukan untuk login admin.

## Gerak antarmuka

Hero masuk saat halaman dibuka; katalog, kartu kue, cerita, dan footer bergerak saat terlihat. Tombol, keranjang, dan langkah checkout memberi respons singkat. Gerak non-esensial dimatikan saat pengunjung memilih pengurangan gerak di sistem operasi.

## Detail produk

Klik foto, nama, atau area kartu kue untuk membuka dialog detail. Dialog menampilkan seluruh foto produk, kategori, bahan, deskripsi, dan tombol untuk memasukkan kue ke keranjang. Tombol Escape menutup dialog dan mengembalikan fokus ke produk.
