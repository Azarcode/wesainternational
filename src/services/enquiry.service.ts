import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import type {
  CreateEnquiryInput,
  PublicEnquiryInput,
  UpdateEnquiryInput,
} from "@/lib/validations/enquiry";
import type { IEnquiry } from "@/models/Enquiry";
import { findCustomersBySourceEnquiryIds, findCustomerBySourceEnquiryId } from "@/repositories/customer.repository";
import {
  createEnquiryRecord,
  deleteEnquiryById,
  findEnquiriesPaginated,
  findEnquiryById,
  findRecentDuplicateEnquiry,
  updateEnquiryById,
} from "@/repositories/enquiry.repository";
import type { PaginatedResult } from "@/types/api";
import type { EnquiryDto, EnquiryStatus } from "@/types/entities";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MIN_FORM_FILL_MS = 1200; // Basic bot-timing guard

export function serializeEnquiry(
  enquiry: IEnquiry,
  convertedCustomerId?: string | null
): EnquiryDto {
  return {
    id: enquiry._id.toString(),
    fullName: enquiry.fullName,
    phone: enquiry.phone,
    email: enquiry.email,
    address: enquiry.address,
    message: enquiry.message,
    status: enquiry.status,
    internalNotes: enquiry.internalNotes,
    convertedCustomerId: convertedCustomerId ?? null,
    createdAt: enquiry.createdAt.toISOString(),
    updatedAt: enquiry.updatedAt.toISOString(),
  };
}

export async function submitPublicEnquiry(
  input: PublicEnquiryInput
): Promise<EnquiryDto> {
  if (input.website && input.website.length > 0) {
    throw new ValidationError("Invalid enquiry submission");
  }

  if (
    typeof input.submittedAtToken === "number" &&
    Date.now() - input.submittedAtToken < MIN_FORM_FILL_MS
  ) {
    throw new ValidationError(
      "Submission was too fast. Please review your details and try again."
    );
  }

  const since = new Date(Date.now() - DUPLICATE_WINDOW_MS);
  const existing = await findRecentDuplicateEnquiry(
    input.email,
    input.phone,
    since
  );

  if (existing) {
    throw new ConflictError(
      "An enquiry with this email or phone number was already submitted recently. Our team will reach out shortly."
    );
  }

  const created = await createEnquiryRecord({
    fullName: input.fullName,
    phone: input.phone,
    email: input.email,
    address: input.address,
    message: input.message,
    status: "Pending",
    internalNotes: "",
  });

  return serializeEnquiry(created);
}

export async function createEnquiry(
  input: CreateEnquiryInput
): Promise<EnquiryDto> {
  const created = await createEnquiryRecord(input);
  return serializeEnquiry(created);
}

export async function listEnquiries(params: {
  search?: string;
  status?: EnquiryStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<EnquiryDto>> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));

  let parsedFrom: Date | undefined;
  let parsedTo: Date | undefined;

  if (params.dateFrom) {
    const d = new Date(params.dateFrom);
    if (!Number.isNaN(d.getTime())) {
      d.setUTCHours(0, 0, 0, 0);
      parsedFrom = d;
    }
  }

  if (params.dateTo) {
    const d = new Date(params.dateTo);
    if (!Number.isNaN(d.getTime())) {
      d.setUTCHours(23, 59, 59, 999);
      parsedTo = d;
    }
  }

  const { items, total } = await findEnquiriesPaginated({
    search: params.search,
    status: params.status,
    dateFrom: parsedFrom,
    dateTo: parsedTo,
    page,
    limit,
  });

  const conversionMap = await findCustomersBySourceEnquiryIds(
    items.map((item) => item._id.toString())
  );

  return {
    items: items.map((item) =>
      serializeEnquiry(item, conversionMap.get(item._id.toString()) ?? null)
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getEnquiryById(id: string): Promise<EnquiryDto> {
  const validId = objectIdSchema.parse(id);
  const enquiry = await findEnquiryById(validId);
  if (!enquiry) {
    throw new NotFoundError("Enquiry not found");
  }
  const linkedCustomer = await findCustomerBySourceEnquiryId(validId);
  return serializeEnquiry(enquiry, linkedCustomer?._id.toString() ?? null);
}

export async function updateEnquiry(
  id: string,
  input: UpdateEnquiryInput
): Promise<EnquiryDto> {
  const validId = objectIdSchema.parse(id);
  const updated = await updateEnquiryById(validId, input);
  if (!updated) {
    throw new NotFoundError("Enquiry not found");
  }
  const linkedCustomer = await findCustomerBySourceEnquiryId(validId);
  return serializeEnquiry(updated, linkedCustomer?._id.toString() ?? null);
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<EnquiryDto> {
  const validId = objectIdSchema.parse(id);
  const updated = await updateEnquiryById(validId, { status });
  if (!updated) {
    throw new NotFoundError("Enquiry not found");
  }
  const linkedCustomer = await findCustomerBySourceEnquiryId(validId);
  return serializeEnquiry(updated, linkedCustomer?._id.toString() ?? null);
}

export async function deleteEnquiry(id: string): Promise<void> {
  const validId = objectIdSchema.parse(id);
  const deleted = await deleteEnquiryById(validId);
  if (!deleted) {
    throw new NotFoundError("Enquiry not found");
  }
}
