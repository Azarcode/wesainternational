"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import {
  packageFieldsSchema,
  type PackageFieldsInput,
} from "@/lib/validations/package";
import type { PaginatedResult } from "@/types/api";
import type { PackageDto } from "@/types/entities";

export function PackagesManager() {
  const [packages, setPackages] = useState<PackageDto[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [createImageFile, setCreateImageFile] = useState<File | null>(null);
  const [createPreviewUrl, setCreatePreviewUrl] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<PackageDto | null>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<PackageDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadPackages = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (statusFilter === "ACTIVE") params.set("isActive", "true");
    if (statusFilter === "INACTIVE") params.set("isActive", "false");

    const { data } = await apiRequest<PaginatedResult<PackageDto>>(
      `/api/packages?${params.toString()}`
    );
    return data;
  }, [page, debouncedSearch, statusFilter]);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadPackages();
      setPackages(data.items);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load packages"
      );
    } finally {
      setLoading(false);
    }
  }, [loadPackages]);

  useEffect(() => {
    let active = true;
    loadPackages()
      .then((data) => {
        if (!active) return;
        setPackages(data.items);
        setPagination(data.pagination);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load packages"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadPackages]);

  const createForm = useForm({
    resolver: zodResolver(packageFieldsSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      isActive: true,
    },
  });

  const editForm = useForm({
    resolver: zodResolver(packageFieldsSchema),
  });

  function handleCreateImageChange(file: File | null) {
    if (createPreviewUrl) URL.revokeObjectURL(createPreviewUrl);
    setCreateImageFile(file);
    setCreatePreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function handleEditImageChange(file: File | null) {
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditImageFile(file);
    setEditPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  async function handleCreateSubmit(values: PackageFieldsInput) {
    if (!createImageFile) {
      toast.error("Please select a package image");
      return;
    }

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description);
    formData.append("price", String(values.price));
    formData.append("isActive", String(values.isActive));
    formData.append("image", createImageFile);

    try {
      const { message } = await apiRequest<PackageDto>("/api/packages", {
        method: "POST",
        body: formData,
      });
      toast.success(message || "Package created");
      setCreateOpen(false);
      createForm.reset();
      handleCreateImageChange(null);
      void fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create package"
      );
    }
  }

  function openEditModal(pkg: PackageDto) {
    setEditTarget(pkg);
    setEditImageFile(null);
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditPreviewUrl(null);
    editForm.reset({
      name: pkg.name,
      description: pkg.description,
      price: pkg.price,
      isActive: pkg.isActive,
    });
  }

  async function handleEditSubmit(values: PackageFieldsInput) {
    if (!editTarget) return;

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description);
    formData.append("price", String(values.price));
    formData.append("isActive", String(values.isActive));
    if (editImageFile) {
      formData.append("image", editImageFile);
    }

    try {
      const { message } = await apiRequest<PackageDto>(
        `/api/packages/${editTarget.id}`,
        {
          method: "PATCH",
          body: formData,
        }
      );
      toast.success(message || "Package updated");
      setEditTarget(null);
      handleEditImageChange(null);
      void fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update package"
      );
    }
  }

  async function handleToggleStatus(pkg: PackageDto, nextActive: boolean) {
    try {
      const { message } = await apiRequest<PackageDto>(
        `/api/packages/${pkg.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextActive }),
        }
      );
      toast.success(
        message || (nextActive ? "Package activated" : "Package deactivated")
      );
      setPackages((prev) =>
        prev.map((item) =>
          item.id === pkg.id ? { ...item, isActive: nextActive } : item
        )
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { message } = await apiRequest(`/api/packages/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(message || "Package deleted");
      setDeleteTarget(null);
      void fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete package"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#172033]">
            Package Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Create and manage service packages priced in INR with Cloudflare R2
            image storage.
          </p>
        </div>

        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Package
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              placeholder="Search packages..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Packages</SelectItem>
                <SelectItem value="ACTIVE">Active Only</SelectItem>
                <SelectItem value="INACTIVE">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Packages Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No packages found"
          description="Create your first service package to display it here."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Card
                key={pkg.id}
                className="flex flex-col overflow-hidden border-[#E2E8F0] transition-shadow hover:shadow-sm"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100">
                  <Image
                    src={pkg.imageUrl}
                    alt={pkg.name}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute right-3 top-3">
                    <Badge variant={pkg.isActive ? "teal" : "secondary"}>
                      {pkg.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#172033]">
                        {pkg.name}
                      </h3>
                      <span className="shrink-0 text-sm font-semibold text-[#0043A7]">
                        {formatCurrency(pkg.price)}
                      </span>
                    </div>
                    <p className="line-clamp-3 text-sm text-[#64748B]">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={pkg.isActive}
                        onCheckedChange={(checked) =>
                          handleToggleStatus(pkg, checked)
                        }
                        aria-label={`Toggle ${pkg.name} status`}
                      />
                      <span className="text-xs text-[#64748B]">
                        {pkg.isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Edit Package"
                        onClick={() => openEditModal(pkg)}
                      >
                        <Pencil className="h-4 w-4 text-[#0043A7]" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Delete Package"
                        onClick={() => setDeleteTarget(pkg)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </Card>
        </>
      )}

      {/* Create Package Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Package</DialogTitle>
            <DialogDescription>
              Upload a package image and define package details in INR (₹).
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="pkg-name">Package Name</Label>
              <Input id="pkg-name" {...createForm.register("name")} />
              {createForm.formState.errors.name ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-price">Package Price (₹ INR)</Label>
              <Input
                id="pkg-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 150000"
                {...createForm.register("price")}
              />
              {createForm.formState.errors.price ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.price.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-desc">Package Description</Label>
              <Textarea
                id="pkg-desc"
                rows={3}
                {...createForm.register("description")}
              />
              {createForm.formState.errors.description ? (
                <p className="text-xs text-red-600">
                  {createForm.formState.errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-image">Package Image (JPG, PNG, WebP)</Label>
              <Input
                id="pkg-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  handleCreateImageChange(e.target.files?.[0] ?? null)
                }
              />
              {createPreviewUrl ? (
                <div className="relative mt-2 h-36 w-full overflow-hidden rounded-lg border border-[#E2E8F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={createPreviewUrl}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                </div>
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
                  ? "Uploading & Saving..."
                  : "Create Package"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Package Dialog */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Package</DialogTitle>
            <DialogDescription>
              Update package details (₹ INR) or replace the package image.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-pkg-name">Package Name</Label>
              <Input id="edit-pkg-name" {...editForm.register("name")} />
              {editForm.formState.errors.name ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-pkg-price">Package Price (₹ INR)</Label>
              <Input
                id="edit-pkg-price"
                type="number"
                step="0.01"
                min="0"
                {...editForm.register("price")}
              />
              {editForm.formState.errors.price ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.price.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-pkg-desc">Package Description</Label>
              <Textarea
                id="edit-pkg-desc"
                rows={3}
                {...editForm.register("description")}
              />
              {editForm.formState.errors.description ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="edit-pkg-image"
                className="flex items-center gap-1.5"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Replace Package Image (optional)
              </Label>
              <Input
                id="edit-pkg-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  handleEditImageChange(e.target.files?.[0] ?? null)
                }
              />
              {editPreviewUrl || editTarget?.imageUrl ? (
                <div className="relative mt-2 h-36 w-full overflow-hidden rounded-lg border border-[#E2E8F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editPreviewUrl || editTarget?.imageUrl}
                    alt="Package"
                    className="h-full w-full object-cover"
                  />
                </div>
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
        title="Delete Package"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? "this package"}"? Its image will also be removed from Cloudflare R2.`}
        confirmLabel="Delete Package"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
