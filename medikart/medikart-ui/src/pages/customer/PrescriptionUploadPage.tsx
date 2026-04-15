import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { prescriptionApi } from '../../api/prescriptionApi';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_MB = 10;

const PrescriptionUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragover, setDragover] = useState(false);
  const [form, setForm] = useState({ doctorName: '', doctorReg: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (f: File) => {
    if (!ALLOWED_TYPES.includes(f.type))
      return 'Only JPEG, PNG, or PDF files are allowed.';
    if (f.size > MAX_MB * 1024 * 1024)
      return `File size must not exceed ${MAX_MB} MB.`;
    return null;
  };

  const handleFileSelect = (f: File) => {
    const err = validate(f);
    if (err) { setError(err); return; }
    setError('');
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragover(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { setError('Please select a prescription file.'); return; }
    setError('');
    setLoading(true);
    try {
      await prescriptionApi.upload(file, form.doctorName, form.doctorReg);
      setSuccess(true);
      setTimeout(() => navigate('/prescriptions'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.center}>
        <div style={styles.successBox}>
          <div style={{ fontSize: '4rem' }}>✅</div>
          <h2 style={{ color: 'var(--success)', marginTop: '1rem' }}>Upload Successful!</h2>
          <p>Your prescription has been submitted for pharmacist review.</p>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: '.5rem' }}>
            Redirecting to prescriptions…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📤 Upload Prescription</h2>
          <p className="page-subtitle">Submit your doctor's prescription for pharmacist review</p>
        </div>
      </div>

      <div style={{ maxWidth: '680px' }}>
        {/* Compliance notice */}
        <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
          ⚠️ Only valid prescriptions issued by a licensed medical practitioner are accepted.
          Submitting fraudulent prescriptions is a legal offence.
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>Doctor Information</h4>
            <div className="form-group">
              <label className="form-label">Doctor's Full Name *</label>
              <input
                className="form-input"
                placeholder="Dr. Ramesh Sharma"
                value={form.doctorName}
                onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Doctor's Registration Number *</label>
              <input
                className="form-input"
                placeholder="MCI-123456"
                value={form.doctorReg}
                onChange={e => setForm(f => ({ ...f, doctorReg: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>Prescription Document</h4>

            <div
              className={`drop-zone ${dragover ? 'dragover' : ''}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragover(true); }}
              onDragLeave={() => setDragover(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                style={{ display: 'none' }}
                onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
              {file ? (
                <>
                  <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>
                    {file.type === 'application/pdf' ? '📄' : '🖼️'}
                  </div>
                  <div style={{ fontWeight: 600 }}>{file.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.25rem' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: '.75rem' }}
                    onClick={e => { e.stopPropagation(); setFile(null); }}
                  >
                    ✕ Remove
                  </button>
                </>
              ) : (
                <>
                  <div className="drop-zone-icon">☁️</div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    Click to upload or drag & drop
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.25rem' }}>
                    JPEG, PNG, or PDF · Max {MAX_MB} MB
                  </div>
                </>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading || !file}
            >
              {loading ? '⏳ Uploading…' : '📤 Submit Prescription'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => navigate('/prescriptions')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  center: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '60vh',
  },
  successBox: {
    textAlign: 'center',
    background: '#fff',
    borderRadius: '16px',
    padding: '3rem',
    boxShadow: 'var(--shadow-md)',
    maxWidth: '400px',
  },
};

export default PrescriptionUploadPage;
