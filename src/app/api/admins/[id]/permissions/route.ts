import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { updateStaffPermissionsSchema } from "@/lib/validations/admin";
import { updateStaffPermissions } from "@/services/admin.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireSuperAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const { permissions } = updateStaffPermissionsSchema.parse(body);

    const updated = await updateStaffPermissions(id, permissions, actor.id);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Staff permissions updated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
