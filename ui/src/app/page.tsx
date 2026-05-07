"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { Loader2 } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { hydrated, isAuthenticated, user } = useAuthStore();
  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) router.replace("/login");
    else router.replace(user?.role === "APPLICANT" ? "/application" : "/dashboard");
  }, [hydrated, isAuthenticated, user, router]);
  return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
}
