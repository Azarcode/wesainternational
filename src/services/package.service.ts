import mongoose from "mongoose";
import {
  buildPackageImageKey,
  deletePackageImage,
  getPackageImageObject,
  uploadPackageImage,
} from "@/lib/cloudflare-r2/r2";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { objectIdSchema } from "@/lib/validations/common";
import {
  detectPackageImageType,
  type DetectedImageType,
  MAX_PACKAGE_IMAGE_SIZE_BYTES,
} from "@/lib/validations/package";
import type { IPackage } from "@/models/Package";
import {
  createPackageRecord,
  deletePackageById,
  findPackageById,
  findPackagesPaginated,
  updatePackageById,
} from "@/repositories/package.repository";
import type { PaginatedResult } from "@/types/api";
import type { PackageDto } from "@/types/entities";

export function serializePackage(pkg: IPackage): PackageDto {
  return {
    id: pkg._id.toString(),
    name: pkg.name,
    description: pkg.description,
    price: pkg.price,
    imageUrl: pkg.imageUrl,
    imageObjectKey: pkg.imageObjectKey ?? "",
    isActive: pkg.isActive,
    createdAt: pkg.createdAt.toISOString(),
    updatedAt: pkg.updatedAt.toISOString(),
  };
}

function validatePackageImageBuffer(buffer: Buffer): DetectedImageType {
  if (buffer.length === 0) {
    throw new ValidationError("Package image file is empty");
  }
  if (buffer.length > MAX_PACKAGE_IMAGE_SIZE_BYTES) {
    throw new ValidationError("Package image must be 5 MB or smaller");
  }
  const detected = detectPackageImageType(buffer);
  if (!detected) {
    throw new ValidationError(
      "Unsupported image format. Only JPG, PNG, and WebP images are allowed."
    );
  }
  return detected;
}

export async function createPackage(params: {
  name: string;
  description: string;
  price: number;
  isActive: boolean;
  imageBuffer: Buffer;
}): Promise<PackageDto> {
  const detected = validatePackageImageBuffer(params.imageBuffer);
  const packageId = new mongoose.Types.ObjectId();
  const objectKey = buildPackageImageKey(detected.extension);

  const uploaded = await uploadPackageImage({
    key: objectKey,
    body: params.imageBuffer,
    contentType: detected.mimeType,
  });

  const imageUrl =
    uploaded.publicUrl ?? `/api/packages/${packageId.toString()}/image`;

  try {
    const created = await createPackageRecord({
      _id: packageId,
      name: params.name,
      description: params.description,
      price: params.price,
      imageUrl,
      imageObjectKey: uploaded.key,
      isActive: params.isActive,
    });
    return serializePackage(created);
  } catch (error) {
    await deletePackageImage(uploaded.key).catch(() => undefined);
    throw error;
  }
}

export async function listPackages(params: {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<PackageDto>> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 12));

  const { items, total } = await findPackagesPaginated({
    search: params.search,
    isActive: params.isActive,
    page,
    limit,
  });

  return {
    items: items.map(serializePackage),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPackageById(id: string): Promise<PackageDto> {
  const validId = objectIdSchema.parse(id);
  const pkg = await findPackageById(validId);
  if (!pkg) {
    throw new NotFoundError("Package not found");
  }
  return serializePackage(pkg);
}

export async function getPackageImageBinary(id: string): Promise<{
  bytes: Uint8Array;
  contentType: string;
}> {
  const validId = objectIdSchema.parse(id);
  const pkg = await findPackageById(validId);
  if (
    !pkg ||
    !pkg.imageObjectKey ||
    !pkg.imageObjectKey.startsWith("packages/")
  ) {
    throw new NotFoundError("Package image not found");
  }

  return getPackageImageObject(pkg.imageObjectKey);
}

export async function updatePackage(
  id: string,
  params: {
    name?: string;
    description?: string;
    price?: number;
    isActive?: boolean;
    imageBuffer?: Buffer | null;
  }
): Promise<PackageDto> {
  const validId = objectIdSchema.parse(id);
  const existing = await findPackageById(validId);
  if (!existing) {
    throw new NotFoundError("Package not found");
  }

  let newImageUrl: string | undefined;
  let newObjectKey: string | undefined;
  const oldObjectKey = existing.imageObjectKey;

  if (params.imageBuffer) {
    const detected = validatePackageImageBuffer(params.imageBuffer);
    const objectKey = buildPackageImageKey(detected.extension);
    const uploaded = await uploadPackageImage({
      key: objectKey,
      body: params.imageBuffer,
      contentType: detected.mimeType,
    });
    newObjectKey = uploaded.key;
    newImageUrl =
      uploaded.publicUrl ?? `/api/packages/${validId}/image?v=${Date.now()}`;
  }

  try {
    const updated = await updatePackageById(validId, {
      ...(params.name !== undefined ? { name: params.name } : {}),
      ...(params.description !== undefined
        ? { description: params.description }
        : {}),
      ...(params.price !== undefined ? { price: params.price } : {}),
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(newImageUrl ? { imageUrl: newImageUrl } : {}),
      ...(newObjectKey ? { imageObjectKey: newObjectKey } : {}),
    });

    if (!updated) {
      throw new NotFoundError("Package not found");
    }

    if (newObjectKey && oldObjectKey && oldObjectKey !== newObjectKey) {
      await deletePackageImage(oldObjectKey).catch(() => undefined);
    }

    return serializePackage(updated);
  } catch (error) {
    if (newObjectKey) {
      await deletePackageImage(newObjectKey).catch(() => undefined);
    }
    throw error;
  }
}

export async function togglePackageStatus(
  id: string,
  isActive: boolean
): Promise<PackageDto> {
  const validId = objectIdSchema.parse(id);
  const updated = await updatePackageById(validId, { isActive });
  if (!updated) {
    throw new NotFoundError("Package not found");
  }
  return serializePackage(updated);
}

export async function deletePackage(id: string): Promise<void> {
  const validId = objectIdSchema.parse(id);
  const deleted = await deletePackageById(validId);
  if (!deleted) {
    throw new NotFoundError("Package not found");
  }
  if (deleted.imageObjectKey) {
    await deletePackageImage(deleted.imageObjectKey).catch(() => undefined);
  }
}
