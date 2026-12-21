import { connectDB } from "@/lib/db/mongoose";
import { Enquiry, type IEnquiry } from "@/models/Enquiry";
import type { EnquiryStatus } from "@/types/entities";

export interface EnquiryQueryFilter {
  search?: string;
  status?: EnquiryStatus;
  dateFrom?: Date;
  dateTo?: Date;
  page: number;
  limit: number;
}

export interface CreateEnquiryRecord {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  message: string;
  status?: EnquiryStatus;
  internalNotes?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildEnquiryWhere(filter: Omit<EnquiryQueryFilter, "page" | "limit">) {
  const where: Record<string, unknown> = {};

  if (filter.status) {
    where.status = filter.status;
  }

  if (filter.dateFrom || filter.dateTo) {
    const createdAt: Record<string, Date> = {};
    if (filter.dateFrom) createdAt.$gte = filter.dateFrom;
    if (filter.dateTo) createdAt.$lte = filter.dateTo;
    where.createdAt = createdAt;
  }

  if (filter.search?.trim()) {
    const regex = new RegExp(escapeRegex(filter.search.trim()), "i");
    where.$or = [{ fullName: regex }, { phone: regex }, { email: regex }];
  }

  return where;
}

export async function findRecentDuplicateEnquiry(
  email: string,
  phone: string,
  since: Date
): Promise<IEnquiry | null> {
  await connectDB();
  return Enquiry.findOne({
    createdAt: { $gte: since },
    $or: [{ email: email.toLowerCase().trim() }, { phone: phone.trim() }],
  });
}

export async function createEnquiryRecord(
  data: CreateEnquiryRecord
): Promise<IEnquiry> {
  await connectDB();
  return Enquiry.create(data);
}

export async function findEnquiryById(id: string): Promise<IEnquiry | null> {
  await connectDB();
  return Enquiry.findById(id);
}

export async function findEnquiriesPaginated(filter: EnquiryQueryFilter): Promise<{
  items: IEnquiry[];
  total: number;
}> {
  await connectDB();
  const where = buildEnquiryWhere(filter);
  const skip = (filter.page - 1) * filter.limit;

  const [items, total] = await Promise.all([
    Enquiry.find(where).sort({ createdAt: -1 }).skip(skip).limit(filter.limit),
    Enquiry.countDocuments(where),
  ]);

  return { items, total };
}

export async function updateEnquiryById(
  id: string,
  updates: Partial<{
    fullName: string;
    phone: string;
    email: string;
    address: string;
    message: string;
    status: EnquiryStatus;
    internalNotes: string;
  }>
): Promise<IEnquiry | null> {
  await connectDB();
  return Enquiry.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );
}

export async function deleteEnquiryById(id: string): Promise<IEnquiry | null> {
  await connectDB();
  return Enquiry.findByIdAndDelete(id);
}

export async function getEnquiryCountsByStatus(): Promise<
  Record<EnquiryStatus, number>
> {
  await connectDB();
  const rows = await Enquiry.aggregate<{ _id: EnquiryStatus; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts: Record<EnquiryStatus, number> = {
    Pending: 0,
    Contacted: 0,
    "In Progress": 0,
    Completed: 0,
    Rejected: 0,
  };

  for (const row of rows) {
    if (row._id in counts) {
      counts[row._id] = row.count;
    }
  }

  return counts;
}

export async function findRecentEnquiries(limit = 6): Promise<IEnquiry[]> {
  await connectDB();
  return Enquiry.find().sort({ createdAt: -1 }).limit(limit);
}

export async function getMonthlyEnquiryStats(monthsBack = 6): Promise<
  { year: number; month: number; enquiries: number; completed: number }[]
> {
  await connectDB();
  const now = new Date();
  const startDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (monthsBack - 1), 1)
  );

  return Enquiry.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        enquiries: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
        },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        month: "$_id.month",
        enquiries: 1,
        completed: 1,
      },
    },
  ]);
}
