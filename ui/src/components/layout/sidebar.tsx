"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, FileText, GraduationCap, User, Users, ClipboardCheck,
  PlusCircle, ListChecks, Activity, BookOpen,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/api";

interface NavItem { label: string; href: string; icon: React.ComponentType<{ className?: string }>; roles: UserRole[]; }

const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["STUDENT", "TEACHER", "ADMIN"] },
  { label: "My Application", href: "/application", icon: FileText, roles: ["APPLICANT"] },
  { label: "Status", href: "/application-status", icon: ClipboardCheck, roles: ["APPLICANT"] },
  { label: "My Grades", href: "/grades", icon: GraduationCap, roles: ["STUDENT"] },
  { label: "Profile", href: "/profile", icon: User, roles: ["STUDENT"] },
  { label: "Create Grade", href: "/grades/new", icon: PlusCircle, roles: ["TEACHER"] },
  { label: "Manage Grades", href: "/grades/manage", icon: ListChecks, roles: ["TEACHER"] },
  { label: "Applications", href: "/applications", icon: ClipboardCheck, roles: ["ADMIN"] },
  { label: "Users", href: "/users", icon: Users, roles: ["ADMIN"] },
  { label: "Audit", href: "/audit", icon: Activity, roles: ["ADMIN"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const role = useAuthStore((s) => s.user?.role);
  if (!role) return null;
  const items = NAV.filter((n) => n.roles.includes(role));

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col border-r bg-card sticky top-0">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BookOpen className="h-4 w-4" />
        </div>
        <span className="text-base font-semibold tracking-tight">EduManage</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}>
              {active && <motion.div layoutId="active-nav" className="absolute inset-0 rounded-md bg-primary/10" transition={{ type: "spring", duration: 0.4 }} />}
              <Icon className="relative h-4 w-4" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-4 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">{role}</p>
        <p>Education Management v1.0</p>
      </div>
    </aside>
  );
}
