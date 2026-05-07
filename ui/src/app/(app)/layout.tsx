"use client";
import type { ReactNode } from "react";
import { AuthGuard } from "@/providers/auth-guard";
import { AppShell } from "@/components/layout/app-shell";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard roles={["STUDENT", "TEACHER", "ADMIN"]}>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
