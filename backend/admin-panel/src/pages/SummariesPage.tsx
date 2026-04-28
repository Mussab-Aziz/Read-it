import React, { useEffect, useState, useCallback } from 'react';
import { getSummaries } from '../api/adminApi';

interface Summary {
  summary_id: string; is_active: boolean; created_at: string;
  author_name: string; book_title: string; custom_book_title: string; page_count: number;
}
interface Result { summaries: Summary[]; total: number; totalPages: number; }

export default function SummariesPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    getSummaries({ page, limit: 20 })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <h1>Summaries</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading summaries…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.summaries.length ? (
          <div className="empty-state">No summaries found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Book</th><th>Author</th><th>Pages</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {result.summaries.map(s => (
                <tr key={s.summary_id}>
                  <td style={{ fontWeight: 500 }}>{s.book_title || s.custom_book_title || '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.author_name}</td>
                  <td>{s.page_count}</td>
                  <td><span className={`badge ${s.is_active ? 'badge-green' : 'badge-red'}`}>{s.is_active ? 'Active' : 'Hidden'}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(s.created_at).toLocaleDateString()}</td>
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
