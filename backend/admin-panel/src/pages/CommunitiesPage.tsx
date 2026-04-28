import React, { useEffect, useState, useCallback } from 'react';
import { getCommunities } from '../api/adminApi';

interface Community {
  community_id: string; name: string; member_count: number; is_private: boolean;
  is_active: boolean; created_at: string; owner_name: string; book_title: string;
}
interface Result { communities: Community[]; total: number; totalPages: number; }

export default function CommunitiesPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    getCommunities({ page, limit: 20 })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <h1>Communities</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading communities…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.communities.length ? (
          <div className="empty-state">No communities found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Name</th><th>Book</th><th>Owner</th><th>Members</th><th>Type</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {result.communities.map(c => (
                <tr key={c.community_id}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.book_title || '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.owner_name}</td>
                  <td>{c.member_count}</td>
                  <td><span className={`badge ${c.is_private ? 'badge-yellow' : 'badge-green'}`}>{c.is_private ? 'Private' : 'Public'}</span></td>
                  <td><span className={`badge ${c.is_active ? 'badge-green' : 'badge-red'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</td>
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
