import React, { useEffect, useState, useCallback } from 'react';
import { getShorts, toggleShortStatus } from '../api/adminApi';
import ConfirmModal from '../components/ConfirmModal';

interface Short {
  short_id: string; quote_text: string; likes_count: number;
  comments_count: number; is_active: boolean; created_at: string;
  author_name: string; book_title: string; custom_book_title: string;
}
interface Result { shorts: Short[]; total: number; totalPages: number; }

export default function ShortsPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<{ message: string; confirmLabel: string; onConfirm: () => void } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getShorts({ page, limit: 20 })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = (s: Short) => {
    const action = s.is_active ? 'Hide' : 'Show';
    setConfirm({
      message: `${action} this short by ${s.author_name}?`,
      confirmLabel: action,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(s.short_id);
        try { await toggleShortStatus(s.short_id, !s.is_active); load(); }
        catch { /* ignore */ }
        setActionLoading(null);
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Shorts</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading shorts…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.shorts.length ? (
          <div className="empty-state">No shorts found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Quote</th><th>Author</th><th>Book</th>
                <th>Likes</th><th>Comments</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.shorts.map(s => (
                <tr key={s.short_id}>
                  <td style={{ maxWidth: 260 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      "{s.quote_text}"
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.author_name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.book_title || s.custom_book_title || '—'}</td>
                  <td>{s.likes_count}</td>
                  <td>{s.comments_count}</td>
                  <td><span className={`badge ${s.is_active ? 'badge-green' : 'badge-red'}`}>{s.is_active ? 'Active' : 'Hidden'}</span></td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={actionLoading === s.short_id}
                      onClick={() => handleToggle(s)}
                    >
                      {s.is_active ? 'Hide' : 'Show'}
                    </button>
                  </td>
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

      {confirm && (
        <ConfirmModal
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
