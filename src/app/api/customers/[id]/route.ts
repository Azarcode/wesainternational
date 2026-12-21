import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";
import { updateCustomerSchema } from "@/lib/validations/customer";
import {
  deleteCustomer,
  getCustomerById,
  updateCustomer,
} from "@/services/customer.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.CUSTOMERS);
    const { id } = await context.params;
    const customer = await getCustomerById(id);

    return NextResponse.json({
      success: true,
      data: customer,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.CUSTOMERS);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateCustomerSchema.parse(body);
    const updated = await updateCustomer(id, parsed);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Customer updated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.CUSTOMERS);
    const { id } = await context.params;
    await deleteCustomer(id);

    return NextResponse.json({
      success: true,
      data: { deleted: true },
      message: "Customer deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
