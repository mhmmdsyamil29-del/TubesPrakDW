# Kelompok 12
## Anggota Kelompok
- Muhammad Syamil(4525210130)
- Rakha athallah fawwaz (4525210061)
- Arsanti Nur Indriani (4525210128)
- Nisrina Akilla (4525210126)
- Chelsy Olivia M.H (4525210028)
# PadelHub Indonesia

Website komunitas dan booking lapangan padel dengan akun dan dashboard pemain. Versi ini tidak menyertakan dashboard maupun akun admin.

> **Prototipe/demo.** Belum ada server, database online, maupun pembayaran sungguhan. Data disimpan di browser. Jangan gunakan untuk transaksi atau data sensitif.

## Fitur pemain

- Daftar, login (email atau nomor WhatsApp), logout, dan edit profil
- Booking lapangan: pilih klub, tanggal, lapangan, jam, dan durasi
- Tambahan sewa raket dan tabung bola
- Gabung atau buat sesi Open Match
- Simulasi checkout dan pembayaran
- Halaman Jadwal Saya untuk melihat tiket, menyalin undangan, dan membatalkan jadwal

## Cara menjalankan

1. Ekstrak ZIP.
2. Pastikan `index.html`, `style.css`, `tailwind-config.js`, `auth.js`, dan `script.js` berada dalam satu folder.
3. Buka `index.html` di browser, atau jalankan server lokal:

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000.

## Akun demo pemain

- Email: `dimas@padelhub.id`
- Password: `User123!`

Pengguna juga dapat membuat akun sendiri melalui halaman Daftar.

## Struktur file

```text
.
├── index.html           # Struktur halaman dan modal pemain
├── style.css            # Tampilan, scrollbar, animasi, dan pola latar
├── tailwind-config.js   # Warna dan font Tailwind
├── auth.js              # Penyimpanan, login, daftar, dan sesi pemain
├── script.js            # Booking, open match, checkout, dan tiket
└── README.md            # Dokumentasi
```

## Penyimpanan data

Data tersimpan di browser melalui `localStorage` dengan kunci:

- `padelhub_db_v1`: akun pemain, Open Match, booking, dan pengaturan
- `padelhub_session_v1`: sesi akun yang sedang login

Versi ini otomatis menghapus akun berperan admin dari data lokal lama saat database dibaca. Jika ingin memulai ulang seluruh data, buka Developer Tools (F12) → Console, lalu jalankan:

```js
localStorage.removeItem('padelhub_db_v1');
localStorage.removeItem('padelhub_session_v1');
```

Perintah tersebut menghapus seluruh data PadelHub di browser tersebut.

## Catatan keamanan dan batasan

- Ini hanya prototipe sisi browser; data dapat dibaca atau diubah melalui Developer Tools.
- Password di-hash menggunakan PBKDF2-SHA-256, tetapi hal tersebut tidak menjadikan aplikasi siap produksi.
- Pembayaran dan refund hanya simulasi.
- Ketersediaan jam belum disinkronkan antarperangkat dan belum mencegah semua kemungkinan booking ganda.
- Sebelum digunakan sungguhan, pindahkan autentikasi, penyimpanan, dan validasi booking ke backend serta integrasikan payment gateway.

## Link Figma

https://www.figma.com/design/p4R8Z9CN8gKpfmNoCmGabu/PadelHub?node-id=0-1&t=YlHCt893NtEcMAtb-0