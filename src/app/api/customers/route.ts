import { NextResponse, type NextRequest } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { createCustomerSchema } from "@/lib/validations/customer";
import { createCustomer, listCustomers } from "@/services/customer.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireModulePermission(MODULES.CUSTOMERS);

    const sp = request.nextUrl.searchParams;
    const result = await listCustomers({
      search: sp.get("search") ?? undefined,
      page: Number(sp.get("page") ?? 1) || 1,
      limit: Number(sp.get("limit") ?? 10) || 10,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireModulePermission(MODULES.CUSTOMERS);
    const body = await request.json();
    const parsed = createCustomerSchema.parse(body);
    const customer = await createCustomer(parsed);

    return NextResponse.json(
      {
        success: true,
        data: customer,
        message: "Customer created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
