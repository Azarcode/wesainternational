import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireAdmin();
    return NextResponse.json({
      success: true,
      data: { admin },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
