import { create } from 'zustand';
import ApiServices from '../Services/ApiServices';
import type { Cart, Product } from '../types';

interface CartState {
  cart: Cart | null;
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  mutating: boolean;
  fetchCart: (userId: string) => Promise<void>;
  addItem: (userId: string, product: Product, count: number) => Promise<void>;
  removeItem: (userId: string, productId: string) => Promise<void>;
  clearCart: (userId: string) => Promise<void>;
  checkout: (userId: string) => Promise<void>;
  resetCart: () => void;
}

const computeCartTotals = (
  cart: Cart | null
): { totalItems: number; totalPrice: number } => {
  const entries = cart?.products ?? [];
  let totalItems = 0;
  let totalPrice = 0;

  for (let i = 0; i < entries.length; i += 1) {
    const item = entries[i];
    if (item && item._id) {
      totalItems += item.count;
      totalPrice += item._id.price * item.count;
    }
  }

  return { totalItems, totalPrice };
};

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  totalItems: 0,
  totalPrice: 0,
  loading: false,
  mutating: false,

  fetchCart: async (userId) => {
    set({ loading: true });
    try {
      const response = await ApiServices.getCart(userId);
      const nextCart = response.data ?? null;
      const { totalItems, totalPrice } = computeCartTotals(nextCart);
      set({ cart: nextCart, totalItems, totalPrice });
    } catch {
      set({ cart: null, totalItems: 0, totalPrice: 0 });
    } finally {
      set({ loading: false });
    }
  },

  addItem: async (userId, product, count) => {
    set({ mutating: true });
    try {
      const response = await ApiServices.addToCart(userId, {
        ...product,
        count,
      });
      const nextCart = response.data;
      const { totalItems, totalPrice } = computeCartTotals(nextCart);
      set({ cart: nextCart, totalItems, totalPrice });
    } finally {
      set({ mutating: false });
    }
  },

  removeItem: async (userId, productId) => {
    set({ mutating: true });
    try {
      const response = await ApiServices.deleteProductFromCart(
        userId,
        productId
      );
      const nextCart = response.data;
      const { totalItems, totalPrice } = computeCartTotals(nextCart);
      set({ cart: nextCart, totalItems, totalPrice });
    } finally {
      set({ mutating: false });
    }
  },

  clearCart: async (userId) => {
    set({ mutating: true });
    try {
      await ApiServices.deleteCart(userId);
      set({ cart: null, totalItems: 0, totalPrice: 0 });
    } finally {
      set({ mutating: false });
    }
  },

  checkout: async (userId) => {
    set({ mutating: true });
    try {
      const response = await ApiServices.buyProduct(userId);
      const ownerId = response.data?.cart?.user?._id ?? userId;
      await get().clearCart(ownerId);
    } finally {
      set({ mutating: false });
    }
  },

  resetCart: () => {
    set({
      cart: null,
      totalItems: 0,
      totalPrice: 0,
      loading: false,
      mutating: false,
    });
  },
}));
