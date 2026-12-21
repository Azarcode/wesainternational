import { NextResponse, type NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { createStaffSchema } from "@/lib/validations/admin";
import {
  createStaffAccount,
  listStaffAccounts,
} from "@/services/admin.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin();
    const search = request.nextUrl.searchParams.get("search") ?? undefined;
    const staff = await listStaffAccounts(search);

    return NextResponse.json({
      success: true,
      data: { staff },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
    const body = await request.json();
    const parsed = createStaffSchema.parse(body);
    const staff = await createStaffAccount(parsed);

    return NextResponse.json(
      {
        success: true,
        data: staff,
        message: "Staff account created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
