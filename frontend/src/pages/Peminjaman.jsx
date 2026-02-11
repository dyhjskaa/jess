import React, { useState, useEffect } from 'react';
import { Container, Button, Table, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../config/api'
import NavigationBar from '../components/Navbar';

const Peminjaman = () => {
  const { user, isAdmin, isPetugas, isPengunjung } = useAuth();
  const [peminjaman, setPeminjaman] = useState([]);
  const [buku, setBuku] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAccModal, setShowAccModal] = useState(false);
  const [currentPeminjaman, setCurrentPeminjaman] = useState(null);
  const [formData, setFormData] = useState({
    buku_id: '',
    tanggal_pinjam: '',
    nama_peminjam: '',
    catatan: ''
  });
  const [accStatus, setAccStatus] = useState('approved');
  const [accCatatan, setAccCatatan] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPeminjaman();
    fetchBuku();
  }, []);

  const fetchPeminjaman = async () => {
    try {
      const response = await api.get('/peminjaman');
      setPeminjaman(response.data);
    } catch (error) {
      setError('Gagal memuat data peminjaman');
    }
  };

  const fetchBuku = async () => {
    try {
      const response = await api.get('/buku');
      setBuku(response.data.filter(b => b.stok > 0));
    } catch (error) {
      console.error('Error fetching buku:', error);
    }
  };

  const handleOpenModal = () => {
    setFormData({
      buku_id: '',
      tanggal_pinjam: new Date().toISOString().split('T')[0],
      nama_peminjam: user?.nama || '',
      catatan: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/peminjaman', formData);
      setSuccess('Peminjaman berhasil diajukan');
      fetchPeminjaman();
      fetchBuku();
      handleCloseModal();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Gagal mengajukan peminjaman');
    }
  };

  const handleOpenAccModal = (peminjamanItem) => {
    setCurrentPeminjaman(peminjamanItem);
    setAccStatus('approved');
    setAccCatatan('');
    setShowAccModal(true);
  };

  const handleAccSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.patch(`/peminjaman/${currentPeminjaman.id}/status`, {
        status: accStatus,
        catatan: accCatatan
      });
      setSuccess(`Peminjaman berhasil di${accStatus === 'approved' ? 'setujui' : 'tolak'}`);
      fetchPeminjaman();
      fetchBuku();
      setShowAccModal(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Gagal memproses peminjaman');
    }
  };

  const handleReturn = async (id) => {
    if (window.confirm('Apakah buku sudah dikembalikan?')) {
      try {
        await api.patch(`/peminjaman/${id}/return`, {
          tanggal_kembali: new Date().toISOString().split('T')[0]
        });
        setSuccess('Buku berhasil dikembalikan');
        fetchPeminjaman();
        fetchBuku();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.message || 'Gagal mengembalikan buku');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus peminjaman ini?')) {
      try {
        await api.delete(`/peminjaman/${id}`);
        setSuccess('Peminjaman berhasil dihapus');
        fetchPeminjaman();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.message || 'Gagal menghapus peminjaman');
      }
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      returned: 'secondary'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const canApprove = isAdmin || isPetugas;

  return (
    <>
      <NavigationBar />

      <Container>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Daftar Peminjaman</h2>
          <Button variant="primary" onClick={handleOpenModal}>
            Ajukan Peminjaman
          </Button>
        </div>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>No</th>
              {!isPengunjung && <th>Nama</th>}
              <th>Buku</th>
              <th>Tgl Pinjam</th>
              <th>Tgl Kembali</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {peminjaman.length === 0 ? (
              <tr>
                <td colSpan={isPengunjung ? 6 : 7} className="text-center">
                  Belum ada data peminjaman
                </td>
              </tr>
            ) : (
              peminjaman.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  {!isPengunjung && <td>{item.nama_peminjam}</td>}
                  <td>{item.judul_buku}</td>
                  <td>{new Date(item.tanggal_pinjam).toLocaleDateString('id-ID')}</td>
                  <td>{item.tanggal_kembali ? new Date(item.tanggal_kembali).toLocaleDateString('id-ID') : '-'}</td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td>
                    {canApprove && item.status === 'pending' && (
                      <Button
                        variant="info"
                        size="sm"
                        className="me-2"
                        onClick={() => handleOpenAccModal(item)}
                      >
                        Proses
                      </Button>
                    )}
                    {canApprove && item.status === 'approved' && (
                      <Button
                        variant="success"
                        size="sm"
                        className="me-2"
                        onClick={() => handleReturn(item.id)}
                      >
                        Kembalikan
                      </Button>
                    )}
                    {isPengunjung && item.status === 'pending' && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        Batalkan
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>

        <Modal show={showModal} onHide={handleCloseModal}>
          <Modal.Header closeButton>
            <Modal.Title>Ajukan Peminjaman</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}

              <Form.Group className="mb-3">
                <Form.Label>Nama</Form.Label>
                <Form.Control
                  type="text"
                  name="nama_peminjam"
                  placeholder="Masukkan nama peminjam"
                  value={formData.nama_peminjam}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Pilih Buku</Form.Label>
                <Form.Select
                  name="buku_id"
                  value={formData.buku_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Pilih Buku --</option>
                  {buku.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.judul} - {b.pengarang} (Stok: {b.stok})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Tanggal Pinjam</Form.Label>
                <Form.Control
                  type="date"
                  name="tanggal_pinjam"
                  value={formData.tanggal_pinjam}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Catatan (Opsional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="catatan"
                  value={formData.catatan}
                  onChange={handleChange}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Ajukan
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Modal Approve/Reject */}
        <Modal show={showAccModal} onHide={() => setShowAccModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Proses Peminjaman</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleAccSubmit}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}

              {currentPeminjaman && (
                <div className="mb-3">
                  <p><strong>Peminjam:</strong> {currentPeminjaman.nama_peminjam}</p>
                  <p><strong>Buku:</strong> {currentPeminjaman.judul_buku}</p>
                  <p><strong>Tanggal:</strong> {new Date(currentPeminjaman.tanggal_pinjam).toLocaleDateString('id-ID')}</p>
                </div>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Keputusan</Form.Label>
                <Form.Select
                  value={accStatus}
                  onChange={(e) => setAccStatus(e.target.value)}
                >
                  <option value="approved">Setujui</option>
                  <option value="rejected">Tolak</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Catatan</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={accCatatan}
                  onChange={(e) => setAccCatatan(e.target.value)}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowAccModal(false)}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Proses
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </>
  );
};

export default Peminjaman;
