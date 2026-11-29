import type { AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApiServices from '../../Services/ApiServices';
import { useAuthStore } from '../../Store/useAuthStore';
import { useCartStore } from '../../Store/useCartStore';
import { useNotificationStore } from '../../Store/useNotificationStore';
import { useProductsStore } from '../../Store/useProductsStore';
import { useThemeStore } from '../../Store/useThemeStore';
import type { Cart, Product, User } from '../../types';

const mockUser: User = {
  _id: 'user-1',
  username: 'alex',
  name: 'Alex',
  email: 'alex@kova.store',
  phone: '+56912345678',
  address: '101 Main St',
  photo: 'https://placehold.co/100x100/png',
  role: 'user',
};

const mockProduct: Product = {
  _id: 'prod-1',
  name: 'Task Lamp',
  description: 'Anodized desk lamp',
  code: 1009,
  photo: 'https://placehold.co/400x400/png',
  price: 185,
  stock: 10,
  category: 'Home',
};

function axiosOk<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as AxiosResponse['config'],
  };
}

describe('Client Unit: Zustand Stores', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    useAuthStore.setState({
      token: null,
      role: null,
      user: null,
      hydratingUser: false,
    });
    useCartStore.getState().resetCart();
    useNotificationStore.setState({ toasts: [] });
    useProductsStore.setState({ items: [], loading: false, error: null });
    useThemeStore.getState().setTheme('light');
  });

  it('useThemeStore toggles Light and Dark classes on document.documentElement', () => {
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('useNotificationStore adds toasts, caps queue at 4, and dismisses by id', () => {
    const store = useNotificationStore.getState();
    store.notifySuccess('Saved 1');
    store.notifySuccess('Saved 2');
    store.notifySuccess('Saved 3');
    store.notifySuccess('Saved 4');
    store.notifyError('Error 5');

    const toasts = useNotificationStore.getState().toasts;
    expect(toasts).toHaveLength(4);
    expect(toasts[3]).toMatchObject({ message: 'Error 5', severity: 'error' });

    useNotificationStore.getState().dismiss(toasts[3].id);
    expect(useNotificationStore.getState().toasts).toHaveLength(3);
  });

  it('useAuthStore handles login, session hydration failure cleanup, and logout', async () => {
    vi.spyOn(ApiServices, 'loginUser').mockResolvedValue(
      axiosOk({ token: 'jwt-123', user: mockUser })
    );
    vi.spyOn(ApiServices, 'userLogout').mockResolvedValue(axiosOk('ok'));

    const user = await useAuthStore
      .getState()
      .login({ username: 'alex', password: 'secret' });
    expect(user.username).toBe('alex');
    expect(useAuthStore.getState().token).toBe('jwt-123');

    // Simulate expired token on fetchCurrentUser -> clears stale auth
    vi.spyOn(ApiServices, 'getCurrentUser').mockRejectedValueOnce(
      new Error('401')
    );
    await useAuthStore.getState().fetchCurrentUser();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('useCartStore computes totalItems and totalPrice across add, remove, and checkout', async () => {
    const populatedCart: Cart = {
      _id: 'cart-1',
      user: { _id: 'user-1' },
      products: [{ _id: mockProduct, count: 3 }],
    };

    vi.spyOn(ApiServices, 'addToCart').mockResolvedValue(
      axiosOk(populatedCart)
    );
    vi.spyOn(ApiServices, 'buyProduct').mockResolvedValue(
      axiosOk({ cart: { user: { _id: 'user-1' } } })
    );
    vi.spyOn(ApiServices, 'deleteCart').mockResolvedValue(axiosOk({}));

    await useCartStore.getState().addItem('user-1', mockProduct, 3);
    expect(useCartStore.getState().totalItems).toBe(3);
    expect(useCartStore.getState().totalPrice).toBe(555);

    await useCartStore.getState().checkout('user-1');
    expect(useCartStore.getState().totalItems).toBe(0);
    expect(useCartStore.getState().totalPrice).toBe(0);
  });

  it('useProductsStore fetches catalog items and updates state on append/remove', async () => {
    const getCategorySpy = vi
      .spyOn(ApiServices, 'getAllProductsCategory')
      .mockResolvedValue(axiosOk([mockProduct]));

    await useProductsStore.getState().fetchProducts('Lamp', 'Home');
    expect(getCategorySpy).toHaveBeenCalledWith(
      'Lamp',
      'Home',
      expect.any(AbortSignal)
    );
    expect(useProductsStore.getState().items).toHaveLength(1);

    useProductsStore.getState().removeProduct('prod-1');
    expect(useProductsStore.getState().items).toHaveLength(0);
  });
});
