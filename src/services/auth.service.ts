import { verifyPassword, hashPassword } from "@/lib/auth/password";
import {
  createAdminSession,
  destroyCurrentSession,
  serializeAdmin,
} from "@/lib/auth/session";
import { ForbiddenError, UnauthorizedError, ValidationError } from "@/lib/errors";
import {
  findAdminByEmail,
  findAdminById,
  updateAdminById,
} from "@/repositories/admin.repository";
import type { AdminUserDto } from "@/types/entities";

export async function loginAdmin(
  email: string,
  password: string
): Promise<AdminUserDto> {
  const admin = await findAdminByEmail(email);

  if (!admin) {
    throw new UnauthorizedError("Invalid email or password");
  }

  if (!admin.isActive) {
    throw new ForbiddenError(
      "Your account has been deactivated. Contact the Super Admin."
    );
  }

  const isPasswordValid = await verifyPassword(password, admin.passwordHash);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  await createAdminSession(admin._id.toString());
  return serializeAdmin(admin);
}

export async function logoutAdmin(): Promise<void> {
  await destroyCurrentSession();
}

export async function changeOwnPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const admin = await findAdminById(adminId);
  if (!admin) {
    throw new UnauthorizedError("Account not found");
  }

  const isValid = await verifyPassword(currentPassword, admin.passwordHash);
  if (!isValid) {
    throw new ValidationError("Current password is incorrect");
  }

  const passwordHash = await hashPassword(newPassword);
  await updateAdminById(adminId, { passwordHash });
}
