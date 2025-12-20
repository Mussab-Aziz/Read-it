export interface Order {
  order_id: string;
  user_id: string;
  total_amount: number;
  payment_method: string;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  order_item_id: number;
  order_id: string;
  book_id: string;
  price: number;
}

export interface PaymentMethod {
  payment_method_id: number;
  user_id: string;
  stripe_customer_id?: string;
  stripe_payment_method_id?: string;
  card_type: string;
  last_four_digits: string;
  card_holder_name: string;
  expiry_month: number;
  expiry_year: number;
  is_default: boolean;
}

export interface CreateOrderDTO {
  user_id: string;
  payment_method_id?: number;
  payment_method: string; // 'card' | 'paypal' | 'stripe'
}

export interface OrderWithItems extends Order {
  items: Array<OrderItem & {
    title: string;
    author_name: string;
    cover_image_url?: string;
  }>;
}

export interface SavePaymentMethodDTO {
  user_id: string;
  stripe_customer_id?: string;
  stripe_payment_method_id?: string;
  card_type: string;
  card_number: string; // Will be encrypted/tokenized
  card_holder_name: string;
  expiry_month: number;
  expiry_year: number;
  cvv: string; // Will not be stored
  is_default: boolean;
}
  is_default: boolean;
}
