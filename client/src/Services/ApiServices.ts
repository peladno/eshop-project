import { client, clientAdmin, user } from './AxiosClient';
import type {
  Cart,
  LoginPayload,
  LoginResponse,
  Order,
  Product,
  ProductPayload,
  SessionUserResponse,
  SignupPayload,
} from '../types';

const getCurrentUser = () => {
  return user.get<SessionUserResponse>('/login/success');
};

const userLogout = () => {
  return user.get<string>('/logout/');
};

const loginUser = (data: LoginPayload) => {
  return user.post<LoginResponse>('/login/', data);
};

const signup = (data: SignupPayload) => {
  return user.post<{ success: boolean; message: string }>('/signup', data);
};

const getAllProducts = (keyword = '', signal?: AbortSignal) => {
  const encodedKeyword = encodeURIComponent(keyword);
  return client.get<Product[]>(`/products?keyword=${encodedKeyword}`, {
    signal,
  });
};

const getAllProductsCategory = (
  keyword = '',
  category = '',
  signal?: AbortSignal
) => {
  const encodedKeyword = encodeURIComponent(keyword);
  const encodedCategory = encodeURIComponent(category);
  return client.get<Product[]>(
    `/products?keyword=${encodedKeyword}&category=${encodedCategory}`,
    { signal }
  );
};

const getProductId = (id: string, signal?: AbortSignal) => {
  return client.get<Product>(`/products/${id}`, { signal });
};

const updateProducts = (id: string, data: ProductPayload) => {
  return clientAdmin.put(`/products/${id}`, data);
};

const deleteProduct = (id: string) => {
  return clientAdmin.delete(`/products/${id}`);
};

const saveProduct = (data: ProductPayload) => {
  return clientAdmin.post<Product>('/products/', data);
};

const addToCart = (
  userId: string,
  data: Product & { count: number }
) => {
  return user.post<Cart>(`/cart/${userId}/products/`, data);
};

const getCart = (userId: string) => {
  return user.get<Cart>(`/cart/${userId}/products/`);
};

const deleteCart = (userId: string) => {
  return user.delete(`/cart/${userId}/products`);
};

const deleteProductFromCart = (userId: string, productId: string) => {
  return user.delete<Cart>(`/cart/${userId}/products/${productId}`);
};

const buyProduct = (userId: string) => {
  return user.post<{ cart: { user: { _id: string } } }>(
    `/orders/${userId}/shop`
  );
};

const allOrders = (userId: string, signal?: AbortSignal) => {
  return user.get<Order[]>(`/orders/${userId}/allOrders`, { signal });
};

const ApiServices = {
  deleteProduct,
  updateProducts,
  getAllProducts,
  getProductId,
  getCurrentUser,
  saveProduct,
  userLogout,
  loginUser,
  addToCart,
  getCart,
  deleteCart,
  deleteProductFromCart,
  buyProduct,
  signup,
  allOrders,
  getAllProductsCategory,
};

export default ApiServices;
