import { useAuthStore } from '../Store/useAuthStore';

export function isAdmin(): boolean {
  return useAuthStore.getState().role === 'admin';
}

export function useIsAdmin(): boolean {
  return useAuthStore((state) => state.role === 'admin');
}

export default isAdmin;
