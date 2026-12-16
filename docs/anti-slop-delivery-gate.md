# Anti Slop Delivery Gate

Design Read: logo Om Saf Kue dari pemilik menetapkan hitam dan kuning sebagai warna utama, krem sebagai latar, dan merah baju pada logo sebagai aksen. Fraunces memberi karakter kue tradisional; DM Sans menjaga keterbacaan. ENERGY 2 / RHYTHM 2 / MOTION 3. Fokus awal: judul, foto klepon, dan logo bundar.

## Hard Gate

- R-02 PASS: tidak ada em dash pada teks halaman.
- R-03 PASS: halaman memakai grid responsif dan batas lebar kontainer; screenshot mobile tidak menunjukkan luapan horizontal.
- R-17 PASS: tidak ada statistik.
- R-18 PASS: tidak ada testimoni.
- R-23 PASS: logo dan nama merek diberikan pemilik; foto dan deskripsi produk ditandai sebagai contoh.
- R-24 PASS: semua tautan navigasi menuju ID yang ada pada halaman.
- R-25 PASS: teks hitam pada krem atau kuning, teks kuning pada hitam, dan teks sekunder cokelat gelap.
- R-26 PASS: filter mengubah daftar, tautan melompat ke bagian yang ada.
- R-27 PASS: tidak ada pengambilan data asinkron; daftar contoh tersedia saat halaman dimuat dan pesan kosong disiapkan untuk hasil filter kosong.
- R-28 PASS: tidak ada FAQ.
- R-32 PASS: kontrol native dapat diakses dengan keyboard; focus-visible diberi outline.
- R-33 PASS: semua fitur ditulis langsung dalam sumber Astro, CSS, dan TypeScript.
- R-34 PASS: tidak ada pengalih tema.
- R-35 PASS: build berhasil; filter dan tautan yang terlihat pada viewport mobile dicoba di Pane browser.
- R-36 PASS: tidak ada klaim keamanan, performa, atau pelanggan.
- R-37 PASS: konsep editorial hangat dipilih pemilik, lalu warna diperbarui mengikuti logo yang diberikan.
- R-38 PASS: merek dan nomor kontak berasal dari logo pemilik; deskripsi dan foto disebut contoh; harga tidak dikarang.
- R-39 PASS: dokumen berbahasa Indonesia, judul dan landmark tersedia; gambar memiliki alt; tombol native memiliki state hover, active, focus.
- R-40 PASS: semua gambar memiliki ukuran, foto hero memakai fetchpriority high, gambar katalog lazy; tidak ada skrip pihak ketiga yang memblokir render.

## Purpose Gate

- R-01 PASS: gradien hanya dipakai di bagian bawah foto hero agar teks putih tetap terbaca.
- R-04 PASS: tidak memakai ikon generik.
- R-06 PASS: Fraunces dipakai untuk karakter hangat jajanan tradisional, DM Sans untuk keterbacaan isi.
- R-07 PASS: tidak memakai pola grid atau dot.
- R-08 PASS: tidak memakai panah dekoratif.
- R-09 PASS: tidak memakai badge dekoratif.
- R-10 PASS: tidak memakai glassmorphism.
- R-12 PASS: bayangan datar kuning pada foto hero mengulang warna logo; kartu produk tidak memakai bayangan.
- R-13 PASS: tidak memakai glow.
- R-14 PASS: kartu produk seragam agar daftar kue mudah dibandingkan; bagian hero dan cerita memiliki komposisi berbeda.
- R-19 PASS: gerak masuk hero, reveal saat scroll, respons hover, dan transisi checkout mendukung prefers-reduced-motion; seluruh animasi singkat dan tidak berulang.
- R-22 PASS: foto dummy menggambarkan jenis kue yang ditampilkan.

## Liveliness

- Dials PASS: ENERGY 2 / RHYTHM 2 / MOTION 3 ditetapkan sebelum implementasi.
- Consistency PASS: hero besar, daftar katalog teratur, dan blok cerita gelap memberi variasi ritme.
- Focal point PASS: judul besar dan piring klepon menjadi fokus awal.
- Whitespace PASS: jarak memisahkan hero, penjelasan dummy, katalog, dan cerita.
- Accent PASS: merah dari baju pada logo dipakai secukupnya untuk penekanan judul dan label.
- Motif PASS: bentuk daun dan piring muncul pada seluruh foto kue.
- Design Read PASS: arah desain dan dials dicatat di bagian awal laporan ini.

## Craftsmanship & Quality Locks

- C-1 PASS: keputusan visual mengikuti konsep editorial hangat dan produk jajanan pasar.
- C-2 PASS: semua kontrol memiliki aksi nyata.
- C-3 PASS: bagian yang ada menjelaskan katalog dan status konten contoh.
- C-4 PASS: grid responsif dan focus state tersedia; viewport mobile diperiksa secara visual.
- C-5 PASS: tidak ada statistik atau testimoni palsu.
- R-05 PASS: ritme hero, katalog, dan cerita bervariasi tanpa bagian template tambahan.
- R-11 PASS: radius berbeda untuk gambar hero dan tombol; kartu produk tidak dibulatkan.
- R-15 PASS: CTA spesifik: “Lihat pilihan kue”.
- R-16 PASS: tidak ada jargon pemasaran AI.
- R-20 PASS: logo bundar Om Saf Kue, foto kue, serta warna kuning dan hitam memberi identitas khusus.
- R-21 PASS: tema terang mengikuti bidang putih dan kuning pada logo.
- R-29 PASS: palet inti hitam, kuning, dan krem dengan satu aksen merah dari logo.
- R-30 PASS: komposisi tidak mengikuti tiruan produk perangkat lunak populer.
- R-31 PASS: tiap keputusan utama dijelaskan dalam Design Read dan Purpose Gate.

## Tambahan: keranjang dan checkout contoh

- R-02, R-15, R-16, R-36, R-38 PASS: teks menyebut harga belum tersedia, tidak menyatakan pembayaran atau pengiriman pesanan yang belum terjadi.
- R-03, R-25, R-39 PASS: dialog memiliki lebar responsif, teks gelap di atas latar terang, kontrol native, label form, fokus, dan state hover/disabled.
- R-23, R-24 PASS: tidak ada aset atau tautan navigasi baru yang mengaku sebagai data final.
- R-26, C-2 PASS: tombol tambah, jumlah, hapus, lanjut, kembali, tutup, dan siapkan pesanan memiliki aksi nyata; aksi pengiriman WhatsApp aktif setelah nomor penjual diisi.
- R-27 PASS: keranjang kosong menjelaskan langkah berikutnya; data keranjang tersimpan selama browser mengizinkan localStorage.
- R-32, C-4 PASS: dialog native bisa ditutup dengan Escape; tombol dan form bisa dioperasikan dengan keyboard.
- R-35 PASS: build Astro berhasil; klik tambah, tambah jumlah, lanjut checkout, isi form, dan tampilkan ringkasan diuji di Pane browser.
- R-40 PASS: gambar lama tetap memiliki dimensi; interaksi baru tidak menambah media atau skrip pihak ketiga.
- R-05, R-11, R-29, R-31 PASS: keranjang mengikuti palet dan bentuk yang sudah dipilih untuk katalog.
- Untouched blocks: ilustrasi, hero, cerita, dan footer tetap dalam desain yang diperiksa sebelumnya.

## Tambahan: transisi halaman dan komponen

- R-19 PASS: gerak pembuka memandu perhatian ke judul dan foto, reveal saat scroll menandai perpindahan bagian, dan transisi dialog menjelaskan perpindahan langkah checkout. Tidak ada animasi berulang; durasi maksimum satu elemen di bawah dua detik termasuk jeda.
- R-39 PASS: `prefers-reduced-motion: reduce` mematikan animasi CSS dan animasi Web Animations API tidak dijalankan.
- R-03, C-4 PASS: transform tidak mengubah ukuran tata letak; screenshot mobile dan dialog diperiksa setelah perubahan.
- R-26, R-35 PASS: tombol keranjang masih membuka dialog, dan build Astro berhasil setelah perubahan.
- R-05, R-31 PASS: pola gerak berbeda mengikuti tugas: hero bertahap, kartu muncul saat terlihat, cerita masuk dari samping, dan langkah checkout bergeser pendek.
- Untouched blocks: konten produk, harga, metode checkout, dan foto tidak berubah.

## Tambahan: galeri foto produk

- R-23, R-38 PASS: empat foto baru merupakan gambar dummy yang dibuat khusus untuk jenis kue terkait dan tetap diberi label dummy.
- R-03, R-25, R-39 PASS: pilihan foto berupa tombol berukuran sedikitnya 44 px, memiliki nama aksesibel, penanda aktif dengan garis tepi, serta fokus keyboard.
- R-26, C-2 PASS: memilih foto mini mengganti gambar utama dan teks alternatif; tiap tombol memiliki aksi nyata.
- R-19, R-39 PASS: pergantian foto memakai transisi 260 ms yang tidak berjalan saat prefers-reduced-motion aktif.
- R-35, R-40 PASS: build Astro berhasil, pilihan foto kedua Klepon dicoba di browser, dan seluruh foto memakai ukuran intrinsik serta format WebP.
- R-29, R-31 PASS: bingkai pilihan foto mengikuti palet hitam yang ada; foto tambahan menambah sudut pandang produk tanpa mengubah arah visual.
- Untouched blocks: alur keranjang dan checkout tetap sama.

## Tambahan: deskripsi produk

- R-02, R-15, R-16 PASS: deskripsi memakai kalimat singkat tentang bahan dan tekstur, tanpa slogan generik atau em dash.
- R-23, R-38 PASS: banner halaman menyebut deskripsi produk masih dummy; tidak ada klaim tentang resep atau kualitas toko tertentu.
- R-03, R-25 PASS: deskripsi mengikuti lebar kartu dan warna teks yang sudah dipakai; empat kartu diperiksa pada pratinjau desktop.
- R-26, R-35 PASS: tombol dan galeri tetap berada pada kartu; build Astro berhasil dan halaman pratinjau dimuat.
- R-05, R-31 PASS: teks tambahan membantu keputusan pembeli tanpa menambah bagian halaman yang tidak perlu.
- Untouched blocks: foto, keranjang, dan checkout tetap sama.

## Revisi identitas Om Saf Kue

- R-23, R-37 PASS: nama, logo, dan nomor kontak berasal dari gambar pemilik; arah warna hitam, kuning, dan merah mengikuti logo tersebut.
- R-25 PASS: rasio kontras hitam pada kuning 12,25:1, merah pada krem 7,08:1, dan merah pada kuning 5,13:1.
- R-26, R-38 PASS: checkout membuka WhatsApp ke nomor yang tercetak pada logo dan menjelaskan bahwa pengunjung tetap perlu menekan Kirim; harga masih dikonfirmasi penjual.
- R-32, R-39 PASS: logo di tautan header memiliki nama aksesibel dari teks Om Saf Kue; kontrol tetap memakai elemen native dan fokus terlihat.
- R-35, R-40 PASS: build Astro berhasil; logo termuat, judul halaman benar, tujuan WhatsApp diperiksa di browser, dan tidak ada luapan horizontal pada viewport desktop.
- R-01, R-12, R-29, R-31 PASS: bidang kuning header/footer, teks hitam, aksen merah, dan bayangan datar hero mengulang warna logo dengan tujuan hierarki yang jelas.
- Untouched blocks: foto contoh, galeri, filter, dan penyimpanan keranjang tetap bekerja seperti sebelumnya.

## Tambahan: dialog detail produk

- R-23, R-38 PASS: dialog menampilkan foto dan deskripsi contoh yang sudah ada pada kartu; tidak menambah harga atau klaim baru.
- R-24, R-26, C-2 PASS: foto dan nama membuka dialog; pilihan foto mengganti gambar; tombol tambah memasukkan produk ke keranjang.
- R-03, R-25, R-39 PASS: dialog memakai elemen native, lebar responsif, tombol Tutup yang terlihat, dan warna hitam pada krem/kuning dengan kontras memadai.
- R-32, C-4 PASS: Escape menutup dialog dan fokus kembali ke tombol produk; dialog dapat digulir pada layar sempit.
- R-19 PASS: animasi masuk dialog singkat dan berhenti pada prefers-reduced-motion.
- R-35, R-40 PASS: build Astro berhasil; buka, ganti foto, tambah ke keranjang, dan Escape diuji di browser; gambar dialog memiliki ukuran intrinsik.
- Untouched blocks: kategori, checkout WhatsApp, dan identitas Om Saf Kue tetap sesuai pemeriksaan sebelumnya.

## Tambahan: perbaikan responsif katalog

- R-03 PASS: katalog memakai satu kolom sampai 560 px, dua kolom pada lebar menengah sampai 1150 px, dan empat kolom ketika lebar cukup.
- R-03, R-39 PASS: tombol filter dan jumlah berukuran sedikitnya 44 px; pilihan foto tetap dapat diketuk.
- R-27, C-4 PASS: dialog detail memakai foto yang lebih pendek serta tinggi mengikuti viewport dinamis pada ponsel; konten panjang dapat digulir.
- R-35 PASS: build Astro berhasil. Pada viewport 316, 470, 556, 596, 897, 996, 1147, dan 1436 px, jumlah kolom dan luapan horizontal diperiksa di browser; tidak ada luapan.
- R-05, R-31 PASS: breakpoint mengikuti lebar minimum kartu yang masih terbaca pada screenshot pemilik, bukan daftar ukuran perangkat.
- Untouched blocks: isi produk, foto, galeri, keranjang, dan checkout tidak berubah.
