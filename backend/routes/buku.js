const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get semua buku
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [buku] = await db.query('SELECT * FROM buku ORDER BY created_at DESC');
    res.json(buku);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Get buku by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [buku] = await db.query('SELECT * FROM buku WHERE id = ?', [req.params.id]);
    if (buku.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }
    res.json(buku[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Create buku (Admin & Petugas)
router.post('/', authenticateToken, authorizeRole('admin', 'petugas'), upload.single('cover'), async (req, res) => {
  try {
    const { judul, pengarang, penerbit, tahun_terbit, stok } = req.body;
    const cover = req.file ? req.file.filename : null;

    if (!judul || !pengarang) {
      return res.status(400).json({ message: 'Judul dan pengarang harus diisi' });
    }

    const [result] = await db.query(
      'INSERT INTO buku (judul, pengarang, penerbit, tahun_terbit, stok, cover) VALUES (?, ?, ?, ?, ?, ?)',
      [judul, pengarang, penerbit, tahun_terbit, stok || 0, cover]
    );

    res.status(201).json({ message: 'Buku berhasil ditambahkan', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Update buku (Admin & Petugas)
router.put('/:id', authenticateToken, authorizeRole('admin', 'petugas'), upload.single('cover'), async (req, res) => {
  try {
    const { judul, pengarang, penerbit, tahun_terbit, stok } = req.body;
    const cover = req.file ? req.file.filename : null;

    // Cek apakah buku ada
    const [existing] = await db.query('SELECT * FROM buku WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }

    let query = 'UPDATE buku SET judul = ?, pengarang = ?, penerbit = ?, tahun_terbit = ?, stok = ?';
    let params = [judul, pengarang, penerbit, tahun_terbit, stok];

    if (cover) {
      query += ', cover = ?';
      params.push(cover);
    }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    await db.query(query, params);

    res.json({ message: 'Buku berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

// Delete buku (Admin & Petugas)
router.delete('/:id', authenticateToken, authorizeRole('admin', 'petugas'), async (req, res) => {
  try {
    const [existing] = await db.query('SELECT * FROM buku WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }

    await db.query('DELETE FROM buku WHERE id = ?', [req.params.id]);
    res.json({ message: 'Buku berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

module.exports = router;
