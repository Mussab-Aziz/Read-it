const BASE = '/api/admin';

function getToken(): string {
  return localStorage.getItem('admin_token') ?? '';
}

function authHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, headers: authHeaders() });
  const json = await res.json();
  if (res.status === 401) {
    localStorage.removeItem('admin_token');
    window.location.href = '/login';
    throw new Error(json.message || 'Unauthorized');
  }
  if (!res.ok) {
    throw new Error(json.message || 'Request failed');
  }
  return json.data as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export async function adminLogin(email: string, password: string): Promise<{ token: string }> {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Login failed');
  return json.data;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboardStats = () => request<any>(`${BASE}/dashboard/stats`);

// ─── Users ────────────────────────────────────────────────────────────────────
export const getUsers = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/users?${new URLSearchParams(params as any)}`);

export const getUserById = (userId: string) =>
  request<any>(`${BASE}/users/${userId}`);

export const toggleUserStatus = (userId: string, is_active: boolean) =>
  request<any>(`${BASE}/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active }),
  });

export const deleteUser = (userId: string) =>
  request<any>(`${BASE}/users/${userId}`, { method: 'DELETE' });

// ─── Books ────────────────────────────────────────────────────────────────────
export const getBooks = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/books?${new URLSearchParams(params as any)}`);

export const toggleBookPublish = (bookId: string, is_published: boolean) =>
  request<any>(`${BASE}/books/${bookId}/publish`, {
    method: 'PATCH',
    body: JSON.stringify({ is_published }),
  });

export const deleteBook = (bookId: string) =>
  request<any>(`${BASE}/books/${bookId}`, { method: 'DELETE' });

// ─── Orders ───────────────────────────────────────────────────────────────────
export const getOrders = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/orders?${new URLSearchParams(params as any)}`);

// ─── Shorts ───────────────────────────────────────────────────────────────────
export const getShorts = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/shorts?${new URLSearchParams(params as any)}`);

export const toggleShortStatus = (shortId: string, is_active: boolean) =>
  request<any>(`${BASE}/shorts/${shortId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active }),
  });

// ─── Summaries ────────────────────────────────────────────────────────────────
export const getSummaries = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/summaries?${new URLSearchParams(params as any)}`);

// ─── Communities ──────────────────────────────────────────────────────────────
export const getCommunities = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/communities?${new URLSearchParams(params as any)}`);

// ─── Reports ──────────────────────────────────────────────────────────────────
export const getReports = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/reports?${new URLSearchParams(params as any)}`);

export const updateReportStatus = (reportId: string, status: string) =>
  request<any>(`${BASE}/reports/${reportId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

// ─── Book Disputes ────────────────────────────────────────────────────────────
export const getBookDisputes = (params: Record<string, string | number>) =>
  request<any>(`${BASE}/book-disputes?${new URLSearchParams(params as any)}`);

export const getBookDisputeById = (disputeId: string) =>
  request<any>(`${BASE}/book-disputes/${disputeId}`);

export const updateBookDisputeStatus = (disputeId: string, status: string, admin_note?: string) =>
  request<any>(`${BASE}/book-disputes/${disputeId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, admin_note }),
  });

export const deleteDisputedBook = (disputeId: string) =>
  request<any>(`${BASE}/book-disputes/${disputeId}/book`, { method: 'DELETE' });

export async function replyToBookDispute(disputeId: string, message: string, file?: File | null) {
  const token = getToken();
  const formData = new FormData();
  formData.append('message', message);
  if (file) formData.append('attachment', file);

  const res = await fetch(`${BASE}/book-disputes/${disputeId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Request failed');
  return json.data;
}
