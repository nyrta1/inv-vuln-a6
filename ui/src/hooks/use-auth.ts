"use client";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { tokenStorage } from "@/lib/storage";
import { extractError } from "@/services/client";
import { toast } from "sonner";
import type { LoginRequest, RegisterRequest, UserRole } from "@/types/api";

const dashboardFor = (role: UserRole) => {
  switch (role) {
    case "ADMIN": return "/dashboard";
    case "TEACHER": return "/dashboard";
    case "STUDENT": return "/dashboard";
    case "APPLICANT": return "/application";
  }
};

export function useLogin() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (data) => {
      setAuth(data.access_token, data.refresh_token);
      const role = useAuthStore.getState().user?.role;
      toast.success("Welcome back");
      router.push(role ? dashboardFor(role) : "/dashboard");
    },
    onError: (e) => toast.error(extractError(e)),
  });
}

export function useRegister() {
  const router = useRouter();
  return useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: () => { toast.success("Account created. Please log in."); router.push("/login"); },
    onError: (e) => toast.error(extractError(e)),
  });
}

export function useLogout() {
  const router = useRouter();
  const clear = useAuthStore((s) => s.clear);
  return useMutation({
    mutationFn: async () => {
      const refresh = tokenStorage.getRefresh() ?? undefined;
      try { await authService.logout(refresh); } catch {}
    },
    onSettled: () => { clear(); router.push("/login"); },
  });
}
