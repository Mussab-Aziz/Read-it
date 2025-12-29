import Stripe from 'stripe';
import { AppError } from '../utils/AppError';

class StripeService {
  private stripe: Stripe;

  constructor() {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    
    if (!apiKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured in environment variables');
    }

    this.stripe = new Stripe(apiKey, {
      apiVersion: '2024-12-18.acacia',
    });
  }

  // Create a payment method from card token
  async createPaymentMethod(token: string): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.create({
        type: 'card',
        card: {
          token,
        },
      });

      return paymentMethod;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to create payment method');
    }
  }

  // Create a payment method from raw card details
  async createPaymentMethodFromCard(
    cardNumber: string,
    expiryMonth: number,
    expiryYear: number,
    cvv: string
  ): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: cardNumber,
          exp_month: expiryMonth,
          exp_year: expiryYear,
          cvc: cvv,
        },
      });

      return paymentMethod;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Invalid card details');
    }
  }

  // Attach payment method to customer
  async attachPaymentMethodToCustomer(
    paymentMethodId: string,
    customerId: string
  ): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.attach(
        paymentMethodId,
        { customer: customerId }
      );

      return paymentMethod;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to attach payment method');
    }
  }

  // Get payment method details
  async getPaymentMethodDetails(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.retrieve(paymentMethodId);
      return paymentMethod;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to retrieve payment method details');
    }
  }

  // Create or retrieve Stripe customer
  async createOrGetCustomer(email: string, userId: string): Promise<Stripe.Customer> {
    try {
      // Check if customer already exists
      const existingCustomers = await this.stripe.customers.list({
        email,
        limit: 1,
      });

      if (existingCustomers.data.length > 0) {
        return existingCustomers.data[0];
      }

      // Create new customer
      const customer = await this.stripe.customers.create({
        email,
        metadata: {
          userId,
        },
      });

      return customer;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to create customer');
    }
  }

  // Set default payment method for customer
  async setDefaultPaymentMethod(
    customerId: string,
    paymentMethodId: string
  ): Promise<Stripe.Customer> {
    try {
      const customer = await this.stripe.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      return customer;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to set default payment method');
    }
  }

  // Detach payment method from customer (delete)
  async detachPaymentMethod(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.detach(paymentMethodId);
      return paymentMethod;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to delete payment method');
    }
  }

  // Get all payment methods for a customer
  async getCustomerPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Failed to retrieve payment methods');
    }
  }

  // Create payment intent for charging
  async createPaymentIntent(
    amount: number,
    currency: string,
    customerId: string,
    paymentMethodId: string,
    metadata?: Record<string, string>
  ): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        customer: customerId,
        payment_method: paymentMethodId,
        confirm: true,
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: 'never',
        },
        metadata: metadata || {},
      });

      return paymentIntent;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Payment failed');
    }
  }

  // Refund a payment
  async refundPayment(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
      });

      return refund;
    } catch (error: any) {
      throw new AppError(400, error.message || 'Refund failed');
    }
  }

  // Verify webhook signature
  constructWebhookEvent(payload: string | Buffer, signature: string): Stripe.Event {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      throw new AppError(500, 'Webhook secret not configured');
    }

    try {
      return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (error: any) {
      throw new AppError(400, `Webhook signature verification failed: ${error.message}`);
    }
  }
}

export const stripeService = new StripeService();
