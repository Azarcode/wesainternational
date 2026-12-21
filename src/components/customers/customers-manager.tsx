"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiRequest } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import {
  createCustomerSchema,
  updateCustomerSchema,
  type CreateCustomerInput,
  type UpdateCustomerInput,
} from "@/lib/validations/customer";
import type { PaginatedResult } from "@/types/api";
import type { CustomerDto } from "@/types/entities";

export function CustomersManager() {
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CustomerDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadCustomers = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (debouncedSearch) params.set("search", debouncedSearch);

    const { data } = await apiRequest<PaginatedResult<CustomerDto>>(
      `/api/customers?${params.toString()}`
    );
    return data;
  }, [page, debouncedSearch]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadCustomers();
      setCustomers(data.items);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  }, [loadCustomers]);

  useEffect(() => {
    let active = true;
    loadCustomers()
      .then((data) => {
        if (!active) return;
        setCustomers(data.items);
        setPagination(data.pagination);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load customers"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadCustomers]);

  const createForm = useForm<CreateCustomerInput>({
    resolver: zodResolver(createCustomerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
    },
  });

  const editForm = useForm<UpdateCustomerInput>({
    resolver: zodResolver(updateCustomerSchema),
  });

  async function handleCreateSubmit(values: CreateCustomerInput) {
    try {
      const { message } = await apiRequest<CustomerDto>("/api/customers", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success(message || "Customer created");
      setCreateOpen(false);
      createForm.reset();
      void fetchCustomers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create customer"
      );
    }
  }

  function openEditModal(customer: CustomerDto) {
    setEditTarget(customer);
    editForm.reset({
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
    });
  }

  async function handleEditSubmit(values: UpdateCustomerInput) {
    if (!editTarget) return;
    try {
      const { message } = await apiRequest<CustomerDto>(
        `/api/customers/${editTarget.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(values),
        }
      );
      toast.success(message || "Customer updated");
      setEditTarget(null);
      void fetchCustomers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update customer"
      );
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { message } = await apiRequest(
        `/api/customers/${deleteTarget.id}`,
        { method: "DELETE" }
      );
      toast.success(message || "Customer deleted");
      setDeleteTarget(null);
      void fetchCustomers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete customer"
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
            Customer Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Manage customer records and access their confidential Cloudflare R2
            documents.
          </p>
        </div>

        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Customer
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              placeholder="Search customers by name, phone, or email..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title="No customers found"
                description="Create a customer record or convert an existing enquiry."
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Documents</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          className="font-medium text-[#0043A7] hover:underline"
                        >
                          {customer.fullName}
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#64748B]">
                        {customer.phone}
                      </TableCell>
                      <TableCell className="text-[#64748B]">
                        {customer.email}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-[#64748B]">
                        {customer.address}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="gap-1">
                          <FileText className="h-3 w-3" />
                          {customer.documentCount ?? 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#64748B]">
                        {formatDate(customer.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            title="View Customer & Documents"
                          >
                            <Link href={`/admin/customers/${customer.id}`}>
                              <Eye className="h-4 w-4 text-[#64748B]" />
                            </Link>
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Edit Customer"
                            onClick={() => openEditModal(customer)}
                          >
                            <Pencil className="h-4 w-4 text-[#0043A7]" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Delete Customer"
                            onClick={() => setDeleteTarget(customer)}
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

      {/* Create Customer Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Customer</DialogTitle>
            <DialogDescription>
              Add a new customer profile to the directory.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Full Name</Label>
              <Input id="cust-name" {...createForm.register("fullName")} />
              {createForm.formState.errors.fullName ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cust-phone">Phone Number</Label>
                <Input id="cust-phone" {...createForm.register("phone")} />
                {createForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cust-email">Email Address</Label>
                <Input
                  id="cust-email"
                  type="email"
                  {...createForm.register("email")}
                />
                {createForm.formState.errors.email ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-address">Address</Label>
              <Input id="cust-address" {...createForm.register("address")} />
              {createForm.formState.errors.address ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.address.message}
                </p>
              ) : null}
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
                  ? "Creating..."
                  : "Create Customer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Customer Modal */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription>
              Update contact details for {editTarget?.fullName}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-cust-name">Full Name</Label>
              <Input id="edit-cust-name" {...editForm.register("fullName")} />
              {editForm.formState.errors.fullName ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-cust-phone">Phone Number</Label>
                <Input id="edit-cust-phone" {...editForm.register("phone")} />
                {editForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {editForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-cust-email">Email Address</Label>
                <Input
                  id="edit-cust-email"
                  type="email"
                  {...editForm.register("email")}
                />
                {editForm.formState.errors.email ? (
                  <p className="text-xs text-red-600">
                    {editForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-cust-address">Address</Label>
              <Input
                id="edit-cust-address"
                {...editForm.register("address")}
              />
              {editForm.formState.errors.address ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.address.message}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={editForm.formState.isSubmitting}>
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
        title="Delete Customer"
        description={`Deleting ${deleteTarget?.fullName ?? "this customer"} will permanently remove their profile and all uploaded private documents from Cloudflare R2. Continue?`}
        confirmLabel="Delete Customer"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
