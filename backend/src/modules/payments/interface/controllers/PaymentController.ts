import { Request, Response, NextFunction } from 'express';
import { PaymentRepository } from '../../infrastructure/repositories/PaymentRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import { NotificationRepository } from '../../../notifications/infrastructure/repositories/NotificationRepository';
import { stripeService } from '../../../../shared/services/StripeService';

export class PaymentController {
  private paymentRepository: PaymentRepository;
  private notificationService: NotificationService;
  private notificationRepository: NotificationRepository;

  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.notificationService = new NotificationService();
    this.notificationRepository = new NotificationRepository();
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
      await this.notificationRepository.create({
        user_id: userId,
        type: 'order_completed',
        title: 'Order Completed',
        message: `Your order #${order.order_id.slice(0, 8)} has been completed successfully!`,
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
            await this.notificationRepository.create({
              user_id: authorResult.rows[0].author_id,
              type: 'book_purchased',
              title: 'Book Purchased',
              message: `Your book "${item.title}" was purchased!`,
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
      const { 
        stripe_token,
        stripe_payment_method_id,
        card_number, 
        card_holder_name, 
        card_type, 
        expiry_month, 
        expiry_year, 
        cvv, 
        is_default 
      } = req.body;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }
      
      // For Stripe operations, we need user email - fetch it from the database
      const UserRepository = require('../../../auth/infrastructure/repositories/UserRepository').UserRepository;
      const userRepo = new UserRepository();
      const user = await userRepo.findById(userId);
      
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'User not found',
        });
      }
      
      const userEmail = user.email;

      // Handle Stripe payment method ID (created on frontend with Stripe SDK)
      if (stripe_payment_method_id) {
        const customer = await stripeService.createOrGetCustomer(userEmail, userId);
        
        // Attach the payment method to customer
        await stripeService.attachPaymentMethodToCustomer(stripe_payment_method_id, customer.id);
        
        // Get payment method details from Stripe
        const paymentMethod = await stripeService.getPaymentMethodDetails(stripe_payment_method_id);

        if (is_default) {
          await stripeService.setDefaultPaymentMethod(customer.id, stripe_payment_method_id);
        }

        const savedMethod = await this.paymentRepository.savePaymentMethod({
          user_id: userId,
          stripe_customer_id: customer.id,
          stripe_payment_method_id: stripe_payment_method_id,
          card_type: paymentMethod.card?.brand || 'card',
          card_number: paymentMethod.card?.last4 || '',
          card_holder_name: card_holder_name || paymentMethod.billing_details?.name || 'Card Holder',
          expiry_month: paymentMethod.card?.exp_month || 12,
          expiry_year: paymentMethod.card?.exp_year || 2025,
          cvv: '',
          is_default: is_default || false,
        });

        // Send notification
        await this.notificationRepository.create({
          user_id: userId,
          title: 'Payment Method Added',
          message: `Your ${paymentMethod.card?.brand || 'card'} ending in ${paymentMethod.card?.last4 || '****'} has been added successfully.`,
          type: 'payment_method_added',
        });

        return res.status(201).json({
          status: 'success',
          message: 'Card verified and saved successfully',
          data: {
            payment_method_id: savedMethod.payment_method_id,
            card_brand: paymentMethod.card?.brand,
            last4: paymentMethod.card?.last4,
            exp_month: paymentMethod.card?.exp_month,
            exp_year: paymentMethod.card?.exp_year,
            is_default: is_default || false,
          },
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

        // Send notification
        await this.notificationRepository.create({
          user_id: userId,
          title: 'Payment Method Added',
          message: `Your ${paymentMethod.card?.brand || 'card'} ending in ${paymentMethod.card?.last4 || '****'} has been added successfully.`,
          type: 'payment_method_added',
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
        // Direct card details flow (manual input) - Verify with Stripe
        try {
          // Create or get Stripe customer
          const customer = await stripeService.createOrGetCustomer(userEmail, userId);
          
          // Create payment method from card details - this validates with Stripe
          const paymentMethod = await stripeService.createPaymentMethodFromCard(
            card_number,
            parseInt(expiry_month),
            parseInt(expiry_year),
            cvv || ''
          );
          
          // Attach payment method to customer
          await stripeService.attachPaymentMethodToCustomer(paymentMethod.id, customer.id);

          if (is_default) {
            await stripeService.setDefaultPaymentMethod(customer.id, paymentMethod.id);
          }

          // Save to database with Stripe information
          const savedMethod = await this.paymentRepository.savePaymentMethod({
            user_id: userId,
            stripe_customer_id: customer.id,
            stripe_payment_method_id: paymentMethod.id,
            card_type: paymentMethod.card?.brand || card_type || 'Card',
            card_number: paymentMethod.card?.last4 || card_number.slice(-4),
            card_holder_name: card_holder_name,
            expiry_month: paymentMethod.card?.exp_month || parseInt(expiry_month),
            expiry_year: paymentMethod.card?.exp_year || parseInt(expiry_year),
            cvv: '',
            is_default: is_default || false,
          });

          // Send notification
          await this.notificationRepository.create({
            user_id: userId,
            title: 'Payment Method Added',
            message: `Your ${paymentMethod.card?.brand || 'card'} ending in ${paymentMethod.card?.last4 || card_number.slice(-4)} has been added successfully.`,
            type: 'payment_method_added',
          });

          res.status(201).json({
            status: 'success',
            message: 'Card verified and saved successfully',
            data: {
              payment_method_id: savedMethod.payment_method_id,
              card_brand: paymentMethod.card?.brand,
              last4: paymentMethod.card?.last4,
              exp_month: paymentMethod.card?.exp_month,
              exp_year: paymentMethod.card?.exp_year,
              is_default: is_default || false,
            },
          });
        } catch (stripeError: any) {
          return res.status(400).json({
            status: 'error',
            message: stripeError.message || 'Card verification failed. Please check your card details.',
          });
        }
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

      await this.paymentRepository.setDefaultPaymentMethod(paymentMethodId, userId);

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

      await this.paymentRepository.deletePaymentMethod(paymentMethodId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Payment method deleted',
      });
    } catch (error) {
      next(error);
    }
  };
}
