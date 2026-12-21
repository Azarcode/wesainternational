import {
  ALL_MODULES,
  type AdminRole,
  type ModulePermission,
} from "@/types/permissions";

export interface PermissionSubject {
  role: AdminRole;
  permissions: string[];
}

export function isSuperAdmin(
  subject: PermissionSubject | null | undefined
): boolean {
  return subject?.role === "SUPER_ADMIN";
}

export function normalizeModulePermissions(
  permissions: string[] | undefined | null
): ModulePermission[] {
  if (!permissions || permissions.length === 0) return [];
  const validSet = new Set<string>(ALL_MODULES);
  const normalized = new Set<ModulePermission>();

  for (const entry of permissions) {
    const base = entry.split(":")[0]?.trim().toLowerCase();
    if (base && validSet.has(base)) {
      normalized.add(base as ModulePermission);
    }
  }

  return Array.from(normalized);
}

export function getEffectiveModules(
  subject: PermissionSubject | null | undefined
): ModulePermission[] {
  if (!subject) return [];
  if (subject.role === "SUPER_ADMIN") {
    return [...ALL_MODULES];
  }
  return normalizeModulePermissions(subject.permissions);
}

export function hasModulePermission(
  subject: PermissionSubject | null | undefined,
  moduleKey: ModulePermission
): boolean {
  if (!subject) return false;
  if (subject.role === "SUPER_ADMIN") return true;
  return normalizeModulePermissions(subject.permissions).includes(moduleKey);
}
