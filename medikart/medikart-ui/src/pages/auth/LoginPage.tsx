import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await authApi.login(form.email, form.password);
      login(user);
      if (user.role === 'PHARMACIST') navigate('/pharmacist');
      else if (user.role === 'ADMIN')  navigate('/admin');
      else                             navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>💊</div>
          <h1 style={styles.title}>MediKart</h1>
          <p style={styles.sub}>Sign in to your account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label className="form-label">Password</label>
              <Link to="/forgot-password" style={{ fontSize: '.8125rem' }}>Forgot password?</Link>
            </div>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={loading}
            style={{ marginTop: '.5rem' }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>

        {/* Demo hints */}
        <div style={styles.demo}>
          <p style={{ fontWeight: 600, marginBottom: '.4rem', color: 'var(--text-secondary)' }}>
            Demo Accounts
          </p>
          {[
            { role: 'Customer',   email: 'patient@demo.com',    pw: 'demo1234' },
            { role: 'Pharmacist', email: 'pharmacist@demo.com', pw: 'demo1234' },
            { role: 'Admin',      email: 'admin@demo.com',      pw: 'demo1234' },
          ].map(d => (
            <div key={d.role} style={styles.demoRow}>
              <span style={{ fontWeight: 500 }}>{d.role}</span>
              <code style={styles.code}>{d.email}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #e8f5f0 0%, #f0f9ff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 8px 40px rgba(0,0,0,.1)',
  },
  header: { textAlign: 'center', marginBottom: '2rem' },
  logo: { fontSize: '3rem', marginBottom: '.5rem' },
  title: { fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-green)', margin: 0 },
  sub: { color: 'var(--text-muted)', marginTop: '.25rem', fontSize: '.9rem' },
  footer: {
    textAlign: 'center',
    marginTop: '1.25rem',
    fontSize: '.9rem',
    color: 'var(--text-secondary)',
  },
  demo: {
    marginTop: '1.5rem',
    padding: '1rem',
    background: 'var(--bg-page)',
    borderRadius: '8px',
    fontSize: '.8125rem',
  },
  demoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '.25rem 0',
  },
  code: {
    background: 'var(--border)',
    padding: '.15rem .4rem',
    borderRadius: '4px',
    fontSize: '.75rem',
  },
};

export default LoginPage;
