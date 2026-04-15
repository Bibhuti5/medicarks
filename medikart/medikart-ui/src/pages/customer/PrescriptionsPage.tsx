import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { prescriptionApi } from '../../api/prescriptionApi';
import { PrescriptionSummary } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';

const PrescriptionsPage: React.FC = () => {
  const [items, setItems] = useState<PrescriptionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    prescriptionApi.list()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? items :
    items.filter(p => p.status === filter);

  if (loading) return <Spinner label="Loading prescriptions…" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📋 My Prescriptions</h2>
          <p className="page-subtitle">Manage your uploaded prescriptions</p>
        </div>
        <Link to="/prescriptions/upload" className="btn btn-primary">
          + Upload New
        </Link>
      </div>

      {/* Filter Tabs */}
      <div style={styles.tabs}>
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'].map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(s)}
          >
            {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            {s !== 'ALL' && (
              <span style={styles.count}>
                {items.filter(p => p.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📂</div>
          <h3>No prescriptions found</h3>
          <p>Upload your doctor's prescription to order restricted medicines.</p>
          <Link to="/prescriptions/upload" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Upload Prescription
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>File Name</th>
                <th>Uploaded</th>
                <th>Status</th>
                <th>Valid Until</th>
                <th>Consumed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>📄 {p.originalFileName}</div>
                    <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      ID: {p.id.slice(-10)}
                    </div>
                  </td>
                  <td>{new Date(p.uploadedAt).toLocaleDateString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric'
                  })}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>
                    {p.validUntil
                      ? new Date(p.validUntil).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>
                    }
                  </td>
                  <td>
                    {p.consumed
                      ? <span className="badge badge-consumed">Used</span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>
                    }
                  </td>
                  <td>
                    <Link to={`/prescriptions/${p.id}`} className="btn btn-outline btn-sm">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  tabs: {
    display: 'flex',
    gap: '.5rem',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
  },
  count: {
    background: 'rgba(255,255,255,.25)',
    borderRadius: '999px',
    padding: '.1rem .45rem',
    fontSize: '.75rem',
    marginLeft: '.25rem',
  },
};

export default PrescriptionsPage;
