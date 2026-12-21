import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { handleApiError, RateLimitError } from "@/lib/errors";
import { publicEnquirySchema } from "@/lib/validations/enquiry";
import { submitPublicEnquiry } from "@/services/enquiry.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:ip:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      throw new RateLimitError(
        `Too many submissions. Please try again in ${rate.retryAfterSeconds} seconds.`
      );
    }

    const body = await request.json();
    const parsed = publicEnquirySchema.parse(body);
    const enquiry = await submitPublicEnquiry(parsed);

    return NextResponse.json(
      {
        success: true,
        data: { id: enquiry.id, createdAt: enquiry.createdAt },
        message: "Your enquiry has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
