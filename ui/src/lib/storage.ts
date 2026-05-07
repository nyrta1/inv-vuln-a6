const ACCESS = "ems_access_token";
const REFRESH = "ems_refresh_token";
export const tokenStorage = {
  getAccess: () => (typeof window === "undefined" ? null : localStorage.getItem(ACCESS)),
  getRefresh: () => (typeof window === "undefined" ? null : localStorage.getItem(REFRESH)),
  set: (access: string, refresh: string) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS, access);
    localStorage.setItem(REFRESH, refresh);
  },
  clear: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS); localStorage.removeItem(REFRESH);
  },
};
