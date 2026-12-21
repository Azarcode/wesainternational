import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { listAllDocuments } from "@/services/document.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireModulePermission(MODULES.DOCUMENTS);

    const sp = request.nextUrl.searchParams;
    const result = await listAllDocuments({
      customerId: sp.get("customerId") ?? undefined,
      search: sp.get("search") ?? undefined,
      page: Number(sp.get("page") ?? 1) || 1,
      limit: Number(sp.get("limit") ?? 12) || 12,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
