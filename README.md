# Kelompok 12
## Anggota Kelompok
- Muhammad Syamil(4525210130)
- Rakha athallah fawwaz (4525210061)
- Arsanti Nur Indriani (4525210128)
- Nisrina Akilla (4525210126)
- Chelsy Olivia M.H (4525210028)
# PadelHub Indonesia

Website komunitas dan booking lapangan padel dengan login pemain dan dashboard admin.

> **Ini prototipe/demo.** Belum ada server, database online, maupun pembayaran sungguhan. Semua data disimpan di browser. Jangan gunakan untuk data asli atau transaksi nyata. Lihat [Keamanan](#keamanan) dan [Batasan](#batasan-yang-diketahui).

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Cara Menjalankan](#cara-menjalankan)
- [Akun Demo](#akun-demo)
- [Panduan Singkat](#panduan-singkat)
- [Struktur File](#struktur-file)
- [Penyimpanan Data](#penyimpanan-data)
- [Pengembangan](#pengembangan)
- [Keamanan](#keamanan)
- [Batasan yang Diketahui](#batasan-yang-diketahui)
- [Pemecahan Masalah](#pemecahan-masalah)
- [Rencana Pengembangan](#rencana-pengembangan)

## Fitur

### Pemain

- Daftar, login (email atau nomor WhatsApp), logout, dan edit profil
- Booking lapangan: pilih klub, tanggal (7 hari ke depan), lapangan, jam, dan durasi 1 atau 2 jam
- Tambahan sewa raket dan tabung bola (maksimal 8 per jenis)
- Gabung atau buat sesi open match (4 pemain per sesi), dengan filter level
- Simulasi checkout dan pembayaran
- Halaman **Jadwal Saya** untuk melihat tiket, menyalin teks undangan, dan membatalkan jadwal

### Admin

| Menu | Fungsi |
|---|---|
| Reservasi | Tambah, ubah, batalkan, pulihkan, hapus |
| Open Match | Buat, ubah, hapus, tambah atau keluarkan pemain |
| Pengguna | Tambah dan ubah akun, ganti password dan peran, aktifkan, nonaktifkan, hapus |
| Klub & Lapangan | Tambah, ubah, hapus, atur harga sewa |
| Jam & Harga | Atur jam main, harga raket dan bola, biaya layanan |
| Pembayaran | Tambah, ubah, aktifkan, nonaktifkan, hapus metode |
| Konten Website | Ubah sebagian teks website, promo, statistik, dan tampilan tombol demo |
| Data & Backup | Unduh backup, pulihkan data, reset website |

Admin juga bisa memakai fitur pemain lewat tombol **Pakai Sebagai Pemain**, lalu kembali lewat **Panel Admin**.

## Teknologi

- HTML, CSS, dan JavaScript tanpa framework dan tanpa proses build
- [Tailwind CSS](https://tailwindcss.com) lewat Play CDN
- [Lucide Icons](https://lucide.dev) lewat CDN
- Google Fonts (Inter dan Plus Jakarta Sans)
- `localStorage` untuk penyimpanan data
- Web Crypto API (PBKDF2) untuk hash password

## Cara Menjalankan

Kebutuhan: browser modern dan koneksi internet (untuk memuat Tailwind, ikon, dan font).

### Cara 1: Buka langsung

1. Ekstrak file ZIP.
2. Pastikan semua file website berada dalam satu folder.
3. Buka `index.html` di browser.

### Cara 2: Server lokal

Jalankan perintah ini di folder proyek (membutuhkan Python):

```bash
python -m http.server 8000
```

Lalu buka <http://localhost:8000>. Di sebagian komputer, perintahnya `python3`.

> Login hanya berjalan di **HTTPS**, **localhost**, atau file yang dibuka langsung. Membuka lewat alamat HTTP biasa, misalnya `http://192.168.1.10:8000` dari HP, membuat login gagal.

## Akun Demo

| Peran | Email | Password |
|---|---|---|
| Pemain | `dimas@padelhub.id` | `User123!` |
| Admin | `admin@padelhub.id` | `Admin123!` |

Akun ini dibuat saat website pertama kali dibuka. Jika password diubah lewat panel admin, tabel ini dan tombol **Isi akun demo** tidak ikut berubah.

## Panduan Singkat

### Sebagai pemain

1. Klik **Daftar & Mulai Main** untuk membuat akun, atau **Masuk** jika sudah punya.
2. Pilih klub, tanggal, lapangan, dan jam.
3. Klik **Lanjut ke Pembayaran**, pilih metode, lalu selesaikan simulasi.
4. Lihat tiket di **Jadwal Saya**.

Password baru minimal 8 karakter serta berisi huruf dan angka.

### Sebagai admin

1. Klik **Masuk**, lalu login dengan akun admin.
2. Pilih menu di dashboard.
3. Sebelum melakukan perubahan besar, buka **Data & Backup** dan klik **Unduh Backup**.

Pendaftaran umum hanya membuat akun pemain. Akun admin baru dibuat lewat menu **Pengguna**.

Aturan pengaman:

- Admin tidak bisa menghapus, menonaktifkan, atau menurunkan peran akunnya sendiri.
- Harus ada minimal satu klub, satu lapangan di tiap klub, dan satu metode pembayaran aktif.

## Struktur File

```text
.
├── index.html           # Struktur semua halaman dan modal
├── style.css            # Scrollbar, animasi, dan pola latar
├── tailwind-config.js   # Warna dan font Tailwind
├── auth.js              # Penyimpanan, login, daftar, sesi, dan hak akses
├── script.js            # Data awal, booking, open match, checkout, dan tiket
├── admin.js             # Dashboard admin, backup, dan reset
└── README.md            # Dokumentasi
```

Urutan pemuatan skrip di `index.html` jangan diubah:

1. Tailwind CDN, Lucide, lalu `tailwind-config.js` (di `<head>`)
2. `auth.js`, `script.js`, lalu `admin.js` (di akhir `<body>`)

## Penyimpanan Data

| Kunci `localStorage` | Isi |
|---|---|
| `padelhub_db_v1` | `users`, `openMatches`, `bookings`, dan `settings` |
| `padelhub_session_v1` | ID akun yang sedang login |

- Data hanya tersedia di browser tempat data itu dibuat dan tidak tersinkron antarperangkat.
- Membuka lewat file langsung dan lewat `localhost` bisa menghasilkan data yang terpisah. Pindahkan dengan fitur backup.
- Menghapus data situs di browser akan menghapus data website.
- File backup berisi data akun, termasuk hash password. Jangan bagikan atau unggah ke repository publik.

### Backup dan reset

Semua dilakukan lewat menu **Data & Backup**:

- **Unduh Backup:** menyimpan seluruh data ke file JSON.
- **Pulihkan dari Backup:** mengganti seluruh data dengan isi file.
- **Reset ke Data Awal:** menghapus semua data dan perubahan.

Jika tidak bisa masuk sebagai admin, buka Developer Tools (F12), pilih tab **Console**, jalankan perintah di bawah, lalu muat ulang halaman.

```js
localStorage.removeItem('padelhub_db_v1');
localStorage.removeItem('padelhub_session_v1');
```

> Perintah ini **menghapus semua data website** di browser tersebut.

## Pengembangan

- **Data awal** (klub, jam, harga, pembayaran, teks) ada di `DEFAULT_SETTINGS` dalam `script.js`. Setelah database terbentuk, perubahan di kode tidak otomatis menimpa pengaturan yang sudah tersimpan. Ubah lewat panel admin, atau reset data (backup dulu).
- **Sesi open match dan tiket contoh** ada di `SEED_OPEN_MATCHES` dan `SEED_BOOKINGS`.
- **Warna dan font** diatur di `tailwind-config.js`.
- **Akun demo** diatur di `DEMO_ACCOUNTS` dalam `auth.js`. Perubahan password di sini tidak mengubah akun yang sudah tersimpan.
- **Input pengguna** yang dimasukkan ke `innerHTML` harus melalui `escapeHtml()`.

## Keamanan

Login di versi ini **hanya untuk demo**:

- Password disimpan sebagai hash PBKDF2-SHA-256 (100.000 iterasi) dengan salt, tetapi seluruh data tetap bisa dibaca dan diubah dari browser.
- Pengecekan peran berjalan di browser, sehingga orang yang paham teknis bisa menjadikan dirinya admin.
- Password akun demo tertulis di `auth.js`.
- Tombol masuk cepat membuka akun pemain demo tanpa password.
- Belum ada pembatasan percobaan login, verifikasi email atau nomor HP, maupun lupa password.

Menyembunyikan tombol demo atau mengganti password **tidak** membuat versi ini aman untuk publik. Sebelum dipakai sungguhan, pindahkan autentikasi, data, dan pengecekan hak akses ke server, serta hapus akun dan tombol demo.

## Batasan yang Diketahui

- **Perubahan admin tidak terlihat oleh pengunjung di perangkat lain**, termasuk jika website sudah di-hosting.
- **Pembayaran hanya simulasi.** Tidak ada uang yang diproses, termasuk saat refund.
- **Kode QR hanya gambar hiasan** yang sama di semua tiket dan tidak bisa dipakai untuk check-in.
- **Jam tidak otomatis penuh setelah dibooking**, sehingga jadwal yang sama bisa dipesan dua kali.
- Status jam **Penuh** diatur manual oleh admin dan berlaku untuk semua klub serta tanggal.
- Teks promo dan label **2 Jam (Hemat)** tidak memberi potongan harga atau bonus apa pun.
- Pemain belum bisa mengganti password sendiri. Admin dapat menggantinya lewat menu **Pengguna**.
- Nama dan logo website, warna, tata letak, serta sebagian teks belum bisa diubah dari panel admin.
- Warna `court-50`, `court-100`, `court-800`, dan `court-900` dipakai tetapi belum didefinisikan di `tailwind-config.js`, sehingga sebagian warna tidak muncul.
- Tailwind Play CDN ditujukan untuk pengembangan, bukan produksi.
- Lucide dimuat dengan versi `@latest`, sehingga pembaruan di sana bisa memengaruhi ikon.
- Fitur salin undangan memakai `document.execCommand('copy')` yang sudah usang.

## Pemecahan Masalah

| Masalah | Solusi |
|---|---|
| Tampilan polos atau warna hilang | Ekstrak ZIP, pastikan semua file satu folder, dan periksa koneksi internet |
| Tombol tidak berfungsi | Pastikan semua file `.js` ada, lalu cek pesan error di Console (F12) |
| Muncul pesan bahwa login butuh HTTPS | Buka file langsung, pakai `localhost`, atau gunakan HTTPS |
| Data hilang atau berbeda | Pastikan memakai browser dan alamat yang sama, atau pulihkan dari backup |
| Perubahan data awal di kode tidak muncul | Data lama masih tersimpan. Backup, lalu reset |
| Tombol demo tidak muncul | Login sebagai admin, buka **Konten Website**, lalu tampilkan **Akses Demo** |

## Rencana Pengembangan

Usulan sebelum website dipakai sungguhan:

- [ ] Autentikasi dan database online (misalnya Supabase, Firebase, atau backend sendiri)
- [ ] Hak akses per peran yang diperiksa di server
- [ ] Ketersediaan jam per lapangan dan tanggal, dengan pencegahan booking ganda
- [ ] Integrasi payment gateway
- [ ] Kode QR unik per tiket dan proses check-in
- [ ] Lupa dan ganti password
- [ ] Build Tailwind menjadi CSS statis dan kunci versi library

---

 
