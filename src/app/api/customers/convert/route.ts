import { NextResponse } from "next/server";
import { z } from "zod";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import { convertEnquiryToCustomer } from "@/services/customer.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const convertSchema = z.object({
  enquiryId: objectIdSchema,
});

export async function POST(request: Request) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);
    await requireModulePermission(MODULES.CUSTOMERS);

    const body = await request.json();
    const { enquiryId } = convertSchema.parse(body);
    const customer = await convertEnquiryToCustomer(enquiryId);

    return NextResponse.json(
      {
        success: true,
        data: customer,
        message: "Enquiry converted to customer successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
