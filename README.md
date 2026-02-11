# Sistem Peminjaman Buku

Aplikasi web peminjaman buku dengan 3 role: Admin, Petugas, dan Pengunjung.

## Teknologi yang Digunakan

### Backend
- Node.js
- Express.js
- MySQL2
- bcryptjs (enkripsi password)
- jsonwebtoken (autentikasi)
- multer (upload file)
- body-parser
- CORS

### Frontend
- React 18
- Vite
- React Router DOM
- Bootstrap 5
- React Bootstrap
- Axios

## Fitur Berdasarkan Role

### Admin
- ✅ CRUD Buku
- ✅ CRUD User
- ✅ Approve/Reject Peminjaman
- ✅ Kelola Pengembalian Buku

### Petugas
- ✅ CRUD Buku
- ✅ Approve/Reject Peminjaman
- ✅ Kelola Pengembalian Buku

### Pengunjung
- ✅ Lihat Daftar Buku
- ✅ Ajukan Peminjaman
- ✅ Lihat Status Peminjaman

## Instalasi

### 1. Clone atau Download Project

```bash
cd perpustakaan-app
```

### 2. Setup Database

1. Buka MySQL/phpMyAdmin
2. Import file `backend/database.sql`
3. Atau jalankan query di file tersebut secara manual

### 3. Setup Backend

```bash
cd backend
npm install
```

Edit file `.env` sesuai konfigurasi database Anda:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=perpustakaan_db
JWT_SECRET=your_jwt_secret_key_here_change_in_production
```

Jalankan server backend:
```bash
npm start
# atau dengan nodemon untuk development
npm run dev
```

Server akan berjalan di `http://localhost:5000`

### 4. Setup Frontend

```bash
cd frontend
npm install
```

Jalankan aplikasi frontend:
```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## Akun Default

Setelah setup database, Anda bisa login dengan:
- **Username:** admin
- **Password:** admin123

**PENTING:** Segera ganti password setelah login pertama kali!

## Struktur Database

### Tabel `users`
- id (Primary Key)
- username (Unique)
- password (Hashed)
- nama
- email (Unique)
- role (enum: admin, petugas, pengunjung)
- created_at

### Tabel `buku`
- id (Primary Key)
- judul
- pengarang
- penerbit
- tahun_terbit
- stok
- cover (path file gambar)
- created_at
- updated_at

### Tabel `peminjaman`
- id (Primary Key)
- user_id (Foreign Key → users)
- buku_id (Foreign Key → buku)
- tanggal_pinjam
- tanggal_kembali
- status (enum: pending, approved, rejected, returned)
- catatan
- approved_by (Foreign Key → users)
- created_at
- updated_at

## API Endpoints

### Authentication
- `POST /api/auth/register` - Registrasi user baru
- `POST /api/auth/login` - Login

### Buku
- `GET /api/buku` - Get semua buku
- `GET /api/buku/:id` - Get buku by ID
- `POST /api/buku` - Tambah buku (Admin, Petugas)
- `PUT /api/buku/:id` - Update buku (Admin, Petugas)
- `DELETE /api/buku/:id` - Hapus buku (Admin, Petugas)

### Users
- `GET /api/users` - Get semua users (Admin)
- `GET /api/users/:id` - Get user by ID (Admin)
- `POST /api/users` - Tambah user (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Hapus user (Admin)

### Peminjaman
- `GET /api/peminjaman` - Get semua peminjaman
- `GET /api/peminjaman/:id` - Get peminjaman by ID
- `POST /api/peminjaman` - Ajukan peminjaman
- `PATCH /api/peminjaman/:id/status` - Approve/Reject (Admin, Petugas)
- `PATCH /api/peminjaman/:id/return` - Kembalikan buku (Admin, Petugas)
- `DELETE /api/peminjaman/:id` - Hapus peminjaman

## Cara Menggunakan

### 1. Registrasi & Login
1. Buka aplikasi di browser (`http://localhost:3000`)
2. Klik "Daftar di sini" untuk registrasi (role default: pengunjung)
3. Login dengan username dan password yang sudah dibuat

### 2. Menambah Buku (Admin/Petugas)
1. Klik menu "Buku"
2. Klik tombol "Tambah Buku"
3. Isi form dan upload cover (opsional)
4. Klik "Simpan"

### 3. Mengajukan Peminjaman (Semua Role)
1. Klik menu "Peminjaman"
2. Klik tombol "Ajukan Peminjaman"
3. Pilih buku yang tersedia (stok > 0)
4. Isi tanggal pinjam dan catatan
5. Klik "Ajukan"

### 4. Approve Peminjaman (Admin/Petugas)
1. Klik menu "Peminjaman"
2. Pada peminjaman dengan status "pending", klik "Proses"
3. Pilih "Setujui" atau "Tolak"
4. Tambahkan catatan jika perlu
5. Klik "Proses"

### 5. Kembalikan Buku (Admin/Petugas)
1. Klik menu "Peminjaman"
2. Pada peminjaman dengan status "approved", klik "Kembalikan"
3. Konfirmasi pengembalian

### 6. Kelola User (Admin)
1. Klik menu "Users"
2. Klik "Tambah User" untuk menambah user baru
3. Pilih role yang sesuai (admin/petugas/pengunjung)

## Troubleshooting

### Error koneksi database
- Pastikan MySQL sudah berjalan
- Periksa kredensial di file `.env`
- Pastikan database sudah dibuat dan tabel sudah di-import

### Port sudah digunakan
- Ubah port di `.env` (backend) atau `vite.config.js` (frontend)

### Token tidak valid
- Logout dan login kembali
- Hapus localStorage di browser (F12 → Application → Local Storage)

## Pengembangan Lebih Lanjut

Fitur yang bisa ditambahkan:
- Denda keterlambatan
- Perpanjangan peminjaman
- Laporan statistik
- Export data ke Excel/PDF
- Notifikasi email
- Search dan filter buku
- Rating dan review buku
- History peminjaman per user

## Lisensi

Free to use for educational purposes.
