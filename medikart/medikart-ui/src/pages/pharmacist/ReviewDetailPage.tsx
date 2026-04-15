import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { prescriptionApi } from '../../api/prescriptionApi';
import { Prescription, PrescriptionItem } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';

const ReviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rx, setRx] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);
  const [docUrl, setDocUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [decision, setDecision] = useState({
    approved: true,
    rejectionReason: '',
    validFrom: new Date().toISOString().slice(0, 10),
    validUntil: '',
    approvedItems: [] as PrescriptionItem[],
  });
  const [newItem, setNewItem] = useState({ medicineName: '', medicineId: '', dosage: '', quantity: 1 });

  useEffect(() => {
    if (!id) return;
    prescriptionApi.getById(id)
      .then(setRx)
      .finally(() => setLoading(false));
  }, [id]);

  const loadDoc = async () => {
    if (!id || docUrl) return;
    const url = await prescriptionApi.getDownloadUrl(id);
    setDocUrl(url);
  };

  const addItem = () => {
    if (!newItem.medicineName || !newItem.dosage) return;
    setDecision(d => ({
      ...d,
      approvedItems: [...d.approvedItems, { ...newItem }],
    }));
    setNewItem({ medicineName: '', medicineId: '', dosage: '', quantity: 1 });
  };

  const removeItem = (idx: number) =>
    setDecision(d => ({ ...d, approvedItems: d.approvedItems.filter((_, i) => i !== idx) }));

  const handleSubmit = async (approved: boolean) => {
    if (!id) return;
    if (!approved && !decision.rejectionReason.trim()) {
      setError('Rejection reason is required.'); return;
    }
    if (approved && !decision.validUntil) {
      setError('Validity end date is required for approval.'); return;
    }
    if (approved && decision.approvedItems.length === 0) {
      setError('At least one approved medicine item is required.'); return;
    }
    setError('');
    setSubmitting(true);
    try {
      await prescriptionApi.submitDecision(id, {
        approved,
        rejectionReason: approved ? undefined : decision.rejectionReason,
        validFrom:       approved ? decision.validFrom + 'T00:00:00Z' : undefined,
        validUntil:      approved ? decision.validUntil + 'T23:59:59Z' : undefined,
        approvedItems:   approved ? decision.approvedItems : undefined,
      });
      navigate('/pharmacist', { state: { message: `Prescription ${approved ? 'approved' : 'rejected'} successfully.` } });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit decision.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading prescription…" />;
  if (!rx) return <div className="alert alert-danger">Prescription not found.</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/pharmacist')}>
            ← Back
          </button>
          <h2 style={{ marginTop: '.5rem' }}>🔬 Review Prescription</h2>
          <p className="page-subtitle">{rx.originalFileName}</p>
        </div>
        <StatusBadge status={rx.status} />
      </div>

      {rx.status !== 'PENDING' && (
        <div className="alert alert-warning">
          ⚠️ This prescription has already been reviewed (Status: {rx.status}). No further changes can be made.
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Document Viewer */}
        <div className="card">
          <div className="card-title">📄 Prescription Document</div>
          {!docUrl ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖼️</div>
              <button className="btn btn-primary" onClick={loadDoc}>
                Load Document
              </button>
            </div>
          ) : (
            <div>
              {rx.mimeType === 'application/pdf' ? (
                <iframe src={docUrl} title="Prescription" style={styles.docFrame} />
              ) : (
                <img src={docUrl} alt="Prescription" style={{ width: '100%', borderRadius: '8px' }} />
              )}
              <a href={docUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm"
                style={{ marginTop: '.75rem' }}>
                🔗 Open in New Tab
              </a>
            </div>
          )}
          <div style={{ marginTop: '1rem' }}>
            <div className="detail-row">
              <span className="detail-label">Uploaded</span>
              <span className="detail-value">{new Date(rx.uploadedAt).toLocaleString('en-IN')}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Customer ID</span>
              <span className="detail-value">{rx.customerId}</span>
            </div>
          </div>
        </div>

        {/* Review Decision */}
        <div className="card">
          <div className="card-title">✏️ Review Decision</div>

          {rx.status === 'PENDING' ? (
            <>
              {/* Toggle */}
              <div style={styles.toggleRow}>
                <button
                  className={`btn ${decision.approved ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setDecision(d => ({ ...d, approved: true }))}
                >
                  ✅ Approve
                </button>
                <button
                  className={`btn ${!decision.approved ? 'btn-danger' : 'btn-outline'}`}
                  onClick={() => setDecision(d => ({ ...d, approved: false }))}
                >
                  ❌ Reject
                </button>
              </div>

              {decision.approved ? (
                <>
                  <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label className="form-label">Valid From *</label>
                    <input type="date" className="form-input"
                      value={decision.validFrom}
                      onChange={e => setDecision(d => ({ ...d, validFrom: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Valid Until *</label>
                    <input type="date" className="form-input"
                      value={decision.validUntil}
                      onChange={e => setDecision(d => ({ ...d, validUntil: e.target.value }))} />
                  </div>

                  {/* Approved Items */}
                  <div style={{ marginTop: '.5rem' }}>
                    <label className="form-label">Approved Medicines *</label>
                    <div style={styles.itemForm}>
                      <input className="form-input" placeholder="Medicine name" style={{ flex: 2 }}
                        value={newItem.medicineName}
                        onChange={e => setNewItem(n => ({ ...n, medicineName: e.target.value }))} />
                      <input className="form-input" placeholder="Dosage" style={{ flex: 1 }}
                        value={newItem.dosage}
                        onChange={e => setNewItem(n => ({ ...n, dosage: e.target.value }))} />
                      <input className="form-input" type="number" min={1} placeholder="Qty" style={{ width: '70px' }}
                        value={newItem.quantity}
                        onChange={e => setNewItem(n => ({ ...n, quantity: +e.target.value }))} />
                      <button className="btn btn-outline btn-sm" onClick={addItem}>+ Add</button>
                    </div>

                    {decision.approvedItems.map((item, i) => (
                      <div key={i} style={styles.itemRow}>
                        <span>{item.medicineName} — {item.dosage} × {item.quantity}</span>
                        <button className="btn btn-ghost btn-sm" onClick={() => removeItem(i)}>✕</button>
                      </div>
                    ))}
                  </div>

                  <button
                    className="btn btn-primary btn-lg btn-block"
                    style={{ marginTop: '1.5rem' }}
                    onClick={() => handleSubmit(true)}
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting…' : '✅ Confirm Approval'}
                  </button>
                </>
              ) : (
                <>
                  <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label className="form-label">Rejection Reason * <span style={{ color: 'var(--danger)' }}>
                      (mandatory — immutable audit record)
                    </span></label>
                    <textarea
                      className="form-textarea"
                      placeholder="e.g. Prescription is expired / illegible / does not match patient details"
                      value={decision.rejectionReason}
                      onChange={e => setDecision(d => ({ ...d, rejectionReason: e.target.value }))}
                    />
                  </div>
                  <div className="alert alert-warning">
                    ⚠️ Rejections are permanent and will be communicated to the patient.
                  </div>
                  <button
                    className="btn btn-danger btn-lg btn-block"
                    onClick={() => handleSubmit(false)}
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting…' : '❌ Confirm Rejection'}
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="empty-state" style={{ padding: '1.5rem' }}>
              <div>🔒</div>
              <p>This prescription has already been reviewed and cannot be modified.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  docFrame: { width: '100%', height: '400px', border: 'none', borderRadius: '8px' },
  toggleRow: { display: 'flex', gap: '1rem' },
  itemForm: { display: 'flex', gap: '.5rem', marginBottom: '.75rem', flexWrap: 'wrap' },
  itemRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '.5rem .75rem',
    background: 'var(--bg-hover)',
    borderRadius: '6px',
    marginBottom: '.4rem',
    fontSize: '.875rem',
  },
};

export default ReviewDetailPage;
