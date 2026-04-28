import React, { useEffect, useState, useCallback } from 'react';
import { getUsers, toggleUserStatus, deleteUser } from '../api/adminApi';
import ConfirmModal from '../components/ConfirmModal';

interface User {
  user_id: string; name: string; email: string; phone: string;
  role: string; is_active: boolean; created_at: string;
}
interface Result { users: User[]; total: number; totalPages: number; }

export default function UsersPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [role, setRole] = useState('all');
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getUsers({ page, limit: 20, search, role })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, search, role]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = () => { setPage(1); setSearch(searchInput); };

  const handleToggle = async (u: User) => {
    setActionLoading(u.user_id);
    try {
      await toggleUserStatus(u.user_id, !u.is_active);
      load();
    } catch { /* ignore */ }
    setActionLoading(null);
  };

  const handleDelete = (u: User) => {
    setConfirm({
      message: `Permanently delete "${u.name}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(u.user_id);
        try { await deleteUser(u.user_id); load(); }
        catch { /* ignore */ }
        setActionLoading(null);
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Users</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {result ? `${result.total} total` : ''}
        </span>
      </div>

      <div className="filters-bar">
        <input
          className="input"
          placeholder="Search name or email…"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button className="btn btn-primary btn-sm" onClick={handleSearch}>Search</button>
        <select className="input" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}>
          <option value="all">All Roles</option>
          <option value="reader">Readers</option>
          <option value="author">Authors</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading users…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.users.length ? (
          <div className="empty-state">No users found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Phone</th><th>Role</th>
                <th>Status</th><th>Joined</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.users.map(u => (
                <tr key={u.user_id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.phone || '—'}</td>
                  <td><span className={`badge ${u.role === 'author' ? 'badge-yellow' : 'badge-green'}`}>{u.role}</span></td>
                  <td><span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className={`btn btn-ghost btn-sm`}
                        disabled={actionLoading === u.user_id}
                        onClick={() => handleToggle(u)}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={actionLoading === u.user_id}
                        onClick={() => handleDelete(u)}
                      >
                        Delete
                      </button>
                    </div>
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
          {Array.from({ length: result.totalPages }, (_, i) => i + 1)
            .filter(p => p === 1 || p === result.totalPages || Math.abs(p - page) <= 2)
            .reduce<(number | '...')[]>((acc, p, i, arr) => {
              if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === '...' ? <span key={`e${i}`} style={{ color: 'var(--text-muted)' }}>…</span> : (
                <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p as number)}>{p}</button>
              )
            )}
          <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === result.totalPages}>Next →</button>
        </div>
      )}

      {confirm && (
        <ConfirmModal
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
