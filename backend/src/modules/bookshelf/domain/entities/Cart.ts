export interface CartItem {
  cart_item_id: string;
  user_id: string;
  book_id: string;
  added_at: Date;
  // Joined book data
  title?: string;
  author_name?: string;
  cover_image_url?: string;
  pricing_type?: string;
  selling_price?: number;
}

export interface AddToCartDTO {
  user_id: string;
  book_id: string;
}
