import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { packageFieldsSchema } from "@/lib/validations/package";
import {
  deletePackage,
  getPackageById,
  updatePackage,
} from "@/services/package.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.PACKAGES);
    const { id } = await context.params;
    const pkg = await getPackageById(id);

    return NextResponse.json({
      success: true,
      data: pkg,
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
    await requireModulePermission(MODULES.PACKAGES);
    const { id } = await context.params;
    const formData = await request.formData();

    const parsed = packageFieldsSchema.partial().parse({
      name: formData.get("name") ?? undefined,
      description: formData.get("description") ?? undefined,
      price:
        formData.get("price") !== null ? formData.get("price") : undefined,
      isActive:
        formData.get("isActive") !== null
          ? formData.get("isActive") !== "false"
          : undefined,
    });

    const imageEntry = formData.get("image");
    const imageBuffer =
      imageEntry instanceof File && imageEntry.size > 0
        ? Buffer.from(await imageEntry.arrayBuffer())
        : null;

    const updated = await updatePackage(id, {
      ...parsed,
      imageBuffer,
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Package updated successfully",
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
    await requireModulePermission(MODULES.PACKAGES);
    const { id } = await context.params;
    await deletePackage(id);

    return NextResponse.json({
      success: true,
      data: { deleted: true },
      message: "Package deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
