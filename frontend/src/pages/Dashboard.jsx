import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import NavigationBar from '../components/Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBuku: 0,
    totalPeminjaman: 0,
    pendingPeminjaman: 0,
    totalUsers: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [bukuRes, peminjamanRes] = await Promise.all([
        api.get('/buku'),
        api.get('/peminjaman')
      ]);

      const newStats = {
        totalBuku: bukuRes.data.length,
        totalPeminjaman: peminjamanRes.data.length,
        pendingPeminjaman: peminjamanRes.data.filter(p => p.status === 'pending').length,
      };

      if (user.role === 'admin') {
        const usersRes = await api.get('/users');
        newStats.totalUsers = usersRes.data.length;
      }

      setStats(newStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <>
      <NavigationBar />
      <Container>
        <h2 className="mb-4">Dashboard</h2>
        
        <Row>
          <Col md={6} lg={3} className="mb-4">
            <Card className="text-center">
              <Card.Body>
                <h1 className="text-primary">{stats.totalBuku}</h1>
                <p className="text-muted mb-0">Total Buku</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3} className="mb-4">
            <Card className="text-center">
              <Card.Body>
                <h1 className="text-success">{stats.totalPeminjaman}</h1>
                <p className="text-muted mb-0">Total Peminjaman</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3} className="mb-4">
            <Card className="text-center">
              <Card.Body>
                <h1 className="text-warning">{stats.pendingPeminjaman}</h1>
                <p className="text-muted mb-0">Pending</p>
              </Card.Body>
            </Card>
          </Col>

          {user.role === 'admin' && (
            <Col md={6} lg={3} className="mb-4">
              <Card className="text-center">
                <Card.Body>
                  <h1 className="text-info">{stats.totalUsers}</h1>
                  <p className="text-muted mb-0">Total Users</p>
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>

        <Card>
          <Card.Body>
            <h5>Selamat Datang, {user?.nama}!</h5>
            <p className="text-muted mb-0">
              Anda login sebagai <strong>{user?.role}</strong>
            </p>
            {user.role === 'admin' && (
              <p className="mt-2 mb-0">Anda memiliki akses penuh untuk mengelola buku, user, dan peminjaman.</p>
            )}
            {user.role === 'petugas' && (
              <p className="mt-2 mb-0">Anda dapat mengelola buku dan menyetujui peminjaman.</p>
            )}
            {user.role === 'pengunjung' && (
              <p className="mt-2 mb-0">Anda dapat melihat dan meminjam buku yang tersedia.</p>
            )}
          </Card.Body>
        </Card>
      </Container>
    </>
  );
};

export default Dashboard;
