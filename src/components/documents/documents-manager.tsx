"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Download,
  FileText,
  FolderLock,
  Search,
  Trash2,
  Upload,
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
import type { PaginatedResult } from "@/types/api";
import type { CustomerDto, DocumentDto } from "@/types/entities";
import { MODULES } from "@/types/permissions";

export function DocumentsManager() {
  const { canAccessModule } = useAdminAuth();
  const canAccessCustomers = canAccessModule(MODULES.CUSTOMERS);

  const [documents, setDocuments] = useState<DocumentDto[]>([]);
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadCustomerId, setUploadCustomerId] = useState("");
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadDocuments = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    if (debouncedSearch) params.set("search", debouncedSearch);

    const { data } = await apiRequest<PaginatedResult<DocumentDto>>(
      `/api/documents?${params.toString()}`
    );
    return data;
  }, [page, debouncedSearch]);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadDocuments();
      setDocuments(data.items);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load documents"
      );
    } finally {
      setLoading(false);
    }
  }, [loadDocuments]);

  useEffect(() => {
    let active = true;
    loadDocuments()
      .then((data) => {
        if (!active) return;
        setDocuments(data.items);
        setPagination(data.pagination);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load documents"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadDocuments]);

  async function openUploadModal() {
    setUploadOpen(true);
    if (customers.length === 0 && canAccessCustomers) {
      try {
        const { data } = await apiRequest<PaginatedResult<CustomerDto>>(
          "/api/customers?page=1&limit=50"
        );
        setCustomers(data.items);
      } catch {
        // Non-blocking
      }
    }
  }

  async function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadCustomerId) {
      toast.error("Please select a customer");
      return;
    }
    if (!uploadFiles || uploadFiles.length === 0) {
      toast.error("Please select one or more files");
      return;
    }

    const formData = new FormData();
    for (const file of Array.from(uploadFiles)) {
      formData.append("files", file);
    }

    setUploading(true);
    try {
      const { message } = await apiRequest(
        `/api/customers/${uploadCustomerId}/documents`,
        {
          method: "POST",
          body: formData,
        }
      );
      toast.success(message || "Documents uploaded");
      setUploadOpen(false);
      setUploadCustomerId("");
      setUploadFiles(null);
      void fetchDocuments();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload documents"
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
      }>(`/api/documents/${doc.id}/download`);
      const link = document.createElement("a");
      link.href = data.url;
      link.download = data.fileName;
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to download document"
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { message } = await apiRequest(
        `/api/documents/${deleteTarget.id}`,
        { method: "DELETE" }
      );
      toast.success(message || "Document deleted");
      setDeleteTarget(null);
      void fetchDocuments();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete document"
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
            Document Vault
          </h2>
          <p className="text-sm text-[#64748B]">
            Private customer documents stored in Cloudflare R2 and served via
            short-lived presigned URLs.
          </p>
        </div>

        {canAccessCustomers ? (
          <Button type="button" variant="default" onClick={openUploadModal}>
            <Upload className="h-4 w-4" />
            Upload Document
          </Button>
        ) : null}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              placeholder="Search documents by filename..."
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
          ) : documents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FolderLock}
                title="No documents found"
                description="Upload customer passports, identity records, or certificates from here or a customer details page."
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Name</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Size</TableHead>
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
                          <span className="truncate">
                            {doc.originalFileName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {canAccessCustomers ? (
                          <Link
                            href={`/admin/customers/${doc.customerId}`}
                            className="text-sm font-medium text-[#0043A7] hover:underline"
                          >
                            {doc.customerName || "View Customer"}
                          </Link>
                        ) : (
                          <span className="text-sm text-[#64748B]">
                            {doc.customerName || "Customer"}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{doc.fileType}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-[#64748B]">
                        {formatBytes(doc.fileSize)}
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
                            onClick={() => setDeleteTarget(doc)}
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

      {/* Upload Document Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Customer Document</DialogTitle>
            <DialogDescription>
              Select a customer and upload PDF, JPG, JPEG, or PNG files (max 10
              MB each).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select
                value={uploadCustomerId}
                onValueChange={setUploadCustomerId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a customer..." />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.fullName} ({c.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vault-files">Files</Label>
              <Input
                id="vault-files"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(e) => setUploadFiles(e.target.files)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={uploading}>
                {uploading ? "Uploading..." : "Upload"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Document"
        description={`Are you sure you want to permanently delete "${deleteTarget?.originalFileName ?? "this document"}"?`}
        confirmLabel="Delete Document"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
