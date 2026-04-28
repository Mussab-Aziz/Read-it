import React, { useEffect, useState, useCallback } from 'react';
import { getReports, updateReportStatus } from '../api/adminApi';
import ConfirmModal from '../components/ConfirmModal';

interface Report {
  report_id: string; reason: string; description: string; status: string;
  created_at: string; reporter_name: string; reporter_email: string;
  post_title: string; post_body: string; community_name: string;
}
interface Result { reports: Report[]; total: number; totalPages: number; }

const STATUS_BADGE: Record<string, string> = {
  pending: 'badge-yellow', reviewed: 'badge-green', dismissed: 'badge-gray',
};

export default function ReportsPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<{ message: string; confirmLabel: string; onConfirm: () => void } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getReports({ page, limit: 20, status })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  const handleStatus = (r: Report, newStatus: string) => {
    const label = newStatus === 'reviewed' ? 'Mark as Reviewed' : 'Dismiss';
    setConfirm({
      message: `${label} this report from ${r.reporter_name}?`,
      confirmLabel: label,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(r.report_id);
        try { await updateReportStatus(r.report_id, newStatus); load(); }
        catch { /* ignore */ }
        setActionLoading(null);
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Community Reports</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="filters-bar">
        <select className="input" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading reports…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.reports.length ? (
          <div className="empty-state">No reports found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Post</th><th>Community</th><th>Reason</th><th>Reporter</th>
                <th>Status</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.reports.map(r => (
                <tr key={r.report_id}>
                  <td style={{ maxWidth: 200 }}>
                    <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.post_title || '—'}</div>
                    {r.description && <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{r.description}</div>}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{r.community_name || '—'}</td>
                  <td><span className="badge badge-red">{r.reason}</span></td>
                  <td>
                    <div>{r.reporter_name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{r.reporter_email}</div>
                  </td>
                  <td><span className={`badge ${STATUS_BADGE[r.status] || 'badge-gray'}`}>{r.status}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td>
                    {r.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--success)' }}
                          disabled={actionLoading === r.report_id}
                          onClick={() => handleStatus(r, 'reviewed')}
                        >
                          Review
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          disabled={actionLoading === r.report_id}
                          onClick={() => handleStatus(r, 'dismissed')}
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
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
