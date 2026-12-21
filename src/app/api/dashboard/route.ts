import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { hasModulePermission } from "@/lib/permissions";
import { getDashboardStats } from "@/services/dashboard.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireAdmin();
    const stats = await getDashboardStats();

    if (!hasModulePermission(admin, MODULES.ENQUIRIES)) {
      stats.recentEnquiries = [];
    }

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
