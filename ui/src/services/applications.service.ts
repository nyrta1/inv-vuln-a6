import { api } from "./client";
import type { Application } from "@/types/api";
export const applicationsService = {
  create: () => api.post<Application>("/applications").then((r) => r.data),
  approve: (id: number) => api.post<Application>(`/applications/${id}/approve`).then((r) => r.data),
  reject: (id: number) => api.post<Application>(`/applications/${id}/reject`).then((r) => r.data),
};
