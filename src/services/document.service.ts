import {
  buildPrivateDocumentKey,
  deletePrivateDocument,
  getPresignedDocumentDownloadUrl,
  uploadPrivateDocument,
} from "@/lib/cloudflare-r2/r2";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import {
  detectDocumentFileType,
  MAX_DOCUMENT_FILE_SIZE_BYTES,
  sanitizeDocumentFileName,
} from "@/lib/validations/document";
import type { ICustomerDocument } from "@/models/Document";
import { findCustomerById } from "@/repositories/customer.repository";
import {
  createDocumentRecord,
  deleteDocumentById,
  findDocumentById,
  findDocumentsByCustomerId,
  findDocumentsPaginated,
} from "@/repositories/document.repository";
import type { PaginatedResult } from "@/types/api";
import type { DocumentDto } from "@/types/entities";

const CONTENT_TYPE_BY_FILE_TYPE: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  "application/pdf": "application/pdf",
  "image/jpeg": "image/jpeg",
  "image/png": "image/png",
};

export function serializeDocument(doc: ICustomerDocument): DocumentDto {
  const populatedCustomer = doc.customerId as unknown as
    | { _id?: { toString(): string }; fullName?: string }
    | undefined;
  const populatedUploader = doc.uploadedBy as unknown as
    | { _id?: { toString(): string }; name?: string }
    | undefined;

  const customerIdStr =
    populatedCustomer &&
    typeof populatedCustomer === "object" &&
    "_id" in populatedCustomer &&
    populatedCustomer._id
      ? populatedCustomer._id.toString()
      : doc.customerId.toString();

  const uploaderIdStr =
    populatedUploader &&
    typeof populatedUploader === "object" &&
    "_id" in populatedUploader &&
    populatedUploader._id
      ? populatedUploader._id.toString()
      : doc.uploadedBy.toString();

  return {
    id: doc._id.toString(),
    customerId: customerIdStr,
    customerName:
      populatedCustomer && typeof populatedCustomer === "object"
        ? populatedCustomer.fullName
        : undefined,
    originalFileName: doc.originalFileName,
    objectKey: doc.objectKey,
    fileType: doc.fileType,
    fileSize: doc.fileSize,
    uploadedBy: uploaderIdStr,
    uploadedByName:
      populatedUploader && typeof populatedUploader === "object"
        ? populatedUploader.name
        : undefined,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function uploadCustomerDocument(params: {
  customerId: string;
  rawFileName: string;
  buffer: Buffer;
  uploadedBy: string;
}): Promise<DocumentDto> {
  const validCustomerId = objectIdSchema.parse(params.customerId);
  const validUploaderId = objectIdSchema.parse(params.uploadedBy);

  const customer = await findCustomerById(validCustomerId);
  if (!customer) {
    throw new NotFoundError("Customer not found");
  }

  if (params.buffer.length === 0) {
    throw new ValidationError("Uploaded file is empty");
  }

  if (params.buffer.length > MAX_DOCUMENT_FILE_SIZE_BYTES) {
    throw new ValidationError("File size exceeds the 10 MB maximum limit");
  }

  const detected = detectDocumentFileType(params.buffer);
  if (!detected) {
    throw new ValidationError(
      "Unsupported file format. Only PDF, JPG, JPEG, and PNG files are allowed."
    );
  }

  const sanitizedFileName = sanitizeDocumentFileName(
    params.rawFileName,
    detected.extension
  );
  const objectKey = buildPrivateDocumentKey(
    validCustomerId,
    detected.extension
  );

  await uploadPrivateDocument({
    key: objectKey,
    body: params.buffer,
    contentType: detected.mimeType,
    originalFileName: sanitizedFileName,
  });

  try {
    const created = await createDocumentRecord({
      customerId: validCustomerId,
      originalFileName: sanitizedFileName,
      objectKey,
      fileType: detected.extension.toUpperCase(),
      fileSize: params.buffer.length,
      uploadedBy: validUploaderId,
    });
    return serializeDocument(created);
  } catch (error) {
    await deletePrivateDocument(objectKey).catch(() => undefined);
    throw error;
  }
}

export async function listCustomerDocuments(
  customerId: string
): Promise<DocumentDto[]> {
  const validCustomerId = objectIdSchema.parse(customerId);
  const customer = await findCustomerById(validCustomerId);
  if (!customer) {
    throw new NotFoundError("Customer not found");
  }

  const docs = await findDocumentsByCustomerId(validCustomerId);
  return docs.map(serializeDocument);
}

export async function listAllDocuments(params: {
  customerId?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<DocumentDto>> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const validCustomerId = params.customerId
    ? objectIdSchema.parse(params.customerId)
    : undefined;

  const { items, total } = await findDocumentsPaginated({
    customerId: validCustomerId,
    search: params.search,
    page,
    limit,
  });

  return {
    items: items.map(serializeDocument),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function generateDocumentDownloadUrl(
  documentId: string,
  expectedCustomerId?: string
): Promise<{ url: string; fileName: string; expiresInSeconds: number }> {
  const validDocId = objectIdSchema.parse(documentId);
  const doc = await findDocumentById(validDocId);

  if (!doc) {
    throw new NotFoundError("Document not found");
  }

  if (
    expectedCustomerId &&
    doc.customerId.toString() !== objectIdSchema.parse(expectedCustomerId)
  ) {
    throw new NotFoundError("Document not found for this customer");
  }

  const contentType =
    CONTENT_TYPE_BY_FILE_TYPE[doc.fileType.toLowerCase()] ??
    "application/octet-stream";
  const expiresInSeconds = 120;

  const url = await getPresignedDocumentDownloadUrl({
    key: doc.objectKey,
    fileName: doc.originalFileName,
    contentType,
    expiresInSeconds,
  });

  return {
    url,
    fileName: doc.originalFileName,
    expiresInSeconds,
  };
}

export async function deleteCustomerDocument(
  documentId: string,
  expectedCustomerId?: string
): Promise<void> {
  const validDocId = objectIdSchema.parse(documentId);
  const doc = await findDocumentById(validDocId);

  if (!doc) {
    throw new NotFoundError("Document not found");
  }

  if (
    expectedCustomerId &&
    doc.customerId.toString() !== objectIdSchema.parse(expectedCustomerId)
  ) {
    throw new NotFoundError("Document not found for this customer");
  }

  await deletePrivateDocument(doc.objectKey);
  await deleteDocumentById(validDocId);
}
