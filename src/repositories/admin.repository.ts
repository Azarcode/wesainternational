import { connectDB } from "@/lib/db/mongoose";
import { Admin, type IAdmin } from "@/models/Admin";
import type { AdminRole, ModulePermission } from "@/types/permissions";

export interface CreateAdminRecord {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: AdminRole;
  permissions: ModulePermission[];
  isActive: boolean;
}

export async function findAdminByEmail(email: string): Promise<IAdmin | null> {
  await connectDB();
  return Admin.findOne({ email: email.toLowerCase().trim() });
}

export async function findAdminById(id: string): Promise<IAdmin | null> {
  await connectDB();
  return Admin.findById(id);
}

export async function findStaffList(search?: string): Promise<IAdmin[]> {
  await connectDB();
  const query: Record<string, unknown> = { role: "STAFF" };
  if (search?.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  return Admin.find(query).sort({ createdAt: -1 });
}

export async function findAllAdmins(): Promise<IAdmin[]> {
  await connectDB();
  return Admin.find().sort({ role: 1, createdAt: -1 });
}

export async function createAdminRecord(
  data: CreateAdminRecord
): Promise<IAdmin> {
  await connectDB();
  return Admin.create(data);
}

export async function updateAdminById(
  id: string,
  updates: Partial<{
    name: string;
    email: string;
    phone: string | undefined;
    passwordHash: string;
    permissions: ModulePermission[];
    isActive: boolean;
  }>
): Promise<IAdmin | null> {
  await connectDB();

  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, 1> = {};

  for (const [key, value] of Object.entries(updates)) {
    if (key === "phone" && (value === undefined || value === "")) {
      unsetFields.phone = 1;
    } else if (value !== undefined) {
      setFields[key] = value;
    }
  }

  const updateOps: Record<string, unknown> = {};
  if (Object.keys(setFields).length > 0) updateOps.$set = setFields;
  if (Object.keys(unsetFields).length > 0) updateOps.$unset = unsetFields;

  return Admin.findByIdAndUpdate(id, updateOps, {
    new: true,
    runValidators: true,
  });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
