import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { getAuthConfig } from "@/config/env";
import { connectDB } from "@/lib/db/mongoose";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import {
  hasModulePermission,
  normalizeModulePermissions,
} from "@/lib/permissions";
import { Admin, type IAdmin } from "@/models/Admin";
import { Session } from "@/models/Session";
import type { AdminUserDto } from "@/types/entities";
import type { ModulePermission } from "@/types/permissions";

import { SESSION_COOKIE_NAME } from "./constants";

export { SESSION_COOKIE_NAME };
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function signSessionToken(rawToken: string): string {
  const { secret } = getAuthConfig();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");
  return `${rawToken}.${signature}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return null;

  const { secret } = getAuthConfig();
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  return rawToken;
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function serializeAdmin(admin: IAdmin): AdminUserDto {
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    phone:
      admin.role === "SUPER_ADMIN"
        ? null
        : admin.phone?.trim()
        ? admin.phone.trim()
        : null,
    role: admin.role,
    permissions: normalizeModulePermissions(admin.permissions),
    isActive: admin.isActive,
    createdAt: admin.createdAt.toISOString(),
    updatedAt: admin.updatedAt.toISOString(),
  };
}

export async function createAdminSession(adminId: string): Promise<void> {
  await connectDB();

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const hdrs = await headers();
  const userAgent = hdrs.get("user-agent")?.slice(0, 500) ?? undefined;
  const ipAddress =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    hdrs.get("x-real-ip")?.trim() ??
    undefined;

  await Session.create({
    adminId,
    tokenHash,
    expiresAt,
    userAgent,
    ipAddress,
  });

  const signedCookie = signSessionToken(rawToken);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawCookie) {
    try {
      const rawToken = verifySignedToken(rawCookie);
      if (rawToken) {
        await connectDB();
        await Session.deleteOne({ tokenHash: hashToken(rawToken) });
      }
    } catch {
      // Always clear the cookie even if token verification or DB cleanup fails.
    }
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeAdminSessions(adminId: string): Promise<void> {
  await connectDB();
  await Session.deleteMany({ adminId });
}

export async function getCurrentAdmin(): Promise<AdminUserDto | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) return null;

  let rawToken: string | null = null;
  try {
    rawToken = verifySignedToken(rawCookie);
  } catch {
    return null;
  }

  if (!rawToken) return null;

  await connectDB();
  const session = await Session.findOne({
    tokenHash: hashToken(rawToken),
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  const admin = await Admin.findById(session.adminId);
  if (!admin || !admin.isActive) {
    return null;
  }

  return serializeAdmin(admin);
}

export async function requireAdmin(): Promise<AdminUserDto> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new UnauthorizedError("Authentication required");
  }
  return admin;
}

export async function requireSuperAdmin(): Promise<AdminUserDto> {
  const admin = await requireAdmin();
  if (admin.role !== "SUPER_ADMIN") {
    throw new ForbiddenError("Super Admin access required");
  }
  return admin;
}

export async function requireModulePermission(
  moduleKey: ModulePermission
): Promise<AdminUserDto> {
  const admin = await requireAdmin();
  if (!hasModulePermission(admin, moduleKey)) {
    throw new ForbiddenError("You do not have access to this module");
  }
  return admin;
}
