export const CATEGORIES = [
  'Electronics',
  'Cameras',
  'Laptops',
  'Accessories',
  'Headphones',
  'Food',
  'Books',
  'Clothes/Shoes',
  'Beauty/Health',
  'Sports',
  'Outdoor',
  'Home',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Product {
  _id: string;
  name: string;
  description: string;
  code: number;
  photo: string;
  price: number;
  stock: number;
  category?: Category | string;
  timeStamp?: string;
}

/**
 * Backend `server/src/utils/validator.js` throws if `price`, `stock`, or `code`
 * are JSON numbers (`if (typeof price === "number") throw ...`).
 * Keep numeric fields serialized as strings in HTTP request bodies.
 */
export interface ProductPayload {
  name: string;
  description: string;
  code: string;
  photo: string;
  price: string;
  stock: string;
  category: string;
}

export interface User {
  _id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  photo: string;
  role?: 'admin' | 'user' | string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string | null;
  user: User;
}

export interface SessionUserResponse {
  auth: boolean;
  message: string;
  user: User;
}

export interface SignupPayload {
  name: string;
  username: string;
  email: string;
  phone: string;
  photo: string;
  address: string;
  password: string;
}

export interface CartItemEntry {
  _id: Product;
  count: number;
}

export interface Cart {
  _id?: string;
  user?: { _id: string };
  products: CartItemEntry[];
}

export interface OrderProductEntry {
  _id: Product;
  count: number;
}

export interface Order {
  _id: string;
  timeStamp: string;
  total: number;
  products: OrderProductEntry[];
}

export interface ChatMessage {
  _id?: string;
  from: string;
  body: string;
}

export type ThemeMode = 'light' | 'dark';

export type ToastSeverity = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  severity: ToastSeverity;
}
