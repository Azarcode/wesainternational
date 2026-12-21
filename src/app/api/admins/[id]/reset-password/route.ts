import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { resetStaffPasswordSchema } from "@/lib/validations/admin";
import { resetStaffPassword } from "@/services/admin.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const { password } = resetStaffPasswordSchema.parse(body);

    await resetStaffPassword(id, password);

    return NextResponse.json({
      success: true,
      data: { reset: true },
      message: "Staff password reset successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
