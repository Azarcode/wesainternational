import { NextResponse } from "next/server";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import { findPackageById } from "@/repositories/package.repository";
import { getPackageImageBinary } from "@/services/package.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const pkg = await findPackageById(validId);

    if (!pkg || !pkg.isActive) {
      throw new NotFoundError("Package image not found");
    }

    const { bytes, contentType } = await getPackageImageBinary(validId);

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
