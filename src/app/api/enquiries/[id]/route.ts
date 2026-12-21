import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { updateEnquirySchema } from "@/lib/validations/enquiry";
import {
  deleteEnquiry,
  getEnquiryById,
  updateEnquiry,
} from "@/services/enquiry.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);
    const { id } = await context.params;
    const enquiry = await getEnquiryById(id);

    return NextResponse.json({
      success: true,
      data: enquiry,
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
    await requireModulePermission(MODULES.ENQUIRIES);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateEnquirySchema.parse(body);
    const updated = await updateEnquiry(id, parsed);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Enquiry updated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);
    const { id } = await context.params;
    await deleteEnquiry(id);

    return NextResponse.json({
      success: true,
      data: { deleted: true },
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
