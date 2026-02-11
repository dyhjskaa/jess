import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <Container className="min-vh-100 d-flex align-items-center">
      <Row className="w-100 justify-content-center">
        <Col md={6} lg={4}>
          <Card>
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <h2>📚 Perpustakaan</h2>
                <p className="text-muted">Silahkan login untuk melanjutkan</p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Login'}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <small>
                  Belum punya akun? <Link to="/register">Daftar di sini</Link>
                </small>
              </div>

              <div className="mt-4 p-3 bg-light rounded border shadow-sm">
                <p className="mb-2 fw-bold small text-primary">🚀 Akun Demo:</p>
                <div className="d-flex flex-column gap-2">
                  <div className="d-flex justify-content-between align-items-center bg-white p-2 rounded border-bottom">
                    <span className="small fw-bold">Admin</span>
                    <code className="small">admin / admin123</code>
                  </div>
                  <div className="d-flex justify-content-between align-items-center bg-white p-2 rounded border-bottom">
                    <span className="small fw-bold">Petugas</span>
                    <code className="small">petugas / admin123</code>
                  </div>
                  <div className="d-flex justify-content-between align-items-center bg-white p-2 rounded">
                    <span className="small fw-bold">User</span>
                    <code className="small">user / admin123</code>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
