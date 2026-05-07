import { api } from "./client";
import type { Grade, GradeCreate } from "@/types/api";
export const gradesService = {
  myGrades: (offset = 0, limit = 20) =>
    api.get<Grade[]>("/grades/me", { params: { offset, limit } }).then((r) => r.data),
  create: (data: GradeCreate) => api.post<Grade>("/grades", data).then((r) => r.data),
};
