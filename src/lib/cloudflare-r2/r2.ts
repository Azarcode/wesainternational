import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getR2Config, isR2Configured } from "@/config/env";
import { AppError } from "@/lib/errors";
import type {
  AllowedPackageImageExtension,
  PresignedDownloadInput,
  UploadedPackageImageResult,
  UploadedPrivateDocumentResult,
  UploadPackageImageInput,
  UploadPrivateDocumentInput,
} from "@/types/storage";

const DEFAULT_DOWNLOAD_TTL_SECONDS = 120; // 2-minute short-lived download URL

const globalForR2 = globalThis as typeof globalThis & {
  _r2Client?: S3Client;
  _r2Signature?: string;
};

function assertR2Configured(): void {
  if (!isR2Configured()) {
    throw new AppError(
      "Cloudflare R2 storage is not configured. Please check your R2 environment variables.",
      503,
      "R2_NOT_CONFIGURED"
    );
  }
}

export function getR2Client(): S3Client {
  assertR2Configured();
  const { accountId, accessKeyId, secretAccessKey, endpoint } = getR2Config();
  const signature = `${accountId}:${accessKeyId}:${endpoint}`;

  if (!globalForR2._r2Client || globalForR2._r2Signature !== signature) {
    globalForR2._r2Client = new S3Client({
      region: "auto",
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
    globalForR2._r2Signature = signature;
  }

  return globalForR2._r2Client;
}

/**
 * Generates an unpredictable, non-guessable object key scoped under the customer ID.
 */
export function buildPrivateDocumentKey(
  customerId: string,
  extension: "pdf" | "jpg" | "png"
): string {
  const randomId = crypto.randomUUID();
  const entropy = crypto.randomBytes(8).toString("hex");
  return `customers/${customerId}/${randomId}-${entropy}.${extension}`;
}

export async function uploadPrivateDocument(
  input: UploadPrivateDocumentInput
): Promise<UploadedPrivateDocumentResult> {
  assertR2Configured();
  const { bucketName } = getR2Config();
  const client = getR2Client();

  const response = await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
      Metadata: {
        originalfilename: encodeURIComponent(input.originalFileName),
      },
    })
  );

  return {
    key: input.key,
    bucket: bucketName,
    etag: response.ETag,
  };
}

export async function getPresignedDocumentDownloadUrl(
  input: PresignedDownloadInput
): Promise<string> {
  assertR2Configured();
  const { bucketName } = getR2Config();
  const client = getR2Client();
  const safeName = input.fileName.replace(/["\\/\r\n]/g, "_");

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucketName,
      Key: input.key,
      ResponseContentType: input.contentType,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    }),
    { expiresIn: input.expiresInSeconds ?? DEFAULT_DOWNLOAD_TTL_SECONDS }
  );
}

export async function deletePrivateDocument(key: string): Promise<void> {
  if (!key || !isR2Configured()) return;
  const { bucketName } = getR2Config();
  const client = getR2Client();

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  );
}

export function buildPackageImageKey(
  extension: AllowedPackageImageExtension
): string {
  const randomId = crypto.randomUUID();
  const entropy = crypto.randomBytes(8).toString("hex");
  return `packages/${randomId}-${entropy}.${extension}`;
}

export function buildPackageImagePublicUrl(key: string): string | null {
  if (!isR2Configured()) return null;
  const { publicUrl } = getR2Config();
  if (!publicUrl) return null;
  const cleanKey = key.replace(/^\/+/, "");
  return `${publicUrl}/${cleanKey}`;
}

export async function uploadPackageImage(
  input: UploadPackageImageInput
): Promise<UploadedPackageImageResult> {
  assertR2Configured();
  const { bucketName } = getR2Config();
  const client = getR2Client();

  const response = await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    key: input.key,
    bucket: bucketName,
    etag: response.ETag,
    publicUrl: buildPackageImagePublicUrl(input.key),
  };
}

export async function getPackageImageObject(key: string): Promise<{
  bytes: Uint8Array;
  contentType: string;
}> {
  if (!key.startsWith("packages/")) {
    throw new AppError("Invalid package image key", 400, "INVALID_IMAGE_KEY");
  }
  assertR2Configured();
  const { bucketName } = getR2Config();
  const client = getR2Client();

  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  );

  if (!response.Body) {
    throw new AppError("Package image not found in storage", 404, "NOT_FOUND");
  }

  const bytes = await response.Body.transformToByteArray();
  return {
    bytes,
    contentType: response.ContentType || "application/octet-stream",
  };
}

export async function deletePackageImage(key: string): Promise<void> {
  if (!key || !key.startsWith("packages/") || !isR2Configured()) return;
  const { bucketName } = getR2Config();
  const client = getR2Client();

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  );
}

export async function checkR2BucketAccess(): Promise<void> {
  assertR2Configured();
  const { bucketName } = getR2Config();
  const client = getR2Client();

  await client.send(new HeadBucketCommand({ Bucket: bucketName }));
}
