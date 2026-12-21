import path from "node:path";
import type { AllowedDocumentExtension } from "@/types/storage";

export const MAX_DOCUMENT_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_DOCUMENT_EXTENSIONS: AllowedDocumentExtension[] = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
];

export interface DetectedDocumentType {
  extension: "pdf" | "jpg" | "png";
  mimeType: "application/pdf" | "image/jpeg" | "image/png";
}

/**
 * Validates actual file magic bytes instead of trusting client-supplied MIME types or filenames.
 */
export function detectDocumentFileType(
  buffer: Buffer
): DetectedDocumentType | null {
  if (buffer.length < 8) {
    return null;
  }

  // PDF: "%PDF-" (25 50 44 46 2D)
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return {
      extension: "pdf",
      mimeType: "application/pdf",
    };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return {
      extension: "jpg",
      mimeType: "image/jpeg",
    };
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
    return {
      extension: "png",
      mimeType: "image/png",
    };
  }

  return null;
}

/**
 * Strips directory paths and unsafe characters from user-provided filenames for safe metadata display.
 */
export function sanitizeDocumentFileName(
  rawName: string,
  verifiedExtension: "pdf" | "jpg" | "png"
): string {
  const baseName = path.basename(rawName || "document");
  const strippedExt = baseName.replace(/\.[^.]+$/, "");
  const cleanStem = strippedExt
    .replace(/[^a-zA-Z0-9._\-\s]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  const safeStem = cleanStem || "document";
  return `${safeStem}.${verifiedExtension}`;
}
