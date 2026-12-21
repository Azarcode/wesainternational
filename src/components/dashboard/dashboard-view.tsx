"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderLock,
  Loader2,
  MessageSquareText,
  Package,
  PhoneCall,
  RefreshCw,
  Shield,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EnquiryStatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { apiRequest } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type { DashboardStatsDto, EnquiryStatus } from "@/types/entities";
import { MODULES } from "@/types/permissions";

const STATUS_BAR_COLORS: Record<EnquiryStatus, string> = {
  Pending: "bg-amber-500",
  Contacted: "bg-[#0043A7]",
  "In Progress": "bg-indigo-500",
  Completed: "bg-[#0F766E]",
  Rejected: "bg-red-500",
};

export function DashboardView() {
  const { canAccessModule, isSuperAdmin } = useAdminAuth();
  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    const { data } = await apiRequest<DashboardStatsDto>("/api/dashboard");
    return data;
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await loadStats();
      setStats(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadStats]);

  useEffect(() => {
    let active = true;
    loadStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load dashboard"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadStats]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-[#64748B]">
            Unable to load dashboard metrics.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={handleRefresh}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { summary, statusBreakdown, monthlyTrend, recentEnquiries } = stats;

  const summaryCards = [
    {
      label: "Total Enquiries",
      value: summary.totalEnquiries,
      icon: MessageSquareText,
      iconClass: "bg-[#EEF4FF] text-[#0043A7]",
    },
    {
      label: "Pending Enquiries",
      value: summary.pendingEnquiries,
      icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Contacted Enquiries",
      value: summary.contactedEnquiries,
      icon: PhoneCall,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "In Progress Enquiries",
      value: summary.inProgressEnquiries,
      icon: Loader2,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Completed Enquiries",
      value: summary.completedEnquiries,
      icon: CheckCircle2,
      iconClass: "bg-teal-50 text-[#0F766E]",
    },
    {
      label: "Total Customers",
      value: summary.totalCustomers,
      icon: Users,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Packages",
      value: summary.totalPackages,
      icon: Package,
      iconClass: "bg-[#EEF4FF] text-[#0043A7]",
    },
    {
      label: "Total Documents",
      value: summary.totalDocuments,
      icon: FolderLock,
      iconClass: "bg-slate-100 text-[#172033]",
    },
  ];

  const maxMonthlyCount = Math.max(
    1,
    ...monthlyTrend.map((item) => item.enquiries)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#172033]">
            Operations Overview
          </h2>
          <p className="text-sm text-[#64748B]">
            Real-time metrics across enquiries, customers, documents, and
            packages.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="border-[#E2E8F0] transition-shadow hover:shadow-sm"
            >
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">
                    {card.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#172033]">
                    {card.value.toLocaleString()}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overview & Statistics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-[#E2E8F0] lg:col-span-5">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <CardTitle>Enquiry Status Overview</CardTitle>
            <CardDescription>
              Distribution across all workflow stages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {statusBreakdown.map((item) => {
              const pct =
                summary.totalEnquiries > 0
                  ? Math.round((item.count / summary.totalEnquiries) * 100)
                  : 0;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#172033]">
                      {item.status}
                    </span>
                    <span className="text-xs font-medium text-[#64748B]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F7FA]">
                    <div
                      className={`h-full rounded-full transition-all ${STATUS_BAR_COLORS[item.status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-[#E2E8F0] lg:col-span-7">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <CardTitle>Enquiry Statistics</CardTitle>
            <CardDescription>
              Monthly enquiry volume vs completed enquiries (last 6 months)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="flex h-52 items-end gap-4 border-b border-[#E2E8F0] pb-2 pt-4">
              {monthlyTrend.map((bucket) => {
                const totalHeight = Math.round(
                  (bucket.enquiries / maxMonthlyCount) * 100
                );
                const completedHeight = Math.round(
                  (bucket.completed / maxMonthlyCount) * 100
                );

                return (
                  <div
                    key={bucket.month}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <div className="flex h-40 w-full items-end justify-center gap-1.5">
                      <div
                        className="w-5 rounded-t bg-[#0043A7] transition-all"
                        style={{
                          height: `${Math.max(bucket.enquiries > 0 ? 8 : 2, totalHeight)}%`,
                        }}
                        title={`Total: ${bucket.enquiries}`}
                      />
                      <div
                        className="w-5 rounded-t bg-[#0F766E] transition-all"
                        style={{
                          height: `${Math.max(bucket.completed > 0 ? 8 : 2, completedHeight)}%`,
                        }}
                        title={`Completed: ${bucket.completed}`}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-semibold text-[#172033]">
                        {bucket.enquiries}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {bucket.month}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-5 text-xs text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0043A7]" />
                Submitted Enquiries
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0F766E]" />
                Completed Enquiries
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enquiries & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-[#E2E8F0] lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E2E8F0] pb-4">
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>
                Latest submissions recorded in MongoDB
              </CardDescription>
            </div>
            {canAccessModule(MODULES.ENQUIRIES) ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/enquiries">
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : null}
          </CardHeader>
          <CardContent className="px-0 pb-0">
            {!canAccessModule(MODULES.ENQUIRIES) ? (
              <div className="px-5 py-6 text-sm text-[#64748B]">
                You do not have access to the Enquiries module.
              </div>
            ) : recentEnquiries.length === 0 ? (
              <div className="px-5 py-6 text-sm text-[#64748B]">
                No enquiries have been submitted yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentEnquiries.map((enquiry) => (
                    <TableRow key={enquiry.id}>
                      <TableCell>
                        <div className="font-medium text-[#172033]">
                          {enquiry.fullName}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {enquiry.email}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-[#64748B]">
                        {enquiry.phone}
                      </TableCell>
                      <TableCell className="text-xs text-[#64748B]">
                        {formatDate(enquiry.createdAt)}
                      </TableCell>
                      <TableCell>
                        <EnquiryStatusBadge status={enquiry.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E2E8F0] lg:col-span-4">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Direct shortcuts based on your assigned modules
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-5">
            {canAccessModule(MODULES.ENQUIRIES) ? (
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/admin/enquiries">
                  <span className="flex items-center gap-2">
                    <MessageSquareText className="h-4 w-4 text-[#0043A7]" />
                    Manage Enquiries
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#64748B]" />
                </Link>
              </Button>
            ) : null}

            {canAccessModule(MODULES.CUSTOMERS) ? (
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/admin/customers">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#0F766E]" />
                    Manage Customers
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#64748B]" />
                </Link>
              </Button>
            ) : null}

            {canAccessModule(MODULES.DOCUMENTS) ? (
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/admin/documents">
                  <span className="flex items-center gap-2">
                    <FolderLock className="h-4 w-4 text-[#172033]" />
                    Customer Documents
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#64748B]" />
                </Link>
              </Button>
            ) : null}

            {canAccessModule(MODULES.PACKAGES) ? (
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/admin/packages">
                  <span className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#0043A7]" />
                    Service Packages
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#64748B]" />
                </Link>
              </Button>
            ) : null}

            {isSuperAdmin ? (
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/admin/admins">
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-amber-600" />
                    Staff &amp; Module Access
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#64748B]" />
                </Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
