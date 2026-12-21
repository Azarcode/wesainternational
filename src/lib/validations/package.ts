import { z } from "zod";

export const MAX_PACKAGE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const packageFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Package name must be at least 2 characters")
    .max(120, "Package name must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be 2000 characters or fewer"),
  price: z.coerce
    .number()
    .finite("Price must be a valid number")
    .min(0, "Price cannot be negative")
    .max(10000000, "Price exceeds allowed maximum"),
  isActive: z.boolean().optional().default(true),
});

export const togglePackageStatusSchema = z.object({
  isActive: z.boolean(),
});

export interface DetectedImageType {
  extension: "jpg" | "png" | "webp";
  mimeType: "image/jpeg" | "image/png" | "image/webp";
}

export function detectPackageImageType(
  buffer: Buffer
): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { extension: "png", mimeType: "image/png" };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { extension: "webp", mimeType: "image/webp" };
  }

  return null;
}

export type PackageFieldsInput = z.infer<typeof packageFieldsSchema>;
