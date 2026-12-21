import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Package, type IPackage } from "@/models/Package";

export interface PackageQueryFilter {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface CreatePackageRecord {
  _id?: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageObjectKey: string;
  isActive: boolean;
}

export async function createPackageRecord(
  data: CreatePackageRecord
): Promise<IPackage> {
  await connectDB();
  return Package.create(data);
}

export async function findPackageById(id: string): Promise<IPackage | null> {
  await connectDB();
  return Package.findById(id);
}

export async function findPackagesPaginated(
  filter: PackageQueryFilter
): Promise<{ items: IPackage[]; total: number }> {
  await connectDB();
  const where: Record<string, unknown> = {};

  if (typeof filter.isActive === "boolean") {
    where.isActive = filter.isActive;
  }

  if (filter.search?.trim()) {
    const escaped = filter.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    where.$or = [{ name: regex }, { description: regex }];
  }

  const skip = (filter.page - 1) * filter.limit;
  const [items, total] = await Promise.all([
    Package.find(where).sort({ createdAt: -1 }).skip(skip).limit(filter.limit),
    Package.countDocuments(where),
  ]);

  return { items, total };
}

export async function updatePackageById(
  id: string,
  updates: Partial<{
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    imageObjectKey: string;
    isActive: boolean;
  }>
): Promise<IPackage | null> {
  await connectDB();
  return Package.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );
}

export async function deletePackageById(id: string): Promise<IPackage | null> {
  await connectDB();
  return Package.findByIdAndDelete(id);
}

export async function countPackages(): Promise<number> {
  await connectDB();
  return Package.countDocuments();
}
