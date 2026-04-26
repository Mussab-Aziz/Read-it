import pool from '../../../../shared/database/config';
import { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import { Order, OrderWithItems, PaymentMethod, SavePaymentMethodDTO, CreateOrderDTO } from '../../domain/entities/Payment';
import { v4 as uuidv4 } from 'uuid';

export class PaymentRepository implements IPaymentRepository {
  async createOrder(orderData: CreateOrderDTO): Promise<Order> {
    const orderId = uuidv4();
    
    // Get cart total
    const cartResult = await pool.query(
      `SELECT SUM(b.selling_price) as total
       FROM cart_items ci
       JOIN books b ON ci.book_id = b.book_id
       WHERE ci.user_id = $1`,
      [orderData.user_id]
    );

    const totalAmount = cartResult.rows[0]?.total || 0;

    const result = await pool.query(
      `INSERT INTO orders (order_id, user_id, total_amount, payment_method, payment_status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [orderId, orderData.user_id, totalAmount, orderData.payment_method, 'pending']
    );

    return result.rows[0];
  }

  async addOrderItems(orderId: string, bookIds: string[], prices: number[]): Promise<void> {
    const values = bookIds.map((bookId, index) => `($1, $${index * 2 + 2}, $${index * 2 + 3})`).join(', ');
    const params = [orderId, ...bookIds.flatMap((bookId, index) => [bookId, prices[index]])];

    await pool.query(
      `INSERT INTO order_items (order_id, book_id, price)
       VALUES ${values}`,
      params
    );
  }

  async getOrders(userId: string, limit: number = 10, offset: number = 0): Promise<OrderWithItems[]> {
    const result = await pool.query(
      `SELECT 
        o.*,
        json_agg(
          json_build_object(
            'order_item_id', oi.order_item_id,
            'book_id', oi.book_id,
            'price', oi.price,
            'title', b.title,
            'author_name', b.author_name,
            'cover_image_url', b.cover_image_url
          )
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN books b ON oi.book_id = b.book_id
       WHERE o.user_id = $1
       GROUP BY o.order_id
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return result.rows;
  }

  async getOrderById(orderId: string, userId: string): Promise<OrderWithItems | null> {
    const result = await pool.query(
      `SELECT 
        o.*,
        json_agg(
          json_build_object(
            'order_item_id', oi.order_item_id,
            'book_id', oi.book_id,
            'price', oi.price,
            'title', b.title,
            'author_name', b.author_name,
            'cover_image_url', b.cover_image_url
          )
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN books b ON oi.book_id = b.book_id
       WHERE o.order_id = $1 AND o.user_id = $2
       GROUP BY o.order_id`,
      [orderId, userId]
    );

    return result.rows[0] || null;
  }

  async savePaymentMethod(data: SavePaymentMethodDTO): Promise<PaymentMethod> {
    // If this is set as default, unset other defaults first
    if (data.is_default) {
      await pool.query(
        'UPDATE payment_methods SET is_default = false WHERE user_id = $1',
        [data.user_id]
      );
    }

    // Extract last 4 digits
    const lastFourDigits = data.card_number.slice(-4);

    const result = await pool.query(
      `INSERT INTO payment_methods (
        user_id, stripe_customer_id, stripe_payment_method_id, 
        card_type, last_four_digits, card_holder_name, 
        expiry_month, expiry_year, is_default
      )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.user_id, 
        data.stripe_customer_id || null, 
        data.stripe_payment_method_id || null,
        data.card_type, 
        lastFourDigits, 
        data.card_holder_name, 
        data.expiry_month, 
        data.expiry_year, 
        data.is_default
      ]
    );

    return result.rows[0];
  }

  async getPaymentMethods(userId: string, limit: number = 100): Promise<PaymentMethod[]> {
    const result = await pool.query(
      'SELECT * FROM payment_methods WHERE user_id = $1 ORDER BY is_default DESC, payment_method_id DESC LIMIT $2',
      [userId, limit]
    );

    return result.rows;
  }

  async getPaymentMethodById(paymentMethodId: string, userId: string): Promise<PaymentMethod | null> {
    const result = await pool.query(
      'SELECT * FROM payment_methods WHERE payment_method_id = $1 AND user_id = $2',
      [paymentMethodId, userId]
    );

    return result.rows[0] || null;
  }

  async setDefaultPaymentMethod(paymentMethodId: string, userId: string): Promise<void> {
    // Start transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Unset all defaults
      await client.query(
        'UPDATE payment_methods SET is_default = false WHERE user_id = $1',
        [userId]
      );

      // Set new default
      await client.query(
        'UPDATE payment_methods SET is_default = true WHERE payment_method_id = $1 AND user_id = $2',
        [paymentMethodId, userId]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deletePaymentMethod(paymentMethodId: string, userId: string): Promise<void> {
    await pool.query(
      'DELETE FROM payment_methods WHERE payment_method_id = $1 AND user_id = $2',
      [paymentMethodId, userId]
    );
  }

  async moveCartToLibrary(userId: string, orderId: string): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Get cart items with prices
      const cartItems = await client.query(
        `SELECT ci.book_id, b.selling_price
         FROM cart_items ci
         JOIN books b ON ci.book_id = b.book_id
         WHERE ci.user_id = $1`,
        [userId]
      );

      if (cartItems.rows.length === 0) {
        throw new Error('Cart is empty');
      }

      const bookIds = cartItems.rows.map(item => item.book_id);
      const prices = cartItems.rows.map(item => item.selling_price);

      // Add order items
      await this.addOrderItems(orderId, bookIds, prices);

      // Move books to user library
      for (const bookId of bookIds) {
        await client.query(
          `INSERT INTO user_library (user_id, book_id, acquisition_type)
           VALUES ($1, $2, 'purchase')
           ON CONFLICT (user_id, book_id) DO NOTHING`,
          [userId, bookId]
        );
      }

      // Clear cart
      await client.query(
        'DELETE FROM cart_items WHERE user_id = $1',
        [userId]
      );

      // Update order status to completed
      await client.query(
        "UPDATE orders SET payment_status = 'completed', updated_at = CURRENT_TIMESTAMP WHERE order_id = $1",
        [orderId]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
