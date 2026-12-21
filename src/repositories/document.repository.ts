import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { CustomerDocument, type ICustomerDocument } from "@/models/Document";

export interface CreateDocumentRecord {
  customerId: string;
  originalFileName: string;
  objectKey: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
}

export interface DocumentQueryFilter {
  customerId?: string;
  search?: string;
  page: number;
  limit: number;
}

export async function createDocumentRecord(
  data: CreateDocumentRecord
): Promise<ICustomerDocument> {
  await connectDB();
  return CustomerDocument.create(data);
}

export async function findDocumentById(
  id: string
): Promise<ICustomerDocument | null> {
  await connectDB();
  return CustomerDocument.findById(id);
}

export async function findDocumentsByCustomerId(
  customerId: string
): Promise<ICustomerDocument[]> {
  await connectDB();
  return CustomerDocument.find({ customerId })
    .populate("uploadedBy", "name email")
    .sort({ createdAt: -1 });
}

export async function findDocumentsPaginated(
  filter: DocumentQueryFilter
): Promise<{ items: ICustomerDocument[]; total: number }> {
  await connectDB();
  const where: Record<string, unknown> = {};

  if (filter.customerId) {
    where.customerId = filter.customerId;
  }

  if (filter.search?.trim()) {
    const escaped = filter.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    where.originalFileName = new RegExp(escaped, "i");
  }

  const skip = (filter.page - 1) * filter.limit;
  const [items, total] = await Promise.all([
    CustomerDocument.find(where)
      .populate("customerId", "fullName email")
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(filter.limit),
    CustomerDocument.countDocuments(where),
  ]);

  return { items, total };
}

export async function deleteDocumentById(
  id: string
): Promise<ICustomerDocument | null> {
  await connectDB();
  return CustomerDocument.findByIdAndDelete(id);
}

export async function deleteDocumentsByCustomerId(
  customerId: string
): Promise<ICustomerDocument[]> {
  await connectDB();
  const docs = await CustomerDocument.find({ customerId });
  if (docs.length > 0) {
    await CustomerDocument.deleteMany({ customerId });
  }
  return docs;
}

export async function countDocumentsByCustomerIds(
  customerIds: string[]
): Promise<Map<string, number>> {
  await connectDB();
  const objectIds = customerIds
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  if (objectIds.length === 0) return new Map();

  const rows = await CustomerDocument.aggregate<{
    _id: mongoose.Types.ObjectId;
    count: number;
  }>([
    { $match: { customerId: { $in: objectIds } } },
    { $group: { _id: "$customerId", count: { $sum: 1 } } },
  ]);

  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row._id.toString(), row.count);
  }
  return map;
}

export async function countAllDocuments(): Promise<number> {
  await connectDB();
  return CustomerDocument.countDocuments();
}
