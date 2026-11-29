import { create } from 'zustand';
import type { ToastItem, ToastSeverity } from '../types';

interface NotificationState {
  toasts: ToastItem[];
  notify: (message: string, severity?: ToastSeverity) => void;
  notifySuccess: (message: string) => void;
  notifyError: (message: string) => void;
  dismiss: (id: string) => void;
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export const useNotificationStore = create<NotificationState>((set, get) => ({
  toasts: [],
  notify: (message, severity = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, severity }],
    }));

    const timer = setTimeout(() => {
      get().dismiss(id);
    }, 4200);
    timers.set(id, timer);
  },
  notifySuccess: (message) => {
    get().notify(message, 'success');
  },
  notifyError: (message) => {
    get().notify(message, 'error');
  },
  dismiss: (id) => {
    const activeTimer = timers.get(id);
    if (activeTimer) {
      clearTimeout(activeTimer);
      timers.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));
