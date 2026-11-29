export const PRODUCT_CATEGORIES = [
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

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type UserRole = 'user' | 'admin';

export interface PublicUser {
  _id: string;
  username: string;
  email: string;
  name: string;
  address: string;
  phone: string;
  photo: string;
  role: UserRole;
}

export interface SerializedProduct {
  _id: string;
  name: string;
  description: string;
  code: number;
  photo: string;
  price: number;
  stock: number;
  category: ProductCategory | string;
  timeStamp: string;
}

export interface SerializedCartItem {
  _id: SerializedProduct;
  count: number;
}

export interface SerializedCart {
  _id: string;
  timeStamp: string;
  user: PublicUser;
  products: SerializedCartItem[];
}

export interface SerializedOrder {
  _id: string;
  timeStamp: string;
  user: PublicUser;
  total: number;
  products: SerializedCartItem[];
}

export interface SerializedMessage {
  _id: string;
  from: string;
  body: string;
  createdAt: string;
}

export interface SignupInput {
  username: string;
  email: string;
  name: string;
  address: string;
  phone: string;
  photo: string;
  password: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface ProductWriteInput {
  name: string;
  description: string;
  code: number;
  photo: string;
  price: number;
  stock: number;
  category: ProductCategory;
}

export interface ProductQueryFilters {
  keyword?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  strictMinPrice?: number;
  strictMaxPrice?: number;
}

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}
