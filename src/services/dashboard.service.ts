import { countCustomers } from "@/repositories/customer.repository";
import { countAllDocuments } from "@/repositories/document.repository";
import {
  findRecentEnquiries,
  getEnquiryCountsByStatus,
  getMonthlyEnquiryStats,
} from "@/repositories/enquiry.repository";
import { countPackages } from "@/repositories/package.repository";
import { serializeEnquiry } from "@/services/enquiry.service";
import { ENQUIRY_STATUSES, type DashboardStatsDto } from "@/types/entities";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export async function getDashboardStats(): Promise<DashboardStatsDto> {
  const [
    statusCounts,
    totalCustomers,
    totalPackages,
    totalDocuments,
    recentEnquiries,
    monthlyRaw,
  ] = await Promise.all([
    getEnquiryCountsByStatus(),
    countCustomers(),
    countPackages(),
    countAllDocuments(),
    findRecentEnquiries(6),
    getMonthlyEnquiryStats(6),
  ]);

  const totalEnquiries =
    statusCounts.Pending +
    statusCounts.Contacted +
    statusCounts["In Progress"] +
    statusCounts.Completed +
    statusCounts.Rejected;

  // Build continuous 6-month series so the dashboard chart always renders clean buckets.
  const now = new Date();
  const monthlyMap = new Map<string, { enquiries: number; completed: number }>();
  for (const row of monthlyRaw) {
    monthlyMap.set(`${row.year}-${row.month}`, {
      enquiries: row.enquiries,
      completed: row.completed,
    });
  }

  const monthlyTrend: DashboardStatsDto["monthlyTrend"] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)
    );
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const stats = monthlyMap.get(`${year}-${month}`) ?? {
      enquiries: 0,
      completed: 0,
    };
    monthlyTrend.push({
      month: `${MONTH_NAMES[month - 1]} ${String(year).slice(-2)}`,
      enquiries: stats.enquiries,
      completed: stats.completed,
    });
  }

  return {
    summary: {
      totalEnquiries,
      pendingEnquiries: statusCounts.Pending,
      contactedEnquiries: statusCounts.Contacted,
      inProgressEnquiries: statusCounts["In Progress"],
      completedEnquiries: statusCounts.Completed,
      rejectedEnquiries: statusCounts.Rejected,
      totalCustomers,
      totalPackages,
      totalDocuments,
    },
    statusBreakdown: ENQUIRY_STATUSES.map((status) => ({
      status,
      count: statusCounts[status],
    })),
    monthlyTrend,
    recentEnquiries: recentEnquiries.map((enquiry) => serializeEnquiry(enquiry)),
  };
}
