import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { prescriptionApi } from '../../api/prescriptionApi';
import { orderApi } from '../../api/orderApi';
import { PrescriptionSummary, Order } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<PrescriptionSummary[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([prescriptionApi.list(), orderApi.listMyOrders()])
      .then(([p, o]) => { setPrescriptions(p); setOrders(o); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard…" />;

  const pending  = prescriptions.filter(p => p.status === 'PENDING').length;
  const approved = prescriptions.filter(p => p.status === 'APPROVED' && !p.consumed).length;
  const active   = orders.filter(o => !['DELIVERED','CANCELLED'].includes(o.status)).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>👋 Welcome back, {user?.name.split(' ')[0]}!</h2>
          <p className="page-subtitle">Here's a summary of your MediKart account</p>
        </div>
        <Link to="/catalog" className="btn btn-primary">
          💊 Browse Medicines
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-label">Prescriptions</div>
          <div className="stat-value">{prescriptions.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-label">Awaiting Review</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{pending}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-label">Valid Prescriptions</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{approved}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-label">Active Orders</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>{active}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent Prescriptions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>📋 Recent Prescriptions</h3>
            <Link to="/prescriptions" style={{ fontSize: '.875rem' }}>View all →</Link>
          </div>
          {prescriptions.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div>📂</div>
              <p>No prescriptions yet.</p>
              <Link to="/prescriptions/upload" className="btn btn-primary btn-sm" style={{ marginTop: '.75rem' }}>
                Upload Prescription
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
              {prescriptions.slice(0, 4).map(p => (
                <Link key={p.id} to={`/prescriptions/${p.id}`} style={styles.rxRow}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '.9rem' }}>{p.originalFileName}</div>
                    <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      {new Date(p.uploadedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <StatusBadge status={p.consumed ? 'CONSUMED' : p.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>📦 Recent Orders</h3>
            <Link to="/orders" style={{ fontSize: '.875rem' }}>View all →</Link>
          </div>
          {orders.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div>🛒</div>
              <p>No orders yet.</p>
              <Link to="/catalog" className="btn btn-primary btn-sm" style={{ marginTop: '.75rem' }}>
                Shop Now
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
              {orders.slice(0, 4).map(o => (
                <Link key={o.id} to={`/orders/${o.id}`} style={styles.rxRow}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '.9rem' }}>Order #{o.id.slice(-8)}</div>
                    <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      ₹{o.total.toFixed(2)} · {new Date(o.placedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <StatusBadge status={o.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>⚡ Quick Actions</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/prescriptions/upload" className="btn btn-primary">📤 Upload Prescription</Link>
          <Link to="/catalog" className="btn btn-outline">💊 Browse Catalog</Link>
          <Link to="/cart" className="btn btn-outline">🛒 View Cart</Link>
          <Link to="/orders" className="btn btn-ghost">📦 Track Orders</Link>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  rxRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '.6rem .75rem',
    borderRadius: '8px',
    border: '1px solid var(--border)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'background 150ms',
  },
};

export default DashboardPage;
