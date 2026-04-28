import React, { useEffect, useState, useCallback } from 'react';
import { getBooks, toggleBookPublish, deleteBook } from '../api/adminApi';
import ConfirmModal from '../components/ConfirmModal';

interface Book {
  book_id: string; title: string; author_name: string; pricing_type: string;
  selling_price: string; is_published: boolean; is_reader_upload: boolean;
  uploader_name: string; created_at: string;
}
interface Result { books: Book[]; total: number; totalPages: number; }

export default function BooksPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [pricingType, setPricingType] = useState('all');
  const [publishFilter, setPublishFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<{ message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getBooks({ page, limit: 20, search, pricing_type: pricingType, is_published: publishFilter })
      .then(setResult)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, search, pricingType, publishFilter]);

  useEffect(() => { load(); }, [load]);

  const handleTogglePublish = (b: Book) => {
    const action = b.is_published ? 'Unpublish' : 'Publish';
    setConfirm({
      message: `${action} "${b.title}"?`,
      confirmLabel: action,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(b.book_id);
        try { await toggleBookPublish(b.book_id, !b.is_published); load(); }
        catch { /* ignore */ }
        setActionLoading(null);
      },
    });
  };

  const handleDelete = (b: Book) => {
    setConfirm({
      message: `Permanently delete "${b.title}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(b.book_id);
        try { await deleteBook(b.book_id); load(); }
        catch { /* ignore */ }
        setActionLoading(null);
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Books</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{result ? `${result.total} total` : ''}</span>
      </div>

      <div className="filters-bar">
        <input
          className="input"
          placeholder="Search title or author…"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { setPage(1); setSearch(searchInput); } }}
        />
        <button className="btn btn-primary btn-sm" onClick={() => { setPage(1); setSearch(searchInput); }}>Search</button>
        <select className="input" value={pricingType} onChange={e => { setPricingType(e.target.value); setPage(1); }}>
          <option value="all">All Types</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
        <select className="input" value={publishFilter} onChange={e => { setPublishFilter(e.target.value); setPage(1); }}>
          <option value="all">All Status</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">Loading books…</div>
        ) : error ? (
          <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
        ) : !result?.books.length ? (
          <div className="empty-state">No books found</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th><th>Author</th><th>Uploaded By</th><th>Type</th>
                <th>Price</th><th>Status</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {result.books.map(b => (
                <tr key={b.book_id}>
                  <td style={{ fontWeight: 500, maxWidth: 200 }}>{b.title}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{b.author_name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    {b.uploader_name}
                    {b.is_reader_upload && <span className="badge badge-yellow" style={{ marginLeft: 6 }}>Reader</span>}
                  </td>
                  <td><span className={`badge ${b.pricing_type === 'paid' ? 'badge-yellow' : 'badge-green'}`}>{b.pricing_type}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{b.pricing_type === 'paid' ? `$${parseFloat(b.selling_price).toFixed(2)}` : 'Free'}</td>
                  <td><span className={`badge ${b.is_published ? 'badge-green' : 'badge-gray'}`}>{b.is_published ? 'Published' : 'Draft'}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(b.created_at).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        disabled={actionLoading === b.book_id}
                        onClick={() => handleTogglePublish(b)}
                      >
                        {b.is_published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={actionLoading === b.book_id}
                        onClick={() => handleDelete(b)}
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
          <span style={{ color: 'var(--text-muted)' }}>Page {page} of {result.totalPages}</span>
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
