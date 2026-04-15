import React from 'react';

const Spinner: React.FC<{ label?: string }> = ({ label }) => (
  <div style={{ textAlign: 'center', padding: '2rem' }}>
    <div className="spinner" />
    {label && <p style={{ color: 'var(--text-muted)', marginTop: '.5rem' }}>{label}</p>}
  </div>
);

export default Spinner;
