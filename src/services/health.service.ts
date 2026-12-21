import { isMongoConfigured, isR2Configured } from "@/config/env";
import { checkR2BucketAccess } from "@/lib/cloudflare-r2/r2";
import { pingDatabase } from "@/repositories/health.repository";

export interface ServiceHealth {
  configured: boolean;
  connected: boolean;
}

export interface SystemHealthStatus {
  status: "ok" | "degraded";
  timestamp: string;
  services: {
    database: ServiceHealth;
    storage: ServiceHealth;
  };
}

async function checkDatabaseHealth(): Promise<ServiceHealth> {
  if (!isMongoConfigured()) {
    return { configured: false, connected: false };
  }

  try {
    const connected = await pingDatabase();
    return { configured: true, connected };
  } catch {
    return { configured: true, connected: false };
  }
}

async function checkStorageHealth(): Promise<ServiceHealth> {
  if (!isR2Configured()) {
    return { configured: false, connected: false };
  }

  try {
    await checkR2BucketAccess();
    return { configured: true, connected: true };
  } catch {
    return { configured: true, connected: false };
  }
}

export async function getSystemHealth(): Promise<SystemHealthStatus> {
  const [database, storage] = await Promise.all([
    checkDatabaseHealth(),
    checkStorageHealth(),
  ]);

  const allReady =
    (!database.configured || database.connected) &&
    (!storage.configured || storage.connected);

  return {
    status: allReady ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      database,
      storage,
    },
  };
}
