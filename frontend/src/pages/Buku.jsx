import React, { useState, useEffect } from 'react';
import { Container, Button, Table, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import NavigationBar from '../components/Navbar';
import api from '../config/api';

const Buku = () => {
  const { user, isAdmin, isPetugas } = useAuth();
  const [buku, setBuku] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBuku, setCurrentBuku] = useState(null);
  const [formData, setFormData] = useState({
    judul: '',
    pengarang: '',
    penerbit: '',
    tahun_terbit: '',
    stok: 0
  });
  const [coverFile, setCoverFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchBuku();
  }, []);

  const fetchBuku = async () => {
    try {
      const response = await api.get('/buku');
      setBuku(response.data);
    } catch (error) {
      setError('Gagal memuat data buku');
    }
  };

  const handleOpenModal = (bukuItem = null) => {
    if (bukuItem) {
      setEditMode(true);
      setCurrentBuku(bukuItem);
      setFormData({
        judul: bukuItem.judul,
        pengarang: bukuItem.pengarang,
        penerbit: bukuItem.penerbit || '',
        tahun_terbit: bukuItem.tahun_terbit || '',
        stok: bukuItem.stok
      });
    } else {
      setEditMode(false);
      setCurrentBuku(null);
      setFormData({
        judul: '',
        pengarang: '',
        penerbit: '',
        tahun_terbit: '',
        stok: 0
      });
    }
    setCoverFile(null);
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

  const handleFileChange = (e) => {
    setCoverFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = new FormData();
    data.append('judul', formData.judul);
    data.append('pengarang', formData.pengarang);
    data.append('penerbit', formData.penerbit);
    data.append('tahun_terbit', formData.tahun_terbit);
    data.append('stok', formData.stok);
    if (coverFile) {
      data.append('cover', coverFile);
    }

    try {
      if (editMode) {
        await api.put(`/buku/${currentBuku.id}`, data);
        setSuccess('Buku berhasil diupdate');
      } else {
        await api.post('/buku', data);
        setSuccess('Buku berhasil ditambahkan');
      }
      fetchBuku();
      handleCloseModal();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Gagal menyimpan buku');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
      try {
        await api.delete(`/buku/${id}`);
        setSuccess('Buku berhasil dihapus');
        fetchBuku();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.message || 'Gagal menghapus buku');
      }
    }
  };

  const canModify = isAdmin || isPetugas;

  return (
    <>
      <NavigationBar />
      <Container>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Daftar Buku</h2>
          {canModify && (
            <Button variant="primary" onClick={() => handleOpenModal()}>
              Tambah Buku
            </Button>
          )}
        </div>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>No</th>
              <th>Judul</th>
              <th>Pengarang</th>
              <th>Penerbit</th>
              <th>Tahun</th>
              <th>Stok</th>
              {canModify && <th>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {buku.length === 0 ? (
              <tr>
                <td colSpan={canModify ? 7 : 6} className="text-center">
                  Belum ada data buku
                </td>
              </tr>
            ) : (
              buku.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.judul}</td>
                  <td>{item.pengarang}</td>
                  <td>{item.penerbit || '-'}</td>
                  <td>{item.tahun_terbit || '-'}</td>
                  <td>
                    <Badge bg={item.stok > 0 ? 'success' : 'danger'}>
                      {item.stok}
                    </Badge>
                  </td>
                  {canModify && (
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        className="me-2"
                        onClick={() => handleOpenModal(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </Button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </Table>

        <Modal show={showModal} onHide={handleCloseModal}>
          <Modal.Header closeButton>
            <Modal.Title>{editMode ? 'Edit Buku' : 'Tambah Buku'}</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSubmit}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  type="text"
                  name="judul"
                  value={formData.judul}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Pengarang</Form.Label>
                <Form.Control
                  type="text"
                  name="pengarang"
                  value={formData.pengarang}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Penerbit</Form.Label>
                <Form.Control
                  type="text"
                  name="penerbit"
                  value={formData.penerbit}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Tahun Terbit</Form.Label>
                <Form.Control
                  type="number"
                  name="tahun_terbit"
                  value={formData.tahun_terbit}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Stok</Form.Label>
                <Form.Control
                  type="number"
                  name="stok"
                  value={formData.stok}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Cover (Opsional)</Form.Label>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Simpan
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </>
  );
};

export default Buku;
