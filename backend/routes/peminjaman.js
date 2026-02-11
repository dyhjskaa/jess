const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Get semua peminjaman
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT p.*, 
             u.username,
             b.judul as judul_buku,
             b.pengarang,
             a.nama as nama_approver
      FROM peminjaman p
      JOIN users u ON p.user_id = u.id
      JOIN buku b ON p.buku_id = b.id
      LEFT JOIN users a ON p.approved_by = a.id
    `;

    // Pengunjung hanya bisa lihat peminjaman sendiri
    if (req.user.role === 'pengunjung') {
      query += ' WHERE p.user_id = ?';
      const [peminjaman] = await db.query(query + ' ORDER BY p.created_at DESC', [req.user.id]);
      return res.json(peminjaman);
    }

    // Admin & Petugas bisa lihat semua
    const [peminjaman] = await db.query(query + ' ORDER BY p.created_at DESC');
    res.json(peminjaman);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Get peminjaman by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [peminjaman] = await db.query(`
      SELECT p.*, 
             u.username,
             b.judul as judul_buku,
             b.pengarang,
             a.nama as nama_approver
      FROM peminjaman p
      JOIN users u ON p.user_id = u.id
      JOIN buku b ON p.buku_id = b.id
      LEFT JOIN users a ON p.approved_by = a.id
      WHERE p.id = ?
    `, [req.params.id]);

    if (peminjaman.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    // Pengunjung hanya bisa lihat peminjaman sendiri
    if (req.user.role === 'pengunjung' && peminjaman[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    res.json(peminjaman[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Ajukan peminjaman (Semua role)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { buku_id, tanggal_pinjam, catatan } = req.body;

    if (!buku_id || !tanggal_pinjam) {
      return res.status(400).json({ message: 'Buku dan tanggal pinjam harus diisi' });
    }

    // Cek stok buku
    const [buku] = await db.query('SELECT stok FROM buku WHERE id = ?', [buku_id]);
    if (buku.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }

    if (buku[0].stok <= 0) {
      return res.status(400).json({ message: 'Stok buku tidak tersedia' });
    }

    const namaPeminjam = req.body.nama_peminjam || req.user.nama;

    await db.query(
      'INSERT INTO peminjaman (user_id, nama_peminjam, buku_id, tanggal_pinjam, catatan, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, namaPeminjam, buku_id, tanggal_pinjam, catatan || null, 'pending']
    );

    res.status(201).json({ message: 'Peminjaman berhasil diajukan' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Approve/Reject peminjaman (Admin & Petugas)
router.patch('/:id/status', authenticateToken, authorizeRole('admin', 'petugas'), async (req, res) => {
  try {
    const { status, catatan } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid' });
    }

    // Cek peminjaman
    const [peminjaman] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [req.params.id]);
    if (peminjaman.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    if (peminjaman[0].status !== 'pending') {
      return res.status(400).json({ message: 'Peminjaman sudah diproses' });
    }

    // Update status peminjaman
    await db.query(
      'UPDATE peminjaman SET status = ?, approved_by = ?, catatan = ? WHERE id = ?',
      [status, req.user.id, catatan || peminjaman[0].catatan, req.params.id]
    );

    // Kurangi stok jika approved
    if (status === 'approved') {
      await db.query('UPDATE buku SET stok = stok - 1 WHERE id = ?', [peminjaman[0].buku_id]);
    }

    res.json({ message: `Peminjaman berhasil di${status === 'approved' ? 'setujui' : 'tolak'}` });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Kembalikan buku (Admin & Petugas)
router.patch('/:id/return', authenticateToken, authorizeRole('admin', 'petugas'), async (req, res) => {
  try {
    const { tanggal_kembali } = req.body;

    const [peminjaman] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [req.params.id]);
    if (peminjaman.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    if (peminjaman[0].status !== 'approved') {
      return res.status(400).json({ message: 'Peminjaman belum disetujui' });
    }

    // Update status ke returned
    await db.query(
      'UPDATE peminjaman SET status = ?, tanggal_kembali = ? WHERE id = ?',
      ['returned', tanggal_kembali || new Date(), req.params.id]
    );

    // Tambah stok buku
    await db.query('UPDATE buku SET stok = stok + 1 WHERE id = ?', [peminjaman[0].buku_id]);

    res.json({ message: 'Buku berhasil dikembalikan' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Delete peminjaman (Admin only atau pengunjung untuk peminjaman pending milik sendiri)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [peminjaman] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [req.params.id]);
    if (peminjaman.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    }

    // Pengunjung hanya bisa hapus peminjaman pending milik sendiri
    if (req.user.role === 'pengunjung') {
      if (peminjaman[0].user_id !== req.user.id || peminjaman[0].status !== 'pending') {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
    }

    await db.query('DELETE FROM peminjaman WHERE id = ?', [req.params.id]);
    res.json({ message: 'Peminjaman berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

module.exports = router;
