import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { Order, OrderStatus, OrderStatusHistory } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import Spinner from '../../components/common/Spinner';

const ORDER_STEPS: OrderStatus[] = [
  'PLACED',
  'AWAITING_PRESCRIPTION_APPROVAL',
  'PHARMACIST_APPROVED',
  'PAYMENT_CONFIRMED',
  'PACKED',
  'DISPATCHED',
  'DELIVERED',
];

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi.listMyOrders().then(setOrders).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    await orderApi.cancelOrder(orderId);
    setOrders(o => o.map(x => x.id === orderId ? { ...x, status: 'CANCELLED' } : x));
    if (selected?.id === orderId) setSelected(s => s ? { ...s, status: 'CANCELLED' } : null);
  };

  const canCancel = (status: OrderStatus) =>
    ['PLACED', 'AWAITING_PRESCRIPTION_APPROVAL', 'PAYMENT_PENDING'].includes(status);

  if (loading) return <Spinner label="Loading orders…" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📦 My Orders</h2>
          <p className="page-subtitle">Track and manage your medicine orders</p>
        </div>
        <Link to="/catalog" className="btn btn-primary">+ New Order</Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Browse our catalog and place your first order.</p>
          <Link to="/catalog" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 420px' : '1fr', gap: '1.5rem' }}>
          {/* Order List */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                    <td>
                      <div style={{ fontWeight: 600 }}>#{o.id.slice(-8).toUpperCase()}</div>
                    </td>
                    <td>{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                    <td style={{ fontWeight: 600 }}>₹{o.total.toFixed(2)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>
                      {new Date(o.placedAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      {canCancel(o.status) && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(o.id)}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Order Detail Panel */}
          {selected && (
            <div className="card" style={{ height: 'fit-content' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0 }}>Order #{selected.id.slice(-8).toUpperCase()}</h4>
                <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
              </div>

              <StatusBadge status={selected.status} />

              {/* Timeline */}
              <div style={{ marginTop: '1.25rem', marginBottom: '1.25rem' }}>
                <div className="timeline">
                  {ORDER_STEPS.map(step => {
                    const stepIdx  = ORDER_STEPS.indexOf(step);
                    const currIdx  = ORDER_STEPS.indexOf(selected.status as OrderStatus);
                    const isDone   = stepIdx < currIdx;
                    const isActive = stepIdx === currIdx;
                    const histItem = selected.statusHistory?.find(h => h.status === step);
                    return (
                      <div key={step} className="timeline-item">
                        <div className={`timeline-dot ${isDone ? 'done' : isActive ? 'active' : ''}`} />
                        <div className="timeline-label" style={{
                          color: isDone || isActive ? 'var(--text-primary)' : 'var(--text-muted)'
                        }}>
                          {step.replace(/_/g, ' ')}
                        </div>
                        {histItem && (
                          <div className="timeline-time">
                            {new Date(histItem.timestamp).toLocaleString('en-IN', {
                              day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Items */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <div style={{ fontWeight: 600, marginBottom: '.5rem' }}>Order Items</div>
                {selected.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '.35rem 0', fontSize: '.875rem' }}>
                    <span>{item.medicineName} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid var(--border)', marginTop: '.5rem', paddingTop: '.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.875rem' }}>
                    <span>Subtotal</span><span>₹{selected.subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.875rem' }}>
                    <span>Tax</span><span>₹{selected.tax.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: '.35rem' }}>
                    <span>Total</span><span>₹{selected.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {selected.trackingNumber && (
                <div className="alert alert-info" style={{ marginTop: '1rem' }}>
                  🚚 Tracking: <strong>{selected.trackingNumber}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
