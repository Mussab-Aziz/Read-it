import { Request, Response, NextFunction } from 'express';
import { PaymentRepository } from '../../infrastructure/repositories/PaymentRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import { stripeService } from '../../../../shared/services/StripeService';

export class PaymentController {
  private paymentRepository: PaymentRepository;
  private notificationService: NotificationService;

  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.notificationService = new NotificationService();
  }

  createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { payment_method_id, payment_method } = req.body;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      if (!payment_method) {
        return res.status(400).json({
          status: 'error',
          message: 'Payment method is required',
        });
      }

      // Create order
      const order = await this.paymentRepository.createOrder({
        user_id: userId,
        payment_method_id,
        payment_method,
      });

      // Process payment and move cart to library
      await this.paymentRepository.moveCartToLibrary(userId, order.order_id);

      // Get order details with items
      const orderDetails = await this.paymentRepository.getOrderById(order.order_id, userId);

      // Send notifications to buyer and authors
      await this.notificationService.createNotification({
        user_id: userId,
        type: 'order_completed',
        title: 'Order Completed',
        message: `Your order #${order.order_id.slice(0, 8)} has been completed successfully!`,
        data: { order_id: order.order_id },
      });

      // Notify authors for each book purchased
      if (orderDetails?.items) {
        for (const item of orderDetails.items) {
          // Get author user_id from books table
          const authorResult = await this.paymentRepository['pool']?.query?.(
            'SELECT author_id FROM books WHERE book_id = $1',
            [item.book_id]
          );
          
          if (authorResult?.rows?.[0]?.author_id) {
            await this.notificationService.createNotification({
              user_id: authorResult.rows[0].author_id,
              type: 'book_purchased',
              title: 'Book Purchased',
              message: `Your book "${item.title}" was purchased!`,
              data: { book_id: item.book_id, order_id: order.order_id },
            });
          }
        }
      }

      res.status(201).json({
        status: 'success',
        message: 'Order created successfully',
        data: orderDetails,
      });
    } catch (error) {
      next(error);
    }
  };

  getOrderHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const orders = await this.paymentRepository.getOrders(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: {
          orders,
          limit,
          offset,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { orderId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const order = await this.paymentRepository.getOrderById(orderId, userId);

      if (!order) {
        return res.status(404).json({
          status: 'error',
          message: 'Order not found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  };

  savePaymentMethod = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const userEmail = req.user?.email;
      const { 
        stripe_token, 
        card_number, 
        card_holder_name, 
        card_type, 
        expiry_month, 
        expiry_year, 
        cvv, 
        is_default 
      } = req.body;

      if (!userId || !userEmail) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      // Handle both Stripe token and direct card details
      if (stripe_token) {
        // Stripe token flow (from CardField)
        const customer = await stripeService.createOrGetCustomer(userEmail, userId);
        const paymentMethod = await stripeService.createPaymentMethod(stripe_token);
        await stripeService.attachPaymentMethodToCustomer(paymentMethod.id, customer.id);

        if (is_default) {
          await stripeService.setDefaultPaymentMethod(customer.id, paymentMethod.id);
        }

        const savedMethod = await this.paymentRepository.savePaymentMethod({
          user_id: userId,
          stripe_customer_id: customer.id,
          stripe_payment_method_id: paymentMethod.id,
          card_type: paymentMethod.card?.brand || 'card',
          card_number: paymentMethod.card?.last4 || '',
          card_holder_name: card_holder_name || 'Card Holder',
          expiry_month: paymentMethod.card?.exp_month || 12,
          expiry_year: paymentMethod.card?.exp_year || 2025,
          cvv: '',
          is_default: is_default || false,
        });

        res.status(201).json({
          status: 'success',
          message: 'Payment method saved successfully',
          data: {
            payment_method_id: savedMethod.payment_method_id,
            card_brand: paymentMethod.card?.brand,
            last4: paymentMethod.card?.last4,
            exp_month: paymentMethod.card?.exp_month,
            exp_year: paymentMethod.card?.exp_year,
            is_default: is_default || false,
          },
        });
      } else if (card_number && card_holder_name && expiry_month && expiry_year) {
        // Direct card details flow (manual input)
        // For now, save without Stripe verification
        // TODO: Integrate Stripe API for card verification
        const savedMethod = await this.paymentRepository.savePaymentMethod({
          user_id: userId,
          card_type: card_type || 'Card',
          card_number: card_number,
          card_holder_name: card_holder_name,
          expiry_month: parseInt(expiry_month),
          expiry_year: parseInt(expiry_year),
          cvv: cvv || '',
          is_default: is_default || false,
        });

        res.status(201).json({
          status: 'success',
          message: 'Payment method saved successfully',
          data: savedMethod,
        });
      } else {
        return res.status(400).json({
          status: 'error',
          message: 'Either stripe_token or complete card details are required',
        });
      }
    } catch (error: any) {
      console.error('Error saving payment method:', error);
      next(error);
    }
  };

  getPaymentMethods = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const paymentMethods = await this.paymentRepository.getPaymentMethods(userId);

      res.status(200).json({
        status: 'success',
        data: paymentMethods,
      });
    } catch (error) {
      next(error);
    }
  };

  setDefaultPaymentMethod = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { paymentMethodId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      await this.paymentRepository.setDefaultPaymentMethod(parseInt(paymentMethodId), userId);

      res.status(200).json({
        status: 'success',
        message: 'Default payment method updated',
      });
    } catch (error) {
      next(error);
    }
  };

  deletePaymentMethod = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { paymentMethodId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      await this.paymentRepository.deletePaymentMethod(parseInt(paymentMethodId), userId);

      res.status(200).json({
        status: 'success',
        message: 'Payment method deleted',
      });
    } catch (error) {
      next(error);
    }
  };
}
