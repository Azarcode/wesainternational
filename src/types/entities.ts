import type { AdminRole, ModulePermission } from "./permissions";

export const ENQUIRY_STATUSES = [
  "Pending",
  "Contacted",
  "In Progress",
  "Completed",
  "Rejected",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: AdminRole;
  permissions: ModulePermission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryDto {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  convertedCustomerId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerDto {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  sourceEnquiryId?: string | null;
  documentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentDto {
  id: string;
  customerId: string;
  customerName?: string;
  originalFileName: string;
  objectKey: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PackageDto {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageObjectKey: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStatsDto {
  summary: {
    totalEnquiries: number;
    pendingEnquiries: number;
    contactedEnquiries: number;
    inProgressEnquiries: number;
    completedEnquiries: number;
    rejectedEnquiries: number;
    totalCustomers: number;
    totalPackages: number;
    totalDocuments: number;
  };
  statusBreakdown: {
    status: EnquiryStatus;
    count: number;
  }[];
  monthlyTrend: {
    month: string;
    enquiries: number;
    completed: number;
  }[];
  recentEnquiries: EnquiryDto[];
}
