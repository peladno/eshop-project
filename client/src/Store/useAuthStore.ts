import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import ApiServices from '../Services/ApiServices';
import { registerAuthTokenGetter } from '../Services/AxiosClient';
import type { LoginPayload, User } from '../types';

interface AuthState {
  token: string | null;
  role: string | null;
  user: User | null;
  hydratingUser: boolean;
  login: (credentials: LoginPayload) => Promise<User>;
  fetchCurrentUser: () => Promise<void>;
  logout: () => Promise<void>;
}

let inFlightSessionPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      role: null,
      user: null,
      hydratingUser: false,

      login: async (credentials) => {
        const response = await ApiServices.loginUser(credentials);
        const { token, user } = response.data;
        if (!token || !user) {
          throw new Error('Invalid authentication response');
        }
        set({
          token,
          role: user.role ?? 'user',
          user,
        });
        return user;
      },

      fetchCurrentUser: async () => {
        const currentToken = get().token;
        if (!currentToken) return;
        if (inFlightSessionPromise) return inFlightSessionPromise;

        set({ hydratingUser: true });
        inFlightSessionPromise = ApiServices.getCurrentUser()
          .then((res) => {
            if (res.data?.user) {
              set({
                user: res.data.user,
                role: res.data.user.role ?? get().role,
              });
            }
          })
          .catch(() => {
            // If token expired or session invalidated, clear stale auth cleanly
            set({ token: null, role: null, user: null });
          })
          .finally(() => {
            inFlightSessionPromise = null;
            set({ hydratingUser: false });
          });

        return inFlightSessionPromise;
      },

      logout: async () => {
        try {
          await ApiServices.userLogout();
        } catch {
          // Clear client session even if server cookie already expired
        } finally {
          set({ token: null, role: null, user: null });
        }
      },
    }),
    {
      name: 'kova-auth:v1',
      version: 1,
      partialize: (state) => ({
        token: state.token,
        role: state.role,
        user: state.user,
      }),
    }
  )
);

registerAuthTokenGetter(() => useAuthStore.getState().token);
