import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/errors";
import { logoutAdmin } from "@/services/auth.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await logoutAdmin();
    return NextResponse.json({
      success: true,
      data: { loggedOut: true },
      message: "Signed out successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
