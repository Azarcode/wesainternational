import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { handleApiError, RateLimitError } from "@/lib/errors";
import { loginSchema } from "@/lib/validations/auth";
import { loginAdmin } from "@/services/auth.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipRate = checkRateLimit(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      throw new RateLimitError(
        `Too many login attempts. Please wait ${ipRate.retryAfterSeconds} seconds.`
      );
    }

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const emailRate = checkRateLimit(
      `login:email:${parsed.email}`,
      8,
      15 * 60 * 1000
    );
    if (!emailRate.allowed) {
      throw new RateLimitError(
        `Too many login attempts for this account. Please wait ${emailRate.retryAfterSeconds} seconds.`
      );
    }

    const admin = await loginAdmin(parsed.email, parsed.password);
    return NextResponse.json({
      success: true,
      data: { admin },
      message: "Signed in successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
