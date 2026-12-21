"use client";

import { createContext, useContext, type ReactNode } from "react";
import { hasModulePermission, isSuperAdmin } from "@/lib/permissions";
import type { AdminUserDto } from "@/types/entities";
import type { ModulePermission } from "@/types/permissions";

interface AdminAuthContextValue {
  admin: AdminUserDto;
  isSuperAdmin: boolean;
  canAccessModule: (moduleKey: ModulePermission) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  admin,
  children,
}: {
  admin: AdminUserDto;
  children: ReactNode;
}) {
  const value: AdminAuthContextValue = {
    admin,
    isSuperAdmin: isSuperAdmin(admin),
    canAccessModule: (moduleKey: ModulePermission) =>
      hasModulePermission(admin, moduleKey),
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
