import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { prescriptionApi } from '../../api/prescriptionApi';
import { PrescriptionSummary } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';

const PharmacistDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState<PrescriptionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    prescriptionApi.listPending().then(setQueue).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard…" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🔬 Pharmacist Dashboard</h2>
          <p className="page-subtitle">
            Welcome, {user?.name} &mdash; License review panel
          </p>
        </div>
        <Link to="/pharmacist/review" className="btn btn-primary">
          📋 Open Review Queue
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="stat-icon">⏳</div>
          <div className="stat-label">Pending Reviews</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{queue.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-label">Approved Today</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {queue.filter(q => q.status === 'APPROVED').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-label">Rejected Today</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {queue.filter(q => q.status === 'REJECTED').length}
          </div>
        </div>
      </div>

      {/* Compliance Reminder */}
      <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
        ⚖️ <strong>Compliance Reminder:</strong> Every review decision is immutable and recorded
        against your license ID. Only approve prescriptions from verified, licensed practitioners.
      </div>

      {/* Pending Queue */}
      <div className="card">
        <div className="card-title">⏳ Pending Prescriptions</div>
        {queue.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <div>🎉</div>
            <h3>All caught up!</h3>
            <p>No prescriptions pending review.</p>
          </div>
        ) : (
          <div className="table-wrap" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>File</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {queue.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>📄 {p.originalFileName}</div>
                      <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                        {p.id.slice(-10)}
                      </div>
                    </td>
                    <td>{new Date(p.uploadedAt).toLocaleString('en-IN', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <Link to={`/pharmacist/review/${p.id}`} className="btn btn-primary btn-sm">
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PharmacistDashboardPage;
