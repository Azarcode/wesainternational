import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError, ValidationError } from "@/lib/errors";
import { packageFieldsSchema } from "@/lib/validations/package";
import { createPackage, listPackages } from "@/services/package.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireModulePermission(MODULES.PACKAGES);

    const sp = request.nextUrl.searchParams;
    const statusParam = sp.get("isActive");
    const isActive =
      statusParam === "true"
        ? true
        : statusParam === "false"
        ? false
        : undefined;

    const result = await listPackages({
      search: sp.get("search") ?? undefined,
      isActive,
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

export async function POST(request: Request) {
  try {
    await requireModulePermission(MODULES.PACKAGES);
    const formData = await request.formData();

    const imageEntry = formData.get("image");
    if (!(imageEntry instanceof File) || imageEntry.size === 0) {
      throw new ValidationError("Package image is required");
    }

    const parsed = packageFieldsSchema.parse({
      name: formData.get("name"),
      description: formData.get("description"),
      price: formData.get("price"),
      isActive: formData.get("isActive") !== "false",
    });

    const imageBuffer = Buffer.from(await imageEntry.arrayBuffer());
    const pkg = await createPackage({
      ...parsed,
      imageBuffer,
    });

    return NextResponse.json(
      {
        success: true,
        data: pkg,
        message: "Package created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
