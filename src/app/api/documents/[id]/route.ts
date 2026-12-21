import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { deleteCustomerDocument } from "@/services/document.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.DOCUMENTS);
    const { id } = await context.params;
    const customerId =
      request.nextUrl.searchParams.get("customerId") ?? undefined;

    await deleteCustomerDocument(id, customerId);

    return NextResponse.json({
      success: true,
      data: { deleted: true },
      message: "Document deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
