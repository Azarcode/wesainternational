import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";

/**
 * Verifies MongoDB connectivity by issuing a lightweight ping command via Mongoose.
 */
export async function pingDatabase(): Promise<boolean> {
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) return false;
  const result = await db.admin().ping();
  return result.ok === 1;
}
