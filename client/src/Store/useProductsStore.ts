import axios from 'axios';
import { create } from 'zustand';
import ApiServices from '../Services/ApiServices';
import type { Product } from '../types';

interface ProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: (keyword?: string, category?: string) => Promise<void>;
  appendProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
}

let activeAbortController: AbortController | null = null;

export const useProductsStore = create<ProductsState>((set) => ({
  items: [],
  loading: false,
  error: null,

  fetchProducts: async (keyword = '', category = '') => {
    if (activeAbortController) {
      activeAbortController.abort();
    }
    const controller = new AbortController();
    activeAbortController = controller;

    set({ loading: true, error: null });

    try {
      const response = category
        ? await ApiServices.getAllProductsCategory(
            keyword,
            category,
            controller.signal
          )
        : await ApiServices.getAllProducts(keyword, controller.signal);

      if (controller.signal.aborted) return;

      const list = Array.isArray(response.data) ? response.data : [];
      set({ items: list, loading: false, error: null });
    } catch (err) {
      if (axios.isCancel(err) || controller.signal.aborted) {
        return;
      }
      set({
        items: [],
        loading: false,
        error: 'Unable to reach catalog server. Start the backend API to browse live inventory.',
      });
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  },

  appendProduct: (product) => {
    set((state) => ({
      items: [product, ...state.items],
    }));
  },

  removeProduct: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item._id !== id),
    }));
  },
}));
