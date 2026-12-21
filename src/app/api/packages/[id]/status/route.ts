import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { togglePackageStatusSchema } from "@/lib/validations/package";
import { togglePackageStatus } from "@/services/package.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.PACKAGES);
    const { id } = await context.params;
    const body = await request.json();
    const { isActive } = togglePackageStatusSchema.parse(body);
    const updated = await togglePackageStatus(id, isActive);

    return NextResponse.json({
      success: true,
      data: updated,
      message: isActive ? "Package activated" : "Package deactivated",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
