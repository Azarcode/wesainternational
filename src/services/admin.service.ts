import { hashPassword } from "@/lib/auth/password";
import { revokeAdminSessions, serializeAdmin } from "@/lib/auth/session";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import type { CreateStaffInput, UpdateStaffInput } from "@/lib/validations/admin";
import {
  createAdminRecord,
  findAdminByEmail,
  findAdminById,
  findStaffList,
  updateAdminById,
} from "@/repositories/admin.repository";
import type { AdminUserDto } from "@/types/entities";
import type { ModulePermission } from "@/types/permissions";

export async function createStaffAccount(
  input: CreateStaffInput
): Promise<AdminUserDto> {
  const existing = await findAdminByEmail(input.email);
  if (existing) {
    throw new ConflictError("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const created = await createAdminRecord({
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash,
    role: "STAFF", // Strictly enforce STAFF role; Super Admin cannot be created via API.
    permissions: Array.from(new Set(input.permissions)),
    isActive: input.isActive,
  });

  return serializeAdmin(created);
}

export async function listStaffAccounts(
  search?: string
): Promise<AdminUserDto[]> {
  const staff = await findStaffList(search);
  return staff.map(serializeAdmin);
}

export async function getStaffAccountById(id: string): Promise<AdminUserDto> {
  const validId = objectIdSchema.parse(id);
  const admin = await findAdminById(validId);
  if (!admin || admin.role !== "STAFF") {
    throw new NotFoundError("Staff account not found");
  }
  return serializeAdmin(admin);
}

export async function updateStaffAccount(
  id: string,
  input: UpdateStaffInput
): Promise<AdminUserDto> {
  const validId = objectIdSchema.parse(id);
  const target = await findAdminById(validId);
  if (!target || target.role !== "STAFF") {
    throw new NotFoundError("Staff account not found");
  }

  if (input.email && input.email !== target.email) {
    const conflict = await findAdminByEmail(input.email);
    if (conflict && conflict._id.toString() !== validId) {
      throw new ConflictError("Another account already uses this email");
    }
  }

  const updated = await updateAdminById(validId, input);
  if (!updated) {
    throw new NotFoundError("Staff account not found");
  }
  return serializeAdmin(updated);
}

export async function updateStaffPermissions(
  id: string,
  permissions: ModulePermission[],
  actorId: string
): Promise<AdminUserDto> {
  const validId = objectIdSchema.parse(id);
  if (validId === actorId) {
    throw new ForbiddenError("You cannot modify your own permissions");
  }

  const target = await findAdminById(validId);
  if (!target || target.role !== "STAFF") {
    throw new NotFoundError("Staff account not found");
  }

  const updated = await updateAdminById(validId, {
    permissions: Array.from(new Set(permissions)),
  });
  if (!updated) {
    throw new NotFoundError("Staff account not found");
  }
  return serializeAdmin(updated);
}

export async function toggleStaffStatus(
  id: string,
  isActive: boolean,
  actorId: string
): Promise<AdminUserDto> {
  const validId = objectIdSchema.parse(id);
  if (validId === actorId) {
    throw new ForbiddenError("You cannot deactivate your own account");
  }

  const target = await findAdminById(validId);
  if (!target || target.role !== "STAFF") {
    throw new NotFoundError("Staff account not found");
  }

  const updated = await updateAdminById(validId, { isActive });
  if (!updated) {
    throw new NotFoundError("Staff account not found");
  }

  if (!isActive) {
    await revokeAdminSessions(validId);
  }

  return serializeAdmin(updated);
}

export async function resetStaffPassword(
  id: string,
  newPassword: string
): Promise<void> {
  const validId = objectIdSchema.parse(id);
  const target = await findAdminById(validId);
  if (!target || target.role !== "STAFF") {
    throw new NotFoundError("Staff account not found");
  }

  const passwordHash = await hashPassword(newPassword);
  await updateAdminById(validId, { passwordHash });
  await revokeAdminSessions(validId);
}
