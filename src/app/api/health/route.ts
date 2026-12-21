import { NextResponse, connection } from "next/server";
import { getSystemHealth, type SystemHealthStatus } from "@/services/health.service";
import type { ApiResponse } from "@/types/api";

export async function GET(): Promise<
  NextResponse<ApiResponse<SystemHealthStatus>>
> {
  await connection();

  try {
    const health = await getSystemHealth();
    const statusCode = health.status === "ok" ? 200 : 503;

    return NextResponse.json(
      {
        success: true,
        data: health,
      },
      { status: statusCode }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to evaluate system health";

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "HEALTH_CHECK_FAILED",
          message,
        },
      },
      { status: 500 }
    );
  }
}
