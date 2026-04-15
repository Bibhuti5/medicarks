import React, { useEffect, useState } from 'react';
import api from '../../api/axiosConfig';
import { AuditEvent } from '../../types';
import Spinner from '../../components/common/Spinner';

const AuditLogPage: React.FC = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    from: '', to: '', actorRole: '', entityType: '', action: ''
  });
  const [selected, setSelected] = useState<AuditEvent | null>(null);

  useEffect(() => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v.trim() !== '')
    );
    api.get<AuditEvent[]>('/audit/events', { params })
      .then(r => setEvents(r.data))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleExport = () => {
    const header = 'Timestamp,Actor,Role,Entity Type,Entity ID,Action,Event ID\n';
    const rows = events.map(e =>
      `${e.timestamp},${e.actorId},${e.actorRole},${e.entityType},${e.entityId},${e.action},${e.eventId}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medikart-audit-${Date.now()}.csv`;
    a.click();
  };

  const f = (k: keyof typeof filters) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setFilters(prev => ({ ...prev, [k]: e.target.value }));

  const actionColor: Record<string, string> = {
    PRESCRIPTION_UPLOADED: 'var(--info)',
    PRESCRIPTION_APPROVED: 'var(--success)',
    PRESCRIPTION_REJECTED: 'var(--danger)',
    ORDER_PLACED:          'var(--info)',
    PAYMENT_CONFIRMED:     'var(--success)',
    ORDER_CANCELLED:       'var(--danger)',
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🗂️ Audit Log</h2>
          <p className="page-subtitle">Immutable compliance event trail</p>
        </div>
        <button className="btn btn-outline" onClick={handleExport} disabled={events.length === 0}>
          📥 Export CSV
        </button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
        🔒 Audit records are immutable. No events can be edited or deleted.
        All timestamps are UTC.
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={styles.filterGrid}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">From Date</label>
            <input type="date" className="form-input" value={filters.from} onChange={f('from')} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">To Date</label>
            <input type="date" className="form-input" value={filters.to} onChange={f('to')} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Actor Role</label>
            <select className="form-select" value={filters.actorRole} onChange={f('actorRole')}>
              <option value="">All Roles</option>
              <option value="CUSTOMER">Customer</option>
              <option value="PHARMACIST">Pharmacist</option>
              <option value="SYSTEM">System</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Entity Type</label>
            <select className="form-select" value={filters.entityType} onChange={f('entityType')}>
              <option value="">All Entities</option>
              <option value="PRESCRIPTION">Prescription</option>
              <option value="ORDER">Order</option>
              <option value="PAYMENT">Payment</option>
              <option value="USER">User</option>
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Action</label>
            <input className="form-input" placeholder="e.g. PRESCRIPTION_APPROVED"
              value={filters.action} onChange={f('action')} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-ghost btn-sm"
              onClick={() => setFilters({ from: '', to: '', actorRole: '', entityType: '', action: '' })}>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading audit log…" />
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗂️</div>
          <h3>No events found</h3>
          <p>Try adjusting your filters.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: '1.5rem' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp (UTC)</th>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Entity ID</th>
                </tr>
              </thead>
              <tbody>
                {events.map(ev => (
                  <tr key={ev.id} onClick={() => setSelected(ev)} style={{ cursor: 'pointer' }}>
                    <td style={{ fontSize: '.8125rem', whiteSpace: 'nowrap' }}>
                      {new Date(ev.timestamp).toLocaleString('en-IN')}
                    </td>
                    <td style={{ fontWeight: 500, fontSize: '.875rem' }}>{ev.actorId}</td>
                    <td><span className="badge badge-info">{ev.actorRole}</span></td>
                    <td>
                      <span style={{
                        fontWeight: 600,
                        fontSize: '.8125rem',
                        color: actionColor[ev.action] ?? 'var(--text-primary)',
                      }}>
                        {ev.action}
                      </span>
                    </td>
                    <td>{ev.entityType}</td>
                    <td style={{ fontSize: '.8125rem', color: 'var(--text-muted)' }}>
                      {ev.entityId.slice(-14)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className="card" style={{ height: 'fit-content' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0 }}>Event Detail</h4>
                <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div className="detail-row">
                <span className="detail-label">Event ID</span>
                <span className="detail-value" style={{ fontSize: '.8rem', wordBreak: 'break-all' }}>
                  {selected.eventId}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Timestamp</span>
                <span className="detail-value">{new Date(selected.timestamp).toUTCString()}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Actor</span>
                <span className="detail-value">{selected.actorId}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Role</span>
                <span className="detail-value">{selected.actorRole}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Action</span>
                <span className="detail-value" style={{ fontWeight: 600 }}>{selected.action}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Entity Type</span>
                <span className="detail-value">{selected.entityType}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Entity ID</span>
                <span className="detail-value" style={{ fontSize: '.8rem', wordBreak: 'break-all' }}>
                  {selected.entityId}
                </span>
              </div>
              {selected.payload && (
                <div style={{ marginTop: '1rem' }}>
                  <div className="form-label" style={{ marginBottom: '.4rem' }}>Payload</div>
                  <pre style={styles.payload}>
                    {JSON.stringify(selected.payload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Summary footer */}
      <div style={{ marginTop: '1rem', fontSize: '.875rem', color: 'var(--text-muted)', textAlign: 'right' }}>
        Showing {events.length} event{events.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
    alignItems: 'end',
  },
  payload: {
    background: 'var(--bg-page)',
    borderRadius: '6px',
    padding: '.75rem',
    fontSize: '.75rem',
    overflowX: 'auto',
    maxHeight: '200px',
    border: '1px solid var(--border)',
  },
};

export default AuditLogPage;
