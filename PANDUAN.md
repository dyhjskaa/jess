# Panduan Cepat - Sistem Peminjaman Buku

## Langkah 1: Setup Database

1. Buka phpMyAdmin atau MySQL
2. Buat database baru atau import file `backend/database.sql`
3. Database akan otomatis membuat tabel: users, buku, peminjaman

## Langkah 2: Install Backend

```bash
cd backend
npm install
```

Sesuaikan `.env` dengan database Anda:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=perpustakaan_db
```

Jalankan backend:
```bash
npm start
```

## Langkah 3: Install Frontend

Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```

## Langkah 4: Akses Aplikasi

Buka browser: `http://localhost:3000`

### Cara 1: Register Manual
1. Klik "Daftar di sini"
2. Isi form registrasi
3. Login dengan akun yang dibuat
4. (Untuk jadi admin: Update role di database menjadi 'admin')

### Cara 2: Generate Password Admin
```bash
cd backend
node generate-hash.js
```
Copy hash yang dihasilkan, update di `database.sql`, lalu import ulang.

## Struktur Role

- **Admin**: Bisa kelola buku, user, dan approve peminjaman
- **Petugas**: Bisa kelola buku dan approve peminjaman
- **Pengunjung**: Bisa lihat buku dan ajukan peminjaman

## Fitur Utama

✅ Login & Register dengan JWT
✅ CRUD Buku dengan upload cover
✅ CRUD User (admin only)
✅ Ajukan peminjaman buku
✅ Approve/Reject peminjaman
✅ Kelola pengembalian buku
✅ Dashboard statistik
✅ Role-based access control

## Port yang Digunakan

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

## Troubleshooting

**MySQL tidak connect?**
- Pastikan MySQL sudah running
- Cek kredensial di file `.env`

**Port sudah digunakan?**
- Ubah PORT di `.env` (backend)
- Ubah port di `vite.config.js` (frontend)

**Token expired?**
- Logout dan login ulang

Selamat mencoba! 🚀
