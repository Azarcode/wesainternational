import mongoose from "mongoose";
import { getMongoConfig } from "@/config/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  uri?: string;
}

const globalForMongoose = globalThis as typeof globalThis & {
  _mongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalForMongoose._mongooseCache ?? {
  conn: null,
  promise: null,
};

globalForMongoose._mongooseCache = cached;

/**
 * Establishes and caches a Mongoose connection to MongoDB Atlas.
 * Safe for Next.js App Router hot-reloading and serverless/Node.js workers.
 */
export async function connectDB(): Promise<typeof mongoose> {
  const { uri } = getMongoConfig();

  if (cached.conn && cached.uri === uri) {
    return cached.conn;
  }

  if (!cached.promise || cached.uri !== uri) {
    cached.uri = uri;
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .catch((error) => {
        cached.promise = null;
        cached.conn = null;
        cached.uri = undefined;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
