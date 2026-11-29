import { useAuthStore } from '../Store/useAuthStore';

export function hasJWT(): boolean {
  return Boolean(useAuthStore.getState().token);
}

export function useIsAuthenticated(): boolean {
  return useAuthStore((state) => Boolean(state.token));
}

export default hasJWT;
