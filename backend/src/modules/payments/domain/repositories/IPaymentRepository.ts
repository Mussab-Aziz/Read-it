import { Order, OrderWithItems, PaymentMethod, SavePaymentMethodDTO, CreateOrderDTO } from '../entities/Payment';

export interface IPaymentRepository {
  // Order operations
  createOrder(orderData: CreateOrderDTO): Promise<Order>;
  addOrderItems(orderId: string, bookIds: string[], prices: number[]): Promise<void>;
  getOrders(userId: string, limit?: number, offset?: number): Promise<OrderWithItems[]>;
  getOrderById(orderId: string, userId: string): Promise<OrderWithItems | null>;
  
  // Payment method operations
  savePaymentMethod(data: SavePaymentMethodDTO): Promise<PaymentMethod>;
  getPaymentMethods(userId: string): Promise<PaymentMethod[]>;
  getPaymentMethodById(paymentMethodId: number, userId: string): Promise<PaymentMethod | null>;
  setDefaultPaymentMethod(paymentMethodId: number, userId: string): Promise<void>;
  deletePaymentMethod(paymentMethodId: number, userId: string): Promise<void>;
  
  // Transaction operations
  moveCartToLibrary(userId: string, orderId: string): Promise<void>;
}
