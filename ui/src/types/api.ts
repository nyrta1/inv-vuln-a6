export type UserRole = "APPLICANT" | "STUDENT" | "TEACHER" | "ADMIN";
export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface User { id: number; email: string; role: UserRole; }
export interface TokenResponse { access_token: string; refresh_token: string; token_type?: string; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { email: string; password: string; }
export interface RefreshRequest { refresh_token: string; }
export interface Application { id: number; user_id: number; status: ApplicationStatus; }
export interface Grade { id: number; student_id: number; teacher_id: number; subject: string; grade: string; }
export interface GradeCreate { student_id: number; subject: string; grade: string; }
export interface ApiError { detail: string | Array<Record<string, unknown>>; }
