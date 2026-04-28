import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../api/adminApi';
import styles from './DashboardPage.module.css';

interface Stats {
  users: { total: string; active: string; readers: string; authors: string; new_this_week: string };
  books: { total: string; published: string; free_books: string; paid_books: string; new_this_week: string };
  orders: { total: string; completed: string; pending: string; last_30_days: string };
  revenue: { total_revenue: string; last_30_days: string };
  shorts: { total: string; active: string };
  summaries: { total: string; active: string };
  communities: { total: string; active: string };
  recentUsers: any[];
  recentBooks: any[];
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className={styles.statCard} style={{ borderTopColor: color }}>
      <div className={styles.statValue}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
      {sub && <div className={styles.statSub}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state">Loading dashboard…</div>;
  if (error)   return <div className="loading-state" style={{ color: 'var(--danger)' }}>{error}</div>;
  if (!stats)  return null;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Overview of your platform</span>
      </div>

      {/* Stat Cards */}
      <div className={styles.grid}>
        <StatCard label="Total Users"     value={stats.users.total}    sub={`+${stats.users.new_this_week} this week`} color="var(--primary)" />
        <StatCard label="Active Users"    value={stats.users.active}   sub={`${stats.users.readers} readers · ${stats.users.authors} authors`} color="#89dceb" />
        <StatCard label="Total Books"     value={stats.books.total}    sub={`${stats.books.published} published`} color="#cba6f7" />
        <StatCard label="Free / Paid"     value={`${stats.books.free_books} / ${stats.books.paid_books}`} sub="books by type" color="#89b4fa" />
        <StatCard label="Total Orders"    value={stats.orders.total}   sub={`${stats.orders.completed} completed`} color="var(--success)" />
        <StatCard label="Pending Orders"  value={stats.orders.pending} color="var(--warning)" />
        <StatCard label="Total Revenue"   value={`$${parseFloat(stats.revenue.total_revenue).toFixed(2)}`} sub={`$${parseFloat(stats.revenue.last_30_days).toFixed(2)} last 30d`} color="var(--primary)" />
        <StatCard label="Shorts"          value={stats.shorts.total}   sub={`${stats.shorts.active} active`} color="#f9e2af" />
        <StatCard label="Summaries"       value={stats.summaries.total} sub={`${stats.summaries.active} active`} color="#a6e3a1" />
        <StatCard label="Communities"     value={stats.communities.total} sub={`${stats.communities.active} active`} color="#89dceb" />
      </div>

      {/* Recent rows */}
      <div className={styles.bottomGrid}>
        <div className="card">
          <h2 className={styles.sectionTitle}>Recent Users</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentUsers.map(u => (
                <tr key={u.user_id}>
                  <td>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td><span className={`badge ${u.role === 'author' ? 'badge-yellow' : 'badge-green'}`}>{u.role}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td><span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 className={styles.sectionTitle}>Recent Books</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th><th>Author</th><th>Type</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentBooks.map(b => (
                <tr key={b.book_id}>
                  <td>{b.title}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{b.author_name}</td>
                  <td><span className={`badge ${b.pricing_type === 'paid' ? 'badge-yellow' : 'badge-green'}`}>{b.pricing_type}</span></td>
                  <td><span className={`badge ${b.is_published ? 'badge-green' : 'badge-gray'}`}>{b.is_published ? 'Published' : 'Draft'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
