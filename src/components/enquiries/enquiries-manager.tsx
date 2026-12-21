"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Textarea } from "@/components/ui/textarea";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { apiRequest } from "@/lib/api-client";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  createEnquirySchema,
  updateEnquirySchema,
  type CreateEnquiryInput,
  type UpdateEnquiryInput,
} from "@/lib/validations/enquiry";
import type { PaginatedResult } from "@/types/api";
import {
  ENQUIRY_STATUSES,
  type CustomerDto,
  type EnquiryDto,
  type EnquiryStatus,
} from "@/types/entities";
import { MODULES } from "@/types/permissions";

export function EnquiriesManager() {
  const { canAccessModule } = useAdminAuth();
  const canConvertToCustomer = canAccessModule(MODULES.CUSTOMERS);

  const [enquiries, setEnquiries] = useState<EnquiryDto[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryDto | null>(
    null
  );
  const [viewOpen, setViewOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EnquiryDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadEnquiries = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    const { data } = await apiRequest<PaginatedResult<EnquiryDto>>(
      `/api/enquiries?${params.toString()}`
    );
    return data;
  }, [page, debouncedSearch, statusFilter, dateFrom, dateTo]);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadEnquiries();
      setEnquiries(data.items);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load enquiries"
      );
    } finally {
      setLoading(false);
    }
  }, [loadEnquiries]);

  useEffect(() => {
    let active = true;
    loadEnquiries()
      .then((data) => {
        if (!active) return;
        setEnquiries(data.items);
        setPagination(data.pagination);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load enquiries"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadEnquiries]);

  const createForm = useForm({
    resolver: zodResolver(createEnquirySchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      message: "",
      status: "Pending" as EnquiryStatus,
      internalNotes: "",
    },
  });

  const editForm = useForm<UpdateEnquiryInput>({
    resolver: zodResolver(updateEnquirySchema),
  });

  async function handleCreateSubmit(values: CreateEnquiryInput) {
    try {
      const { message } = await apiRequest<EnquiryDto>("/api/enquiries", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success(message || "Enquiry created");
      setCreateOpen(false);
      createForm.reset();
      void fetchEnquiries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create enquiry"
      );
    }
  }

  function openEditModal(enquiry: EnquiryDto) {
    setSelectedEnquiry(enquiry);
    editForm.reset({
      fullName: enquiry.fullName,
      phone: enquiry.phone,
      email: enquiry.email,
      address: enquiry.address,
      message: enquiry.message,
      internalNotes: enquiry.internalNotes,
    });
    setEditOpen(true);
  }

  async function handleEditSubmit(values: UpdateEnquiryInput) {
    if (!selectedEnquiry) return;
    try {
      const { message } = await apiRequest<EnquiryDto>(
        `/api/enquiries/${selectedEnquiry.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(values),
        }
      );
      toast.success(message || "Enquiry updated");
      setEditOpen(false);
      void fetchEnquiries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update enquiry"
      );
    }
  }

  async function handleStatusChange(enquiryId: string, status: EnquiryStatus) {
    try {
      await apiRequest<EnquiryDto>(`/api/enquiries/${enquiryId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Status updated to ${status}`);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiryId ? { ...item, status } : item
        )
      );
      if (selectedEnquiry?.id === enquiryId) {
        setSelectedEnquiry((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    }
  }

  async function handleConvertToCustomer(enquiry: EnquiryDto) {
    setConvertingId(enquiry.id);
    try {
      const { data: customer, message } = await apiRequest<CustomerDto>(
        "/api/customers/convert",
        {
          method: "POST",
          body: JSON.stringify({ enquiryId: enquiry.id }),
        }
      );
      toast.success(message || "Enquiry converted to customer");
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiry.id
            ? { ...item, convertedCustomerId: customer.id }
            : item
        )
      );
      if (selectedEnquiry?.id === enquiry.id) {
        setSelectedEnquiry((prev) =>
          prev ? { ...prev, convertedCustomerId: customer.id } : null
        );
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to convert enquiry to customer"
      );
    } finally {
      setConvertingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { message } = await apiRequest(`/api/enquiries/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(message || "Enquiry deleted");
      setDeleteTarget(null);
      void fetchEnquiries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete enquiry"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
            Enquiry Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Review customer enquiries, update progress statuses, and convert to
            customers.
          </p>
        </div>

        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Enquiry
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
              <Input
                placeholder="Search by name, phone, or email..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  {ENQUIRY_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-2">
              <Input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-1">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setDateFrom("");
                  setDateTo("");
                  setPage(1);
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full" />
              ))}
            </div>
          ) : enquiries.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={MessageSquareText}
                title="No enquiries found"
                description="No enquiries match your current search or filter criteria."
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enquiries.map((enquiry) => (
                    <TableRow key={enquiry.id}>
                      <TableCell className="font-medium text-[#111827]">
                        {enquiry.fullName}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#64748B]">
                        {enquiry.phone}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {enquiry.email}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-[#64748B]">
                        {enquiry.address}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#64748B]">
                        {formatDate(enquiry.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={enquiry.status}
                          onValueChange={(value) =>
                            handleStatusChange(
                              enquiry.id,
                              value as EnquiryStatus
                            )
                          }
                        >
                          <SelectTrigger className="h-8 w-[140px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ENQUIRY_STATUSES.map((st) => (
                              <SelectItem key={st} value={st}>
                                {st}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="View Details"
                            onClick={() => {
                              setSelectedEnquiry(enquiry);
                              setViewOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 text-[#64748B]" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Edit Enquiry"
                            onClick={() => openEditModal(enquiry)}
                          >
                            <Pencil className="h-4 w-4 text-[#0043A7]" />
                          </Button>

                          {canConvertToCustomer ? (
                            enquiry.convertedCustomerId ? (
                              <Button
                                asChild
                                variant="ghost"
                                size="icon"
                                title="View Converted Customer"
                              >
                                <Link
                                  href={`/admin/customers/${enquiry.convertedCustomerId}`}
                                >
                                  <UserCheck className="h-4 w-4 text-[#0F766E]" />
                                </Link>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                title="Convert to Customer"
                                disabled={convertingId === enquiry.id}
                                onClick={() => handleConvertToCustomer(enquiry)}
                              >
                                <UserPlus className="h-4 w-4 text-[#0F766E]" />
                              </Button>
                            )
                          ) : null}

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Delete Enquiry"
                            onClick={() => setDeleteTarget(enquiry)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>

      {/* View Enquiry Modal */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Enquiry Details</DialogTitle>
            <DialogDescription>
              Submitted on{" "}
              {selectedEnquiry
                ? formatDateTime(selectedEnquiry.createdAt)
                : ""}
            </DialogDescription>
          </DialogHeader>
          {selectedEnquiry ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-[#F8FAFC] p-3">
                <span className="font-medium text-[#64748B]">Status</span>
                <EnquiryStatusBadge status={selectedEnquiry.status} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#64748B]">Full Name</p>
                  <p className="font-medium text-[#111827]">
                    {selectedEnquiry.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Phone Number</p>
                  <p className="font-medium text-[#111827]">
                    {selectedEnquiry.phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Email Address</p>
                  <p className="font-medium text-[#111827]">
                    {selectedEnquiry.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Address</p>
                  <p className="font-medium text-[#111827]">
                    {selectedEnquiry.address}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Message / Requirements</p>
                <p className="mt-1 whitespace-pre-wrap rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-[#111827]">
                  {selectedEnquiry.message}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Internal Notes</p>
                <p className="mt-1 whitespace-pre-wrap rounded-lg border border-[#E5E7EB] bg-white p-3 text-[#111827]">
                  {selectedEnquiry.internalNotes || "No internal notes added."}
                </p>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            {selectedEnquiry && canConvertToCustomer ? (
              selectedEnquiry.convertedCustomerId ? (
                <Button asChild variant="accent">
                  <Link
                    href={`/admin/customers/${selectedEnquiry.convertedCustomerId}`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Open Customer Record
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="accent"
                  disabled={convertingId === selectedEnquiry.id}
                  onClick={() => handleConvertToCustomer(selectedEnquiry)}
                >
                  <UserPlus className="h-4 w-4" />
                  {convertingId === selectedEnquiry.id
                    ? "Converting..."
                    : "Convert to Customer"}
                </Button>
              )
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Enquiry Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Enquiry</DialogTitle>
            <DialogDescription>
              Manually log an enquiry received via phone or walk-in.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="create-fullName">Full Name</Label>
                <Input
                  id="create-fullName"
                  {...createForm.register("fullName")}
                />
                {createForm.formState.errors.fullName ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.fullName.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <Label htmlFor="create-phone">Phone Number</Label>
                <Input id="create-phone" {...createForm.register("phone")} />
                {createForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-email">Email Address</Label>
              <Input
                id="create-email"
                type="email"
                {...createForm.register("email")}
              />
              {createForm.formState.errors.email ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-address">Address</Label>
              <Input id="create-address" {...createForm.register("address")} />
              {createForm.formState.errors.address ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.address.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-message">Message / Requirements</Label>
              <Textarea
                id="create-message"
                rows={3}
                {...createForm.register("message")}
              />
              {createForm.formState.errors.message ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.message.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-notes">Internal Notes</Label>
              <Textarea
                id="create-notes"
                rows={2}
                {...createForm.register("internalNotes")}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createForm.formState.isSubmitting}
              >
                {createForm.formState.isSubmitting
                  ? "Saving..."
                  : "Create Enquiry"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Enquiry Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Enquiry</DialogTitle>
            <DialogDescription>
              Update enquiry details and internal team notes.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="edit-fullName">Full Name</Label>
                <Input
                  id="edit-fullName"
                  {...editForm.register("fullName")}
                />
                {editForm.formState.errors.fullName ? (
                  <p className="text-xs text-red-600">
                    {editForm.formState.errors.fullName.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-phone">Phone Number</Label>
                <Input id="edit-phone" {...editForm.register("phone")} />
                {editForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {editForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-email">Email Address</Label>
              <Input
                id="edit-email"
                type="email"
                {...editForm.register("email")}
              />
              {editForm.formState.errors.email ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-address">Address</Label>
              <Input id="edit-address" {...editForm.register("address")} />
              {editForm.formState.errors.address ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.address.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-message">Message / Requirements</Label>
              <Textarea
                id="edit-message"
                rows={3}
                {...editForm.register("message")}
              />
              {editForm.formState.errors.message ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.message.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-notes">Internal Notes</Label>
              <Textarea
                id="edit-notes"
                rows={3}
                placeholder="Add internal team remarks..."
                {...editForm.register("internalNotes")}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editForm.formState.isSubmitting}
              >
                {editForm.formState.isSubmitting
                  ? "Saving..."
                  : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Enquiry"
        description={`Are you sure you want to permanently delete the enquiry from ${deleteTarget?.fullName ?? "this contact"}? This action cannot be undone.`}
        confirmLabel="Delete Enquiry"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
