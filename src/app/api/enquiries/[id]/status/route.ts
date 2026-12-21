import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { updateEnquiryStatusSchema } from "@/lib/validations/enquiry";
import { updateEnquiryStatus } from "@/services/enquiry.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);
    const { id } = await context.params;
    const body = await request.json();
    const { status } = updateEnquiryStatusSchema.parse(body);
    const updated = await updateEnquiryStatus(id, status);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Enquiry status updated",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
