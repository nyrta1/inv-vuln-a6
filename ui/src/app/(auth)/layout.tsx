"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden lg:flex relative flex-col justify-between bg-gradient-to-br from-primary via-primary to-primary/70 p-10 text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(0_0%_100%/0.15),transparent_50%)]" />
        <div className="relative flex items-center gap-2 text-lg font-semibold">
          <BookOpen className="h-5 w-5" /> EduManage
        </div>
        <motion.blockquote initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative space-y-3 text-lg">
          <p>"Run your entire institution — admissions, grading, and people — from a single calm interface."</p>
          <footer className="text-sm opacity-80">— Built for modern schools</footer>
        </motion.blockquote>
      </div>
      <div className="flex items-center justify-center p-6 lg:p-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          {children}
        </motion.div>
      </div>
    </div>
  );
}
