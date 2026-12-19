"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Staff = { id: string; name: string; email: string; role: string; phone?: string; onDuty?: boolean };

type StaffState = {
  token: string | null;
  user: Staff | null;
  soundOn: boolean;
  set: (token: string, user: Staff) => void;
  setUser: (user: Staff) => void;
  setSound: (on: boolean) => void;
  logout: () => void;
};

export const useStaff = create<StaffState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      soundOn: true,
      set: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      setSound: (soundOn) => set({ soundOn }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: "autosuite-staff" }
  )
);

// Owner tokens are remembered per Owner ID on this phone (90 days) = "remember this phone"
const KEY = "autosuite-owner-tokens";
export function getOwnerToken(ownerId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}");
    return all[ownerId.toUpperCase()] || null;
  } catch {
    return null;
  }
}
export function setOwnerToken(ownerIds: string[], token: string | null) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}");
    ownerIds.forEach((id) => {
      if (token) all[id.toUpperCase()] = token;
      else delete all[id.toUpperCase()];
    });
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
}
