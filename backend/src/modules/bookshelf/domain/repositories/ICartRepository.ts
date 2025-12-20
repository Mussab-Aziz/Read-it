import { CartItem, AddToCartDTO } from '../entities/Cart';

export interface ICartRepository {
  addToCart(data: AddToCartDTO): Promise<CartItem>;
  removeFromCart(userId: string, bookId: string): Promise<void>;
  getCartItems(userId: string): Promise<CartItem[]>;
  clearCart(userId: string): Promise<void>;
  isBookInCart(userId: string, bookId: string): Promise<boolean>;
}
