/**
 * Cart & Payments Feature - API Layer
 */

import { API_CONFIG } from '../../../constants/config';
import { getToken } from '../../auth/api/authApi';

const API_BASE_URL = API_CONFIG.BASE_URL;

// Types
export interface CartItem {
  book_id: string;
  title: string;
  author_name: string;
  selling_price: number | string; // DB returns numeric as string
  cover_image_url?: string;
  pricing_type?: string;
}

export interface PaymentMethod {
  id: number;
  card_brand: string;
  card_last_four: string;
  is_default: boolean;
}

export interface Order {
  order_id: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: CartItem[];
}

// API Endpoints
export const CART_ENDPOINTS = {
  ADD: `${API_BASE_URL}/cart`,
  GET_ITEMS: `${API_BASE_URL}/cart`,
  REMOVE: (bookId: string) => `${API_BASE_URL}/cart/${bookId}`,
  CLEAR: `${API_BASE_URL}/cart`,
};

export const PAYMENTS_ENDPOINTS = {
  CREATE_ORDER: `${API_BASE_URL}/payments/orders`,
  ORDER_HISTORY: `${API_BASE_URL}/payments/orders`,
  ORDER_BY_ID: (orderId: string) => `${API_BASE_URL}/payments/orders/${orderId}`,
  SAVE_PAYMENT_METHOD: `${API_BASE_URL}/payments/methods`,
  GET_PAYMENT_METHODS: `${API_BASE_URL}/payments/methods`,
  SET_DEFAULT_METHOD: (methodId: number) => `${API_BASE_URL}/payments/methods/${methodId}/default`,
  DELETE_METHOD: (methodId: number) => `${API_BASE_URL}/payments/methods/${methodId}`,
};

/**
 * Parse JSON response
 */
const parseJson = async (response: Response): Promise<any> => {
  let data: any = null;
  try {
    data = await response.json();
  } catch (e) {}
  if (!response.ok) {
    const message = (data && (data.message || data.error)) || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }
  return data;
};

/**
 * Get authorization headers
 */
const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

// Cart Operations
export const getCartItems = async (): Promise<CartItem[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(CART_ENDPOINTS.GET_ITEMS, { headers });
  const data = await parseJson(response);
  return data.data.items || [];
};

export const addToCart = async (bookId: string): Promise<void> => {
  const headers = await getAuthHeaders();
  const response = await fetch(CART_ENDPOINTS.ADD, {
    method: 'POST',
    headers,
    body: JSON.stringify({ book_id: bookId }),
  });
  await parseJson(response);
};

export const removeFromCart = async (bookId: string): Promise<void> => {
  const headers = await getAuthHeaders();
  const response = await fetch(CART_ENDPOINTS.REMOVE(bookId), {
    method: 'DELETE',
    headers,
  });
  await parseJson(response);
};

export const clearCart = async (): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(CART_ENDPOINTS.CLEAR, {
    method: 'DELETE',
    headers,
  });
};

// Payment Operations
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(PAYMENTS_ENDPOINTS.GET_PAYMENT_METHODS, { headers });
  const data = await parseJson(response);
  return data.data.methods || [];
};

export const savePaymentMethod = async (paymentMethodId: string): Promise<PaymentMethod> => {
  const headers = await getAuthHeaders();
  const response = await fetch(PAYMENTS_ENDPOINTS.SAVE_PAYMENT_METHOD, {
    method: 'POST',
    headers,
    body: JSON.stringify({ paymentMethodId }),
  });
  const data = await parseJson(response);
  return data.data.method;
};

export const setDefaultPaymentMethod = async (methodId: number): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(PAYMENTS_ENDPOINTS.SET_DEFAULT_METHOD(methodId), {
    method: 'PUT',
    headers,
  });
};

export const deletePaymentMethod = async (methodId: number): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(PAYMENTS_ENDPOINTS.DELETE_METHOD(methodId), {
    method: 'DELETE',
    headers,
  });
};

// Order Operations
export const createOrder = async (): Promise<Order> => {
  const headers = await getAuthHeaders();
  const response = await fetch(PAYMENTS_ENDPOINTS.CREATE_ORDER, {
    method: 'POST',
    headers,
  });
  const data = await parseJson(response);
  return data.data.order;
};

export const getOrderHistory = async (): Promise<Order[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(PAYMENTS_ENDPOINTS.ORDER_HISTORY, { headers });
  const data = await parseJson(response);
  return data.data.orders || [];
};

export const getOrderById = async (orderId: string): Promise<Order> => {
  const headers = await getAuthHeaders();
  const response = await fetch(PAYMENTS_ENDPOINTS.ORDER_BY_ID(orderId), { headers });
  const data = await parseJson(response);
  return data.data.order;
};
