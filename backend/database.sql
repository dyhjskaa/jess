CREATE DATABASE IF NOT EXISTS perpustakaan_db;
USE perpustakaan_db;

-- Tabel Users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  role ENUM('admin', 'petugas', 'pengunjung') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Buku
CREATE TABLE IF NOT EXISTS buku (
  id INT PRIMARY KEY AUTO_INCREMENT,
  judul VARCHAR(200) NOT NULL,
  pengarang VARCHAR(100) NOT NULL,
  penerbit VARCHAR(100),
  tahun_terbit INT,
  stok INT DEFAULT 0,
  cover VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Peminjaman
CREATE TABLE IF NOT EXISTS peminjaman (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  nama_peminjam VARCHAR(100) NOT NULL,
  buku_id INT NOT NULL,

  tanggal_pinjam DATE NOT NULL,
  tanggal_kembali DATE,
  status ENUM('pending', 'approved', 'rejected', 'returned') DEFAULT 'pending',
  catatan TEXT,
  approved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (buku_id) REFERENCES buku(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default admin
-- PENTING: Setelah menjalankan npm install di backend, jalankan:
-- node generate-hash.js
-- Untuk mendapatkan hash password yang benar, lalu update query di bawah

-- Sementara, gunakan ini (password: admin123)
INSERT INTO users (username, password, nama, email, role) VALUES 
('admin', '$2a$10$ThjZrcpithqpzlSAuAh6DOYiZYAhvW7QTk0tz7lW7AqzWOHSxjfKq', 'Administrator', 'admin@perpustakaan.com', 'admin'),
('petugas', '$2a$10$ThjZrcpithqpzlSAuAh6DOYiZYAhvW7QTk0tz7lW7AqzWOHSxjfKq', 'Petugas Demo', 'petugas@perpustakaan.com', 'petugas'),
('user', '$2a$10$ThjZrcpithqpzlSAuAh6DOYiZYAhvW7QTk0tz7lW7AqzWOHSxjfKq', 'Pengunjung Demo', 'user@perpustakaan.com', 'pengunjung');

-- Atau register manual melalui aplikasi dengan role pengunjung,
-- lalu update role di database menjadi admin
