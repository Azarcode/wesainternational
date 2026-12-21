import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { toggleStaffStatusSchema } from "@/lib/validations/admin";
import { toggleStaffStatus } from "@/services/admin.service";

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
    const { isActive } = toggleStaffStatusSchema.parse(body);

    const updated = await toggleStaffStatus(id, isActive, actor.id);

    return NextResponse.json({
      success: true,
      data: updated,
      message: isActive
        ? "Staff account activated"
        : "Staff account deactivated",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
