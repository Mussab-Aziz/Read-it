import React, { useEffect, useState, useCallback } from 'react';
import { getOrders } from '../api/adminApi';

interface Order {
  order_id: string; total_amount: string; payment_status: string;
  payment_method: string; created_at: string;
  user_name: string; user_email: string;
}
interface Result { orders: Order[]; total: number; totalPages: number; }

const STATUS_BADGE: Record<string, string> = {
  completed: 'badge-green', pending: 'badge-yellow',
  failed: 'badge-red', refunded: 'badge-gray',
};

export default function OrdersPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getOrders({ page, limit: 20, status })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="filters-bar">
        <select className="input" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading orders…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.orders.length ? (
          <div className="empty-state">No orders found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th><th>User</th><th>Amount</th>
                <th>Method</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {result.orders.map(o => (
                <tr key={o.order_id}>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 12 }}>{o.order_id.slice(0, 8)}…</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.user_name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{o.user_email}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>${parseFloat(o.total_amount).toFixed(2)}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{o.payment_method || '—'}</td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[o.payment_status] || 'badge-gray'}`}>
                      {o.payment_status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {result && result.totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</button>
          <span style={{ color: 'var(--text-muted)' }}>Page {page} of {result.totalPages}</span>
          <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === result.totalPages}>Next →</button>
        </div>
      )}
    </div>
  );
}
