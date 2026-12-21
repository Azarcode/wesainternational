import { deletePrivateDocument } from "@/lib/cloudflare-r2/r2";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "@/lib/validations/customer";
import type { ICustomer } from "@/models/Customer";
import {
  createCustomerRecord,
  deleteCustomerById,
  findCustomerById,
  findCustomerBySourceEnquiryId,
  findCustomersPaginated,
  findDuplicateCustomerByContact,
  updateCustomerById,
} from "@/repositories/customer.repository";
import {
  countDocumentsByCustomerIds,
  deleteDocumentsByCustomerId,
} from "@/repositories/document.repository";
import { findEnquiryById } from "@/repositories/enquiry.repository";
import type { PaginatedResult } from "@/types/api";
import type { CustomerDto } from "@/types/entities";

export function serializeCustomer(
  customer: ICustomer,
  documentCount?: number
): CustomerDto {
  return {
    id: customer._id.toString(),
    fullName: customer.fullName,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    sourceEnquiryId: customer.sourceEnquiryId
      ? customer.sourceEnquiryId.toString()
      : null,
    documentCount,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  };
}

export async function createCustomer(
  input: CreateCustomerInput
): Promise<CustomerDto> {
  const existing = await findDuplicateCustomerByContact(
    input.email,
    input.phone
  );
  if (existing) {
    throw new ConflictError(
      "A customer with this email address or phone number already exists"
    );
  }

  const created = await createCustomerRecord(input);
  return serializeCustomer(created, 0);
}

export async function listCustomers(params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<CustomerDto>> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));

  const { items, total } = await findCustomersPaginated({
    search: params.search,
    page,
    limit,
  });

  const countMap = await countDocumentsByCustomerIds(
    items.map((c) => c._id.toString())
  );

  return {
    items: items.map((customer) =>
      serializeCustomer(customer, countMap.get(customer._id.toString()) ?? 0)
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getCustomerById(id: string): Promise<CustomerDto> {
  const validId = objectIdSchema.parse(id);
  const customer = await findCustomerById(validId);
  if (!customer) {
    throw new NotFoundError("Customer not found");
  }
  const countMap = await countDocumentsByCustomerIds([validId]);
  return serializeCustomer(customer, countMap.get(validId) ?? 0);
}

export async function updateCustomer(
  id: string,
  input: UpdateCustomerInput
): Promise<CustomerDto> {
  const validId = objectIdSchema.parse(id);
  const updated = await updateCustomerById(validId, input);
  if (!updated) {
    throw new NotFoundError("Customer not found");
  }
  const countMap = await countDocumentsByCustomerIds([validId]);
  return serializeCustomer(updated, countMap.get(validId) ?? 0);
}

export async function deleteCustomer(id: string): Promise<void> {
  const validId = objectIdSchema.parse(id);
  const customer = await findCustomerById(validId);
  if (!customer) {
    throw new NotFoundError("Customer not found");
  }

  // Delete associated documents in MongoDB and R2 so no orphaned sensitive files remain.
  const docs = await deleteDocumentsByCustomerId(validId);
  await Promise.allSettled(
    docs.map((doc) => deletePrivateDocument(doc.objectKey))
  );

  await deleteCustomerById(validId);
}

export async function convertEnquiryToCustomer(
  enquiryId: string
): Promise<CustomerDto> {
  const validEnquiryId = objectIdSchema.parse(enquiryId);
  const enquiry = await findEnquiryById(validEnquiryId);
  if (!enquiry) {
    throw new NotFoundError("Enquiry not found");
  }

  const alreadyConverted =
    await findCustomerBySourceEnquiryId(validEnquiryId);
  if (alreadyConverted) {
    throw new ConflictError(
      "This enquiry has already been converted into a customer record"
    );
  }

  const matchingCustomer = await findDuplicateCustomerByContact(
    enquiry.email,
    enquiry.phone
  );
  if (matchingCustomer) {
    throw new ConflictError(
      `A customer record (${matchingCustomer.fullName}) with this email or phone number already exists`
    );
  }

  try {
    const created = await createCustomerRecord({
      fullName: enquiry.fullName,
      phone: enquiry.phone,
      email: enquiry.email,
      address: enquiry.address,
      sourceEnquiryId: enquiry._id.toString(),
    });
    return serializeCustomer(created, 0);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new ConflictError(
        "This enquiry has already been converted into a customer record"
      );
    }
    throw error;
  }
}
