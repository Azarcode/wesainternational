export interface MongoConfig {
  uri: string;
}

export interface AuthConfig {
  secret: string;
}

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  endpoint: string;
  publicUrl?: string;
}

export interface OpenRouterConfig {
  apiKey: string;
  model: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export function getMongoConfig(): MongoConfig {
  return {
    uri: getRequiredEnv("MONGODB_URI"),
  };
}

export function getAuthConfig(): AuthConfig {
  return {
    secret: getRequiredEnv("AUTH_SECRET"),
  };
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID?.trim() &&
      process.env.CLOUDFLARE_R2_ACCESS_KEY_ID?.trim() &&
      process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.CLOUDFLARE_R2_BUCKET_NAME?.trim()
  );
}

export function getR2Config(): R2Config {
  const accountId = getRequiredEnv("CLOUDFLARE_ACCOUNT_ID");
  const explicitEndpoint = process.env.CLOUDFLARE_R2_ENDPOINT?.trim();
  const publicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.trim();

  return {
    accountId,
    accessKeyId: getRequiredEnv("CLOUDFLARE_R2_ACCESS_KEY_ID"),
    secretAccessKey: getRequiredEnv("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
    bucketName: getRequiredEnv("CLOUDFLARE_R2_BUCKET_NAME"),
    endpoint:
      explicitEndpoint || `https://${accountId}.r2.cloudflarestorage.com`,
    publicUrl: publicUrl ? publicUrl.replace(/\/+$/, "") : undefined,
  };
}

export function getOpenRouterConfig(): OpenRouterConfig {
  return {
    apiKey: getRequiredEnv("OPENROUTER_API_KEY"),
    model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
  };
}
