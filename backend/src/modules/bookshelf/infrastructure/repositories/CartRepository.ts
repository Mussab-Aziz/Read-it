import { Pool } from 'pg';
import { ICartRepository } from '../../domain/repositories/ICartRepository';
import { CartItem, AddToCartDTO } from '../../domain/entities/Cart';
import pool from '../../../../shared/database/config';

export class CartRepository implements ICartRepository {
  constructor(private db: Pool = pool) {}

  async addToCart(data: AddToCartDTO): Promise<CartItem> {
    const { user_id, book_id } = data;

    // Check if book already in cart
    const checkQuery = 'SELECT * FROM cart_items WHERE user_id = $1 AND book_id = $2';
    const checkResult = await this.db.query(checkQuery, [user_id, book_id]);

    if (checkResult.rows.length > 0) {
      return checkResult.rows[0];
    }

    // Add to cart
    const insertQuery = `
      INSERT INTO cart_items (user_id, book_id)
      VALUES ($1, $2)
      RETURNING *
    `;

    const result = await this.db.query(insertQuery, [user_id, book_id]);
    return result.rows[0];
  }

  async removeFromCart(userId: string, bookId: string): Promise<void> {
    const query = 'DELETE FROM cart_items WHERE user_id = $1 AND book_id = $2';
    await this.db.query(query, [userId, bookId]);
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    const query = `
      SELECT 
        ci.*,
        b.title,
        b.author_name,
        b.cover_image_url,
        b.pricing_type,
        b.selling_price
      FROM cart_items ci
      JOIN books b ON ci.book_id = b.book_id
      WHERE ci.user_id = $1
      ORDER BY ci.added_at DESC
    `;

    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  async clearCart(userId: string): Promise<void> {
    const query = 'DELETE FROM cart_items WHERE user_id = $1';
    await this.db.query(query, [userId]);
  }

  async isBookInCart(userId: string, bookId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM cart_items WHERE user_id = $1 AND book_id = $2';
    const result = await this.db.query(query, [userId, bookId]);
    return result.rows.length > 0;
  }
}
