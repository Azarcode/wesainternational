export type AllowedDocumentExtension = "pdf" | "jpg" | "jpeg" | "png";
export type AllowedPackageImageExtension = "jpg" | "png" | "webp";

export interface UploadPrivateDocumentInput {
  key: string;
  body: Buffer;
  contentType: string;
  originalFileName: string;
}

export interface UploadedPrivateDocumentResult {
  key: string;
  bucket: string;
  etag?: string;
}

export interface PresignedDownloadInput {
  key: string;
  fileName: string;
  contentType: string;
  expiresInSeconds?: number;
}

export interface UploadPackageImageInput {
  key: string;
  body: Buffer;
  contentType: string;
}

export interface UploadedPackageImageResult {
  key: string;
  bucket: string;
  etag?: string;
  publicUrl: string | null;
}
