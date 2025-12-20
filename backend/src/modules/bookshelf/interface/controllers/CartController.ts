import { Request, Response, NextFunction } from 'express';
import { CartRepository } from '../../infrastructure/repositories/CartRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';

export class CartController {
  private cartRepository: CartRepository;

  constructor() {
    this.cartRepository = new CartRepository();
  }

  addToCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { book_id } = req.body;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      if (!book_id) {
        return res.status(400).json({
          status: 'error',
          message: 'Book ID is required',
        });
      }

      const cartItem = await this.cartRepository.addToCart({
        user_id: userId,
        book_id,
      });

      res.status(201).json({
        status: 'success',
        message: 'Book added to cart',
        data: cartItem,
      });
    } catch (error) {
      next(error);
    }
  };

  removeFromCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { bookId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      await this.cartRepository.removeFromCart(userId, bookId);

      res.status(200).json({
        status: 'success',
        message: 'Book removed from cart',
      });
    } catch (error) {
      next(error);
    }
  };

  getCartItems = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const cartItems = await this.cartRepository.getCartItems(userId);

      // Calculate total
      const total = cartItems.reduce((sum, item) => sum + (item.selling_price || 0), 0);

      res.status(200).json({
        status: 'success',
        data: {
          items: cartItems,
          total,
          count: cartItems.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  clearCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      await this.cartRepository.clearCart(userId);

      res.status(200).json({
        status: 'success',
        message: 'Cart cleared successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}
