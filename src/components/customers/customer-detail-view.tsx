"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Download,
  FileText,
  FolderLock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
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
import { formatBytes, formatDateTime } from "@/lib/utils";
import {
  updateCustomerSchema,
  type UpdateCustomerInput,
} from "@/lib/validations/customer";
import type { CustomerDto, DocumentDto } from "@/types/entities";
import { MODULES } from "@/types/permissions";

export function CustomerDetailView({ customerId }: { customerId: string }) {
  const { canAccessModule } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [customer, setCustomer] = useState<CustomerDto | null>(null);
  const [documents, setDocuments] = useState<DocumentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [docsLoading, setDocsLoading] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deleteDocTarget, setDeleteDocTarget] = useState<DocumentDto | null>(
    null
  );
  const [deletingDoc, setDeletingDoc] = useState(false);

  const canViewDocs = canAccessModule(MODULES.DOCUMENTS);

  const loadCustomer = useCallback(async () => {
    const { data } = await apiRequest<CustomerDto>(
      `/api/customers/${customerId}`
    );
    return data;
  }, [customerId]);

  const loadDocuments = useCallback(async () => {
    const { data } = await apiRequest<{ documents: DocumentDto[] }>(
      `/api/customers/${customerId}/documents`
    );
    return data.documents;
  }, [customerId]);

  const fetchDocuments = useCallback(async () => {
    if (!canViewDocs) return;
    setDocsLoading(true);
    try {
      const docs = await loadDocuments();
      setDocuments(docs);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load documents"
      );
    } finally {
      setDocsLoading(false);
    }
  }, [canViewDocs, loadDocuments]);

  useEffect(() => {
    let active = true;
    loadCustomer()
      .then((data) => {
        if (active) setCustomer(data);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load customer"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (canViewDocs) {
      loadDocuments()
        .then((docs) => {
          if (active) setDocuments(docs);
        })
        .catch((error) => {
          if (active) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Failed to load documents"
            );
          }
        })
        .finally(() => {
          if (active) setDocsLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [loadCustomer, loadDocuments, canViewDocs]);

  const editForm = useForm<UpdateCustomerInput>({
    resolver: zodResolver(updateCustomerSchema),
  });

  function openEdit() {
    if (!customer) return;
    editForm.reset({
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
    });
    setEditOpen(true);
  }

  async function handleEditSubmit(values: UpdateCustomerInput) {
    try {
      const { data, message } = await apiRequest<CustomerDto>(
        `/api/customers/${customerId}`,
        {
          method: "PATCH",
          body: JSON.stringify(values),
        }
      );
      setCustomer(data);
      toast.success(message || "Customer updated");
      setEditOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update customer"
      );
    }
  }

  async function handleFileSelection(files: FileList | null) {
    if (!files || files.length === 0) return;

    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append("files", file);
    }

    setUploading(true);
    try {
      const { message } = await apiRequest<{ documents: DocumentDto[] }>(
        `/api/customers/${customerId}/documents`,
        {
          method: "POST",
          body: formData,
        }
      );
      toast.success(message || "Documents uploaded");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      void fetchDocuments();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Document upload failed"
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(doc: DocumentDto) {
    setDownloadingId(doc.id);
    try {
      const { data } = await apiRequest<{
        url: string;
        fileName: string;
        expiresInSeconds: number;
      }>(`/api/documents/${doc.id}/download?customerId=${customerId}`);

      const link = document.createElement("a");
      link.href = data.url;
      link.download = data.fileName;
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to generate download URL"
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleConfirmDeleteDoc() {
    if (!deleteDocTarget) return;
    setDeletingDoc(true);
    try {
      const { message } = await apiRequest(
        `/api/documents/${deleteDocTarget.id}?customerId=${customerId}`,
        { method: "DELETE" }
      );
      toast.success(message || "Document deleted");
      setDeleteDocTarget(null);
      void fetchDocuments();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete document"
      );
    } finally {
      setDeletingDoc(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (!customer) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-[#64748B]">Customer record not found.</p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/admin/customers">Back to Customers</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon">
            <Link href="/admin/customers" aria-label="Back to customers">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
              {customer.fullName}
            </h2>
            <p className="text-xs text-[#64748B]">
              Customer record created {formatDateTime(customer.createdAt)}
            </p>
          </div>
        </div>

        <Button type="button" variant="outline" onClick={openEdit}>
          <Pencil className="h-4 w-4" />
          Edit Customer
        </Button>
      </div>

      {/* Customer Information Card */}
      <Card>
        <CardHeader className="border-b border-[#E5E7EB] pb-4">
          <CardTitle>Customer Information</CardTitle>
          <CardDescription>
            Primary contact details and profile metadata
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#64748B]">Full Name</p>
            <p className="text-sm font-semibold text-[#111827]">
              {customer.fullName}
            </p>
          </div>

          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <Phone className="h-3.5 w-3.5" />
              Phone Number
            </p>
            <p className="text-sm font-medium text-[#111827]">
              {customer.phone}
            </p>
          </div>

          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <Mail className="h-3.5 w-3.5" />
              Email Address
            </p>
            <p className="text-sm font-medium text-[#111827]">
              {customer.email}
            </p>
          </div>

          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <MapPin className="h-3.5 w-3.5" />
              Address
            </p>
            <p className="text-sm font-medium text-[#111827]">
              {customer.address}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Customer Documents Section */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FolderLock className="h-4 w-4 text-[#0F766E]" />
              Confidential Customer Documents
            </CardTitle>
            <CardDescription>
              Passports, identity documents, certificates, and PDFs stored
              privately in Cloudflare R2 (PDF, JPG, JPEG, PNG up to 10 MB).
            </CardDescription>
          </div>

          {canViewDocs ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) => handleFileSelection(e.target.files)}
              />
              <Button
                type="button"
                variant="default"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading..." : "Upload Document"}
              </Button>
            </div>
          ) : null}
        </CardHeader>

        <CardContent className="p-0">
          {!canViewDocs ? (
            <div className="p-6 text-sm text-[#64748B]">
              You do not have access to the Documents module.
            </div>
          ) : docsLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ShieldCheck}
                title="No documents uploaded"
                description="Upload passports, identity records, or certificates for this customer."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4" />
                    Upload First Document
                  </Button>
                }
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document Name</TableHead>
                  <TableHead>File Type</TableHead>
                  <TableHead>File Size</TableHead>
                  <TableHead>Uploaded By</TableHead>
                  <TableHead>Uploaded Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium text-[#172033]">
                        <FileText className="h-4 w-4 shrink-0 text-[#0043A7]" />
                        <span className="truncate">{doc.originalFileName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{doc.fileType}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#64748B]">
                      {formatBytes(doc.fileSize)}
                    </TableCell>
                    <TableCell className="text-xs text-[#64748B]">
                      {doc.uploadedByName || "Admin"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#64748B]">
                      {formatDateTime(doc.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={downloadingId === doc.id}
                          onClick={() => handleDownload(doc)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingId === doc.id
                            ? "Preparing..."
                            : "Download"}
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Delete Document"
                          onClick={() => setDeleteDocTarget(doc)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Customer Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Customer Information</DialogTitle>
            <DialogDescription>
              Update contact details for {customer.fullName}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="detail-name">Full Name</Label>
              <Input id="detail-name" {...editForm.register("fullName")} />
              {editForm.formState.errors.fullName ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.fullName.message}
                </p>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="detail-phone">Phone Number</Label>
                <Input id="detail-phone" {...editForm.register("phone")} />
                {editForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {editForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="detail-email">Email Address</Label>
                <Input
                  id="detail-email"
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
              <Label htmlFor="detail-address">Address</Label>
              <Input id="detail-address" {...editForm.register("address")} />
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
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={editForm.formState.isSubmitting}>
                {editForm.formState.isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteDocTarget)}
        onOpenChange={(open) => !open && setDeleteDocTarget(null)}
        title="Delete Document"
        description={`Are you sure you want to permanently delete "${deleteDocTarget?.originalFileName ?? "this document"}" from Cloudflare R2?`}
        confirmLabel="Delete Document"
        loading={deletingDoc}
        onConfirm={handleConfirmDeleteDoc}
      />
    </div>
  );
}
