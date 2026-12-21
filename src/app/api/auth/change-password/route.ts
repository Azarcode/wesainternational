import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { changeOwnPasswordSchema } from "@/lib/validations/auth";
import { changeOwnPassword } from "@/services/auth.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const parsed = changeOwnPasswordSchema.parse(body);

    await changeOwnPassword(
      admin.id,
      parsed.currentPassword,
      parsed.newPassword
    );

    return NextResponse.json({
      success: true,
      data: { updated: true },
      message: "Password updated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
