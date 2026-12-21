import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { listPackages } from "@/services/package.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const result = await listPackages({
      search: sp.get("search") ?? undefined,
      isActive: true,
      page: Number(sp.get("page") ?? 1) || 1,
      limit: Number(sp.get("limit") ?? 12) || 12,
    });

    const publicItems = result.items.map((pkg) => ({
      ...pkg,
      imageUrl: pkg.imageUrl.startsWith(`/api/packages/${pkg.id}/image`)
        ? pkg.imageUrl.replace(
            `/api/packages/${pkg.id}/image`,
            `/api/packages/public/${pkg.id}/image`
          )
        : pkg.imageUrl,
      imageObjectKey: "",
    }));

    return NextResponse.json({
      success: true,
      data: {
        items: publicItems,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
