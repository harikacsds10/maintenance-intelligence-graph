"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type UserRole = "director" | "manager" | null;

type RoleContextValue = {
  role: UserRole;
  propertyId: string | null;
  setRole: (role: UserRole, propertyId?: string | null) => void;
  clearRole: () => void;
  isDirector: boolean;
};

const RoleContext = createContext<RoleContextValue | null>(null);

const STORAGE_KEY = "mig-auth";

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(null);
  const [propertyId, setPropertyId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { role: UserRole; propertyId: string | null };
        setRoleState(parsed.role);
        setPropertyId(parsed.propertyId);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const setRole = useCallback((r: UserRole, prop?: string | null) => {
    setRoleState(r);
    const pid = r === "manager" ? prop ?? "PROP-002" : null;
    setPropertyId(pid);
    if (r) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ role: r, propertyId: pid }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const clearRole = useCallback(() => {
    setRole(null);
    setPropertyId(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      role,
      propertyId,
      setRole,
      clearRole,
      isDirector: role === "director",
    }),
    [role, propertyId, setRole, clearRole]
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
