import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Customer, type ICustomer } from "@/models/Customer";

export interface CustomerQueryFilter {
  search?: string;
  page: number;
  limit: number;
}

export interface CreateCustomerRecord {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  sourceEnquiryId?: string | null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function createCustomerRecord(
  data: CreateCustomerRecord
): Promise<ICustomer> {
  await connectDB();
  return Customer.create(data);
}

export async function findCustomerById(id: string): Promise<ICustomer | null> {
  await connectDB();
  return Customer.findById(id);
}

export async function findCustomerBySourceEnquiryId(
  enquiryId: string
): Promise<ICustomer | null> {
  await connectDB();
  return Customer.findOne({ sourceEnquiryId: enquiryId });
}

export async function findCustomersBySourceEnquiryIds(
  enquiryIds: string[]
): Promise<Map<string, string>> {
  await connectDB();
  const objectIds = enquiryIds
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  if (objectIds.length === 0) return new Map();

  const customers = await Customer.find(
    { sourceEnquiryId: { $in: objectIds } },
    { _id: 1, sourceEnquiryId: 1 }
  );

  const map = new Map<string, string>();
  for (const customer of customers) {
    if (customer.sourceEnquiryId) {
      map.set(customer.sourceEnquiryId.toString(), customer._id.toString());
    }
  }
  return map;
}

export async function findDuplicateCustomerByContact(
  email: string,
  phone: string
): Promise<ICustomer | null> {
  await connectDB();
  return Customer.findOne({
    $or: [{ email: email.toLowerCase().trim() }, { phone: phone.trim() }],
  });
}

export async function findCustomersPaginated(
  filter: CustomerQueryFilter
): Promise<{ items: ICustomer[]; total: number }> {
  await connectDB();
  const where: Record<string, unknown> = {};
  if (filter.search?.trim()) {
    const regex = new RegExp(escapeRegex(filter.search.trim()), "i");
    where.$or = [{ fullName: regex }, { phone: regex }, { email: regex }];
  }

  const skip = (filter.page - 1) * filter.limit;
  const [items, total] = await Promise.all([
    Customer.find(where).sort({ createdAt: -1 }).skip(skip).limit(filter.limit),
    Customer.countDocuments(where),
  ]);

  return { items, total };
}

export async function updateCustomerById(
  id: string,
  updates: Partial<{
    fullName: string;
    phone: string;
    email: string;
    address: string;
  }>
): Promise<ICustomer | null> {
  await connectDB();
  return Customer.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );
}

export async function deleteCustomerById(id: string): Promise<ICustomer | null> {
  await connectDB();
  return Customer.findByIdAndDelete(id);
}

export async function countCustomers(): Promise<number> {
  await connectDB();
  return Customer.countDocuments();
}
