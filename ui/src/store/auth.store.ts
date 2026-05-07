import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "@/types/api";
import { decodeToken } from "@/lib/jwt";
import { tokenStorage } from "@/lib/storage";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  setAuth: (access: string, refresh: string, user?: User) => void;
  setUser: (user: User) => void;
  clear: () => void;
  setHydrated: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      hydrated: false,
      setAuth: (access, refresh, user) => {
        tokenStorage.set(access, refresh);
        const payload = decodeToken(access);
        const u: User | null = user ?? (payload?.email && payload?.role && payload?.user_id
          ? { id: payload.user_id, email: payload.email, role: payload.role }
          : null);
        set({ user: u, isAuthenticated: true });
      },
      setUser: (user) => set({ user }),
      clear: () => { tokenStorage.clear(); set({ user: null, isAuthenticated: false }); },
      setHydrated: () => set({ hydrated: true }),
      hasRole: (...roles) => !!get().user && roles.includes(get().user!.role),
    }),
    {
      name: "ems-auth",
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    }
  )
);
