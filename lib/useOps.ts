"use client";
import { useMemo } from "react";
import { authed } from "./api";
import { useStaff } from "@/store/auth";

export function useOps() {
  const token = useStaff((s) => s.token);
  const logout = useStaff((s) => s.logout);
  return useMemo(() => {
    const c = authed(token);
    c.interceptors.response.use(undefined, (e) => {
      if (e?.response?.status === 401) logout();
      return Promise.reject(e);
    });
    return c;
  }, [token, logout]);
}
