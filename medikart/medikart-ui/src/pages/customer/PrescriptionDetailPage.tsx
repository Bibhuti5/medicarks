import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { prescriptionApi } from '../../api/prescriptionApi';
import { Prescription } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';

const PrescriptionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [rx, setRx] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);
  const [urlLoading, setUrlLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    prescriptionApi.getById(id)
      .then(setRx)
      .catch(() => setError('Prescription not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleViewDocument = async () => {
    if (!id) return;
    setUrlLoading(true);
    try {
      const url = await prescriptionApi.getDownloadUrl(id);
      window.open(url, '_blank');
    } catch {
      setError('Failed to generate document URL. Please try again.');
    } finally {
      setUrlLoading(false);
    }
  };

  if (loading) return <Spinner label="Loading prescription…" />;
  if (error)   return <div className="alert alert-danger">{error}</div>;
  if (!rx)     return null;

  const statusColors: Record<string, string> = {
    APPROVED: 'var(--success)',
    REJECTED: 'var(--danger)',
    PENDING:  'var(--warning)',
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/prescriptions" style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>
            ← Back to Prescriptions
          </Link>
          <h2 style={{ marginTop: '.25rem' }}>📋 Prescription Detail</h2>
        </div>
        <button
          className="btn btn-outline"
          onClick={handleViewDocument}
          disabled={urlLoading}
        >
          {urlLoading ? 'Loading…' : '🔍 View Document'}
        </button>
      </div>

      {/* Status Banner */}
      <div style={{
        ...styles.statusBanner,
        borderLeftColor: statusColors[rx.status] ?? 'var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <StatusBadge status={rx.consumed ? 'CONSUMED' : rx.status} />
          {rx.status === 'REJECTED' && (
            <span style={{ color: 'var(--danger)', fontWeight: 500 }}>
              Reason: {rx.rejectionReason}
            </span>
          )}
          {rx.status === 'APPROVED' && rx.validUntil && (
            <span style={{ color: 'var(--success)', fontSize: '.875rem' }}>
              Valid until: {new Date(rx.validUntil).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'long', year: 'numeric'
              })}
            </span>
          )}
        </div>
        {rx.consumed && (
          <span className="badge badge-consumed">✓ Used in an order</span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Prescription Info */}
        <div className="card">
          <div className="card-title">📄 Prescription Info</div>
          <div className="detail-row">
            <span className="detail-label">File Name</span>
            <span className="detail-value">{rx.originalFileName}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">File Type</span>
            <span className="detail-value">{rx.mimeType}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Uploaded</span>
            <span className="detail-value">
              {new Date(rx.uploadedAt).toLocaleString('en-IN')}
            </span>
          </div>
          {rx.reviewedAt && (
            <div className="detail-row">
              <span className="detail-label">Reviewed</span>
              <span className="detail-value">
                {new Date(rx.reviewedAt).toLocaleString('en-IN')}
              </span>
            </div>
          )}
          {rx.validFrom && (
            <div className="detail-row">
              <span className="detail-label">Valid From</span>
              <span className="detail-value">
                {new Date(rx.validFrom).toLocaleDateString('en-IN')}
              </span>
            </div>
          )}
          {rx.validUntil && (
            <div className="detail-row">
              <span className="detail-label">Valid Until</span>
              <span className="detail-value">
                {new Date(rx.validUntil).toLocaleDateString('en-IN')}
              </span>
            </div>
          )}
        </div>

        {/* Pharmacist Review */}
        <div className="card">
          <div className="card-title">🔬 Pharmacist Review</div>
          {rx.pharmacistId ? (
            <>
              <div className="detail-row">
                <span className="detail-label">Pharmacist ID</span>
                <span className="detail-value">{rx.pharmacistId}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">License No.</span>
                <span className="detail-value">{rx.pharmacistLicenseNumber}</span>
              </div>
              {rx.rejectionReason && (
                <div className="detail-row">
                  <span className="detail-label">Rejection Reason</span>
                  <span className="detail-value" style={{ color: 'var(--danger)' }}>
                    {rx.rejectionReason}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div style={{ color: 'var(--text-muted)', padding: '1rem 0', textAlign: 'center' }}>
              ⏳ Awaiting pharmacist review
            </div>
          )}
        </div>
      </div>

      {/* Approved Medicines */}
      {rx.approvedItems && rx.approvedItems.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-title">💊 Approved Medicines</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {rx.approvedItems.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{item.medicineName}</td>
                    <td>{item.dosage}</td>
                    <td>{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rx.status === 'APPROVED' && !rx.consumed && (
            <div style={{ marginTop: '1rem' }}>
              <Link to="/catalog" className="btn btn-primary">
                🛒 Order These Medicines
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  statusBanner: {
    background: '#fff',
    border: '1px solid var(--border)',
    borderLeft: '4px solid var(--border)',
    borderRadius: '8px',
    padding: '1rem 1.25rem',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '.75rem',
  },
};

export default PrescriptionDetailPage;
