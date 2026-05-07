import { jwtDecode } from "jwt-decode";
import type { UserRole } from "@/types/api";
export interface JwtPayload { sub?: string; user_id?: number; email?: string; role?: UserRole; exp?: number; }
export function decodeToken(token: string): JwtPayload | null {
  try { return jwtDecode<JwtPayload>(token); } catch { return null; }
}
export function isExpired(token: string): boolean {
  const p = decodeToken(token); if (!p?.exp) return true;
  return Date.now() >= p.exp * 1000;
}
