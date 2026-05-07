"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import type { UserRole } from "@/types/api";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children, roles }: { children: ReactNode; roles?: UserRole[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, hydrated, user } = useAuthStore();

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (roles && user && !roles.includes(user.role)) router.replace("/forbidden");
  }, [hydrated, isAuthenticated, user, roles, router, pathname]);

  if (!hydrated || !isAuthenticated || (roles && user && !roles.includes(user.role))) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <>{children}</>;
}
