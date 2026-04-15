import React, { useEffect, useState } from 'react';
import { catalogApi } from '../../api/catalogApi';
import { Medicine } from '../../types';
import Spinner from '../../components/common/Spinner';

const CatalogPage: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Medicine | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});

  useEffect(() => {
    Promise.all([
      catalogApi.list(search || undefined, category || undefined),
      catalogApi.getCategories(),
    ]).then(([m, c]) => {
      setMedicines(m);
      setCategories(c);
    }).finally(() => setLoading(false));
  }, [search, category]);

  const addToCart = (med: Medicine) => {
    setCart(c => ({ ...c, [med.id]: (c[med.id] ?? 0) + 1 }));
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>💊 Medicine Catalog</h2>
          <p className="page-subtitle">Browse and order from our trusted medicine catalog</p>
        </div>
        {cartCount > 0 && (
          <a href="/cart" className="btn btn-primary">
            🛒 Cart ({cartCount})
          </a>
        )}
      </div>

      {/* Search & Filter */}
      <div style={styles.filters}>
        <div className="search-bar" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input
            placeholder="Search by medicine or generic name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '180px' }}
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading medicines…" />
      ) : medicines.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No medicines found</h3>
          <p>Try adjusting your search or category filter.</p>
        </div>
      ) : (
        <div className="medicine-grid">
          {medicines.map(med => (
            <div key={med.id} className="medicine-card" onClick={() => setSelected(med)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="medicine-card-name">{med.name}</div>
                <span className={`badge ${med.requiresPrescription ? 'badge-rx' : 'badge-otc'}`}>
                  {med.requiresPrescription ? 'Rx' : 'OTC'}
                </span>
              </div>
              <div className="medicine-card-brand">{med.brand}</div>
              <div style={{ fontSize: '.8125rem', color: 'var(--text-muted)' }}>
                {med.category} · {med.dosage}
              </div>
              <div className="medicine-card-footer">
                <div className="medicine-card-price">₹{med.price.toFixed(2)}</div>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={!med.inStock}
                  onClick={e => { e.stopPropagation(); addToCart(med); }}
                >
                  {med.inStock ? '+ Add' : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Medicine Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selected.name}</h3>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <span className={`badge ${selected.requiresPrescription ? 'badge-rx' : 'badge-otc'}`}>
                {selected.requiresPrescription ? '📋 Prescription Required' : '✅ OTC'}
              </span>
              <span className="badge badge-info">{selected.schedule}</span>
              {!selected.inStock && <span className="badge badge-rejected">Out of Stock</span>}
            </div>

            <div className="detail-row">
              <span className="detail-label">Brand</span>
              <span className="detail-value">{selected.brand}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Generic Name</span>
              <span className="detail-value">{selected.genericName}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Category</span>
              <span className="detail-value">{selected.category}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Dosage</span>
              <span className="detail-value">{selected.dosage}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Manufacturer</span>
              <span className="detail-value">{selected.manufacturer}</span>
            </div>
            {selected.sideEffects && (
              <div className="detail-row">
                <span className="detail-label">Side Effects</span>
                <span className="detail-value" style={{ fontSize: '.875rem' }}>{selected.sideEffects}</span>
              </div>
            )}
            {selected.contraindications && (
              <div className="detail-row">
                <span className="detail-label">Contraindications</span>
                <span className="detail-value" style={{ fontSize: '.875rem', color: 'var(--danger)' }}>
                  {selected.contraindications}
                </span>
              </div>
            )}

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--brand-green)' }}>
                ₹{selected.price.toFixed(2)}
              </div>
              <div style={{ display: 'flex', gap: '.75rem' }}>
                {selected.requiresPrescription && (
                  <a href="/prescriptions/upload" className="btn btn-outline btn-sm">
                    📤 Upload Rx
                  </a>
                )}
                <button
                  className="btn btn-primary"
                  disabled={!selected.inStock}
                  onClick={() => { addToCart(selected); setSelected(null); }}
                >
                  {selected.inStock ? '🛒 Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  filters: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
};

export default CatalogPage;
