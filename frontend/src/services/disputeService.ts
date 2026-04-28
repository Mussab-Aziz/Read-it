import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

async function getAuthHeader(): Promise<{ Authorization: string }> {
  const token = await AsyncStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
}

export type DisputeReason =
  | 'copyright_infringement'
  | 'unauthorized_upload'
  | 'impersonation'
  | 'counterfeit_content'
  | 'other';

export const DISPUTE_REASON_LABELS: Record<DisputeReason, string> = {
  copyright_infringement: 'Copyright Infringement',
  unauthorized_upload: 'Unauthorized Upload',
  impersonation: 'Impersonation',
  counterfeit_content: 'Counterfeit / Fake Content',
  other: 'Other',
};

export interface DisputeSummary {
  dispute_id: string;
  reason: DisputeReason;
  status: 'open' | 'in_progress' | 'resolved' | 'dismissed';
  created_at: string;
  updated_at: string;
  book_title: string;
  cover_image_url?: string;
}

export interface DisputeDetail extends DisputeSummary {
  description: string;
  admin_note: string | null;
  book_id: string;
  book_author: string;
  reporter_name: string;
  reporter_email: string;
}

export interface DisputeMessage {
  message_id: string;
  sender_type: 'user' | 'admin';
  sender_name: string | null;
  message: string;
  attachment_url: string | null;
  attachment_name: string | null;
  created_at: string;
}

// Submit a new dispute on a book
export async function submitDispute(data: {
  book_id: string;
  reason: DisputeReason;
  description: string;
}): Promise<DisputeDetail> {
  const headers = await getAuthHeader();
  const res = await fetch(API_ENDPOINTS.DISPUTES.CREATE, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to submit dispute');
  return json.data.dispute;
}

// Get all disputes submitted by the current user
export async function getMyDisputes(page = 1, limit = 10): Promise<{
  disputes: DisputeSummary[];
  total: number;
  totalPages: number;
}> {
  const headers = await getAuthHeader();
  const res = await fetch(
    `${API_ENDPOINTS.DISPUTES.MY_DISPUTES}?page=${page}&limit=${limit}`,
    { headers },
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch disputes');
  return json.data;
}

// Get a single dispute with its messages thread
export async function getDisputeById(disputeId: string): Promise<{
  dispute: DisputeDetail;
  messages: DisputeMessage[];
}> {
  const headers = await getAuthHeader();
  const res = await fetch(API_ENDPOINTS.DISPUTES.GET_BY_ID(disputeId), { headers });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch dispute');
  return json.data;
}

// Send a message (+ optional attachment) in a dispute thread
export async function sendDisputeMessage(
  disputeId: string,
  message: string,
  attachment?: { uri: string; name: string; type: string } | null,
): Promise<DisputeMessage> {
  const token = await AsyncStorage.getItem('token');
  const formData = new FormData();
  formData.append('message', message);
  if (attachment) {
    formData.append('attachment', {
      uri: attachment.uri,
      name: attachment.name,
      type: attachment.type,
    } as any);
  }

  const res = await fetch(API_ENDPOINTS.DISPUTES.SEND_MESSAGE(disputeId), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to send message');
  return json.data.message;
}
