import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { createEnquirySchema } from "@/lib/validations/enquiry";
import { createEnquiry, listEnquiries } from "@/services/enquiry.service";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/entities";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);

    const sp = request.nextUrl.searchParams;
    const rawStatus = sp.get("status")?.trim();
    const status = ENQUIRY_STATUSES.includes(rawStatus as EnquiryStatus)
      ? (rawStatus as EnquiryStatus)
      : undefined;

    const result = await listEnquiries({
      search: sp.get("search") ?? undefined,
      status,
      dateFrom: sp.get("dateFrom") ?? undefined,
      dateTo: sp.get("dateTo") ?? undefined,
      page: Number(sp.get("page") ?? 1) || 1,
      limit: Number(sp.get("limit") ?? 10) || 10,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireModulePermission(MODULES.ENQUIRIES);
    const body = await request.json();
    const parsed = createEnquirySchema.parse(body);
    const enquiry = await createEnquiry(parsed);

    return NextResponse.json(
      {
        success: true,
        data: enquiry,
        message: "Enquiry created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
