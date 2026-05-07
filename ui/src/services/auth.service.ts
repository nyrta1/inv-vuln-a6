import { api } from "./client";
import type { LoginRequest, RegisterRequest, TokenResponse, User, RefreshRequest } from "@/types/api";

export const authService = {
  login: (data: LoginRequest) => api.post<TokenResponse>("/login", data).then((r) => r.data),
  register: (data: RegisterRequest) => api.post<User>("/register", data).then((r) => r.data),
  refresh: (data: RefreshRequest) => api.post<TokenResponse>("/refresh", data).then((r) => r.data),
  logout: (refresh_token?: string) =>
    api.post("/logout", refresh_token ? { refresh_token } : null).then((r) => r.data),
};
