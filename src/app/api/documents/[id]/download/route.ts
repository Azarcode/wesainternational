import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { generateDocumentDownloadUrl } from "@/services/document.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.DOCUMENTS);
    const { id } = await context.params;
    const customerId =
      request.nextUrl.searchParams.get("customerId") ?? undefined;

    const download = await generateDocumentDownloadUrl(id, customerId);

    return NextResponse.json({
      success: true,
      data: download,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
