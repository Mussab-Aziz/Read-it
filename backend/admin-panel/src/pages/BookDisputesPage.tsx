import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  getBookDisputes,
  getBookDisputeById,
  updateBookDisputeStatus,
  deleteDisputedBook,
  replyToBookDispute,
} from '../api/adminApi';
import ConfirmModal from '../components/ConfirmModal';

interface DisputeSummary {
  dispute_id: string;
  reason: string;
  status: string;
  created_at: string;
  updated_at: string;
  book_title: string;
  book_id: string;
  reporter_name: string;
  reporter_email: string;
}

interface DisputeDetail extends DisputeSummary {
  description: string;
  admin_note: string | null;
  book_author: string;
  cover_image_url: string | null;
}

interface Message {
  message_id: string;
  sender_type: 'user' | 'admin';
  sender_name: string | null;
  message: string;
  attachment_url: string | null;
  attachment_name: string | null;
  created_at: string;
}

interface ListResult {
  disputes: DisputeSummary[];
  total: number;
  totalPages: number;
}

const STATUS_BADGE: Record<string, string> = {
  open: 'badge-yellow',
  in_progress: 'badge-blue',
  resolved: 'badge-green',
  dismissed: 'badge-gray',
};

const REASON_LABELS: Record<string, string> = {
  copyright_infringement: 'Copyright Infringement',
  unauthorized_upload: 'Unauthorized Upload',
  impersonation: 'Impersonation',
  counterfeit_content: 'Counterfeit Content',
  other: 'Other',
};

export default function BookDisputesPage() {
  const [result, setResult] = useState<ListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');

  // Detail panel
  const [selected, setSelected] = useState<DisputeDetail | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Reply
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replySending, setReplySending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Action loading
  const [actionLoading, setActionLoading] = useState(false);
  const [confirm, setConfirm] = useState<{
    message: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getBookDisputes({ page, limit: 20, status: statusFilter })
      .then(setResult)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = async (disputeId: string) => {
    setDetailLoading(true);
    try {
      const data = await getBookDisputeById(disputeId);
      setSelected(data.dispute);
      setMessages(data.messages);
      setReplyText('');
      setReplyFile(null);
    } catch {
      /* ignore */
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleReply = async () => {
    if (!selected || !replyText.trim()) return;
    setReplySending(true);
    try {
      const data = await replyToBookDispute(selected.dispute_id, replyText, replyFile);
      setMessages(prev => [...prev, data.message]);
      setReplyText('');
      setReplyFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      /* ignore */
    } finally {
      setReplySending(false);
    }
  };

  const handleStatusChange = (newStatus: string, adminNote?: string) => {
    if (!selected) return;
    setConfirm({
      message: `Change dispute status to "${newStatus}"?`,
      confirmLabel: 'Confirm',
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(true);
        try {
          await updateBookDisputeStatus(selected.dispute_id, newStatus, adminNote);
          setSelected(prev => prev ? { ...prev, status: newStatus, admin_note: adminNote ?? prev.admin_note } : prev);
          load();
        } catch {
          /* ignore */
        } finally {
          setActionLoading(false);
        }
      },
    });
  };

  const handleDeleteBook = () => {
    if (!selected) return;
    setConfirm({
      message: `Permanently delete "${selected.book_title}" from the system? This will also resolve the dispute.`,
      confirmLabel: 'Delete Book',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        setActionLoading(true);
        try {
          await deleteDisputedBook(selected.dispute_id);
          setSelected(prev => prev ? { ...prev, status: 'resolved' } : prev);
          load();
        } catch {
          /* ignore */
        } finally {
          setActionLoading(false);
        }
      },
    });
  };

  const isClosed = selected?.status === 'resolved' || selected?.status === 'dismissed';

  return (
    <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 80px)', overflow: 'hidden' }}>
      {/* ── List panel ── */}
      <div style={{ flex: '0 0 420px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="page-header" style={{ marginBottom: 12 }}>
          <h1>Book Disputes</h1>
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {result ? `${result.total} total` : ''}
          </span>
        </div>

        <div className="filters-bar" style={{ marginBottom: 12 }}>
          <select
            className="input"
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>

        <div className="card" style={{ flex: 1, padding: 0, overflow: 'auto' }}>
          {loading ? (
            <div className="loading-state">Loading disputes…</div>
          ) : error ? (
            <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>
          ) : !result?.disputes.length ? (
            <div className="empty-state">No disputes found</div>
          ) : (
            result.disputes.map(d => (
              <div
                key={d.dispute_id}
                onClick={() => openDetail(d.dispute_id)}
                style={{
                  padding: '14px 16px',
                  borderBottom: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: selected?.dispute_id === d.dispute_id ? 'var(--bg-active, rgba(99,102,241,0.08))' : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, flex: 1 }}>{d.book_title}</span>
                  <span className={`badge ${STATUS_BADGE[d.status] || 'badge-gray'}`} style={{ whiteSpace: 'nowrap' }}>
                    {d.status.replace('_', ' ')}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {REASON_LABELS[d.reason] || d.reason} · by {d.reporter_name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {new Date(d.created_at).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {result && result.totalPages > 1 && (
          <div className="pagination" style={{ marginTop: 10 }}>
            <button className="btn btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {page} / {result.totalPages}
            </span>
            <button className="btn btn-sm" disabled={page >= result.totalPages} onClick={() => setPage(p => p + 1)}>›</button>
          </div>
        )}
      </div>

      {/* ── Detail panel ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!selected ? (
          <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Select a dispute to view details
          </div>
        ) : detailLoading ? (
          <div className="card" style={{ flex: 1 }}><div className="loading-state">Loading…</div></div>
        ) : (
          <>
            {/* Dispute header */}
            <div className="card" style={{ marginBottom: 12, flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>{selected.book_title}</h2>
                    <span className={`badge ${STATUS_BADGE[selected.status] || 'badge-gray'}`}>
                      {selected.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                    <strong>Author:</strong> {selected.book_author} &nbsp;·&nbsp;
                    <strong>Reason:</strong> {REASON_LABELS[selected.reason] || selected.reason}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    <strong>Reporter:</strong> {selected.reporter_name} ({selected.reporter_email})
                  </div>
                  <div style={{ marginTop: 8, fontSize: 13, background: '#2d2d2d', color: '#f0f0f0', borderRadius: 6, padding: '8px 12px' }}>
                    {selected.description}
                  </div>
                  {selected.admin_note && (
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      Admin note: {selected.admin_note}
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 160 }}>
                  {!isClosed && (
                    <>
                      {selected.status !== 'in_progress' && (
                        <button
                          className="btn btn-sm btn-primary"
                          disabled={actionLoading}
                          onClick={() => handleStatusChange('in_progress')}
                        >
                          Mark In Progress
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-primary"
                        disabled={actionLoading}
                        onClick={() => handleStatusChange('resolved')}
                      >
                        Resolve
                      </button>
                      <button
                        className="btn btn-sm"
                        disabled={actionLoading}
                        onClick={() => handleStatusChange('dismissed')}
                      >
                        Dismiss
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        disabled={actionLoading}
                        onClick={handleDeleteBook}
                        style={{ background: 'var(--danger)', color: '#fff', border: 'none' }}
                      >
                        Delete Book
                      </button>
                    </>
                  )}
                  {isClosed && (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dispute closed</span>
                  )}
                </div>
              </div>
            </div>

            {/* Messages thread */}
            <div className="card" style={{ flex: 1, overflow: 'auto', padding: '12px 16px', marginBottom: 12 }}>
              {messages.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 20 }}>
                  No messages yet. Reply to start the conversation.
                </div>
              ) : (
                messages.map(m => (
                  <div
                    key={m.message_id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: m.sender_type === 'admin' ? 'flex-end' : 'flex-start',
                      marginBottom: 14,
                    }}
                  >
                    <div style={{
                      maxWidth: '75%',
                      background: m.sender_type === 'admin' ? 'var(--primary, #6366f1)' : '#2d2d2d',
                      color: m.sender_type === 'admin' ? '#fff' : '#f0f0f0',
                      borderRadius: 12,
                      padding: '10px 14px',
                      fontSize: 14,
                    }}>
                      <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 4, opacity: 0.75 }}>
                        {m.sender_type === 'admin' ? 'Admin' : (m.sender_name || 'Reporter')}
                      </div>
                      <div>{m.message}</div>
                      {m.attachment_url && (
                        <div style={{ marginTop: 8 }}>
                          {/\.(jpg|jpeg|png|gif)$/i.test(m.attachment_url) ? (
                            <img
                              src={m.attachment_url}
                              alt={m.attachment_name || 'attachment'}
                              style={{ maxWidth: 200, maxHeight: 200, borderRadius: 6, display: 'block' }}
                            />
                          ) : (
                            <a
                              href={m.attachment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: m.sender_type === 'admin' ? '#e0e0ff' : 'var(--primary)', fontSize: 12 }}
                            >
                              📎 {m.attachment_name || 'Attachment'}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                      {new Date(m.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply box */}
            {!isClosed && (
              <div className="card" style={{ flexShrink: 0, padding: 12 }}>
                <textarea
                  className="input"
                  placeholder="Type a reply…"
                  rows={3}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  style={{ width: '100%', resize: 'vertical', marginBottom: 8 }}
                />
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,application/pdf"
                    style={{ flex: 1, fontSize: 12 }}
                    onChange={e => setReplyFile(e.target.files?.[0] ?? null)}
                  />
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={replySending || !replyText.trim()}
                    onClick={handleReply}
                  >
                    {replySending ? 'Sending…' : 'Send Reply'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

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
