import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { updateStaffSchema } from "@/lib/validations/admin";
import {
  getStaffAccountById,
  updateStaffAccount,
} from "@/services/admin.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const { id } = await context.params;
    const staff = await getStaffAccountById(id);

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateStaffSchema.parse(body);
    const updated = await updateStaffAccount(id, parsed);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Staff account updated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
