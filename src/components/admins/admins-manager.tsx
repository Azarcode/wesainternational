"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  KeyRound,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { PasswordInput } from "@/components/ui/password-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
  createStaffSchema,
  resetStaffPasswordSchema,
  updateStaffSchema,
  type CreateStaffInput,
  type ResetStaffPasswordInput,
  type UpdateStaffInput,
} from "@/lib/validations/admin";
import type { AdminUserDto } from "@/types/entities";
import {
  MODULE_OPTIONS,
  type ModulePermission,
} from "@/types/permissions";

function ModuleChecklist({
  selected,
  onChange,
}: {
  selected: ModulePermission[];
  onChange: (next: ModulePermission[]) => void;
}) {
  function toggleModule(moduleKey: ModulePermission, checked: boolean) {
    if (checked) {
      onChange(Array.from(new Set([...selected, moduleKey])));
    } else {
      onChange(selected.filter((item) => item !== moduleKey));
    }
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {MODULE_OPTIONS.map((mod) => {
        const isChecked = selected.includes(mod.key);
        return (
          <label
            key={mod.key}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-3 transition-colors hover:border-[#0043A7]/40 hover:bg-[#EEF4FF]/40"
          >
            <Checkbox
              className="mt-0.5"
              checked={isChecked}
              onCheckedChange={(checked) =>
                toggleModule(mod.key, checked === true)
              }
            />
            <div className="space-y-0.5">
              <span className="block text-sm font-medium text-[#172033]">
                {mod.label}
              </span>
              <span className="block text-xs text-[#64748B]">
                {mod.description}
              </span>
            </div>
          </label>
        );
      })}
    </div>
  );
}

const MODULE_LABELS = new Map<ModulePermission, string>(
  MODULE_OPTIONS.map((m) => [m.key, m.label])
);

export function AdminsManager() {
  const [staffList, setStaffList] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createModules, setCreateModules] = useState<ModulePermission[]>([]);

  const [editTarget, setEditTarget] = useState<AdminUserDto | null>(null);
  const [permTarget, setPermTarget] = useState<AdminUserDto | null>(null);
  const [editingModules, setEditingModules] = useState<ModulePermission[]>([]);
  const [savingModules, setSavingModules] = useState(false);

  const [resetTarget, setResetTarget] = useState<AdminUserDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadStaff = useCallback(async () => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);

    const { data } = await apiRequest<{ staff: AdminUserDto[] }>(
      `/api/admins?${params.toString()}`
    );
    return data.staff;
  }, [debouncedSearch]);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const staff = await loadStaff();
      setStaffList(staff);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load staff accounts"
      );
    } finally {
      setLoading(false);
    }
  }, [loadStaff]);

  useEffect(() => {
    let active = true;
    loadStaff()
      .then((staff) => {
        if (active) setStaffList(staff);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to load staff accounts"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadStaff]);

  const createForm = useForm({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      permissions: [] as ModulePermission[],
      isActive: true,
    },
  });

  const editForm = useForm({
    resolver: zodResolver(updateStaffSchema),
  });

  const resetForm = useForm<ResetStaffPasswordInput>({
    resolver: zodResolver(resetStaffPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  async function handleCreateSubmit(values: CreateStaffInput) {
    try {
      const { message } = await apiRequest<AdminUserDto>("/api/admins", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          permissions: createModules,
        }),
      });
      toast.success(message || "Staff account created");
      setCreateOpen(false);
      createForm.reset();
      setCreateModules([]);
      void fetchStaff();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create staff account"
      );
    }
  }

  function openEditModal(staff: AdminUserDto) {
    setEditTarget(staff);
    editForm.reset({
      name: staff.name,
      email: staff.email,
      phone: staff.phone ?? "",
    });
  }

  async function handleEditSubmit(values: UpdateStaffInput) {
    if (!editTarget) return;
    try {
      const { message } = await apiRequest<AdminUserDto>(
        `/api/admins/${editTarget.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            phone: values.phone ?? "",
          }),
        }
      );
      toast.success(message || "Staff updated");
      setEditTarget(null);
      void fetchStaff();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update staff"
      );
    }
  }

  function openModulesModal(staff: AdminUserDto) {
    setPermTarget(staff);
    setEditingModules(staff.permissions);
  }

  async function handleSaveModules() {
    if (!permTarget) return;
    setSavingModules(true);
    try {
      const { message } = await apiRequest<AdminUserDto>(
        `/api/admins/${permTarget.id}/permissions`,
        {
          method: "PATCH",
          body: JSON.stringify({ permissions: editingModules }),
        }
      );
      toast.success(message || "Assigned modules updated");
      setPermTarget(null);
      void fetchStaff();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update modules"
      );
    } finally {
      setSavingModules(false);
    }
  }

  async function handleToggleStatus(staff: AdminUserDto, nextActive: boolean) {
    try {
      const { message } = await apiRequest<AdminUserDto>(
        `/api/admins/${staff.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextActive }),
        }
      );
      toast.success(
        message ||
          (nextActive ? "Staff account activated" : "Staff account deactivated")
      );
      setStaffList((prev) =>
        prev.map((item) =>
          item.id === staff.id ? { ...item, isActive: nextActive } : item
        )
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    }
  }

  async function handleResetPasswordSubmit(values: ResetStaffPasswordInput) {
    if (!resetTarget) return;
    try {
      const { message } = await apiRequest(
        `/api/admins/${resetTarget.id}/reset-password`,
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      );
      toast.success(message || "Password reset successfully");
      setResetTarget(null);
      resetForm.reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to reset password"
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#172033]">
            Staff &amp; Module Access
          </h2>
          <p className="text-sm text-[#64748B]">
            Create Staff accounts, assign accessible modules, and manage account
            status.
          </p>
        </div>

        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Staff Account
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <Input
              placeholder="Search staff by name, email, or phone..."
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
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : staffList.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Shield}
                title="No staff accounts found"
                description="Create a staff account and select the modules they are allowed to access."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Member</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Assigned Modules</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffList.map((staff) => (
                  <TableRow key={staff.id}>
                    <TableCell>
                      <div className="font-medium text-[#172033]">
                        {staff.name}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {staff.email}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[#64748B]">
                      {staff.phone || "—"}
                    </TableCell>
                    <TableCell>
                      {staff.permissions.length === 0 ? (
                        <span className="text-xs text-[#64748B]">
                          None assigned
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {staff.permissions.map((mod) => (
                            <Badge key={mod} variant="default">
                              {MODULE_LABELS.get(mod) ?? mod}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={staff.isActive}
                          onCheckedChange={(checked) =>
                            handleToggleStatus(staff, checked)
                          }
                          aria-label={`Toggle ${staff.name} active status`}
                        />
                        <Badge
                          variant={staff.isActive ? "success" : "secondary"}
                        >
                          {staff.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-[#64748B]">
                      {formatDate(staff.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openModulesModal(staff)}
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#0043A7]" />
                          Modules
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Edit Staff Details"
                          onClick={() => openEditModal(staff)}
                        >
                          <Pencil className="h-4 w-4 text-[#0043A7]" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title="Reset Password"
                          onClick={() => {
                            setResetTarget(staff);
                            resetForm.reset();
                          }}
                        >
                          <KeyRound className="h-4 w-4 text-amber-600" />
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

      {/* Create Staff Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-[#0043A7]" />
              Create Staff Account
            </DialogTitle>
            <DialogDescription>
              Select the modules this staff member is permitted to access.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="staff-name">Full Name</Label>
                <Input id="staff-name" {...createForm.register("name")} />
                {createForm.formState.errors.name ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="staff-phone">Phone Number (optional)</Label>
                <Input
                  id="staff-phone"
                  placeholder="Optional"
                  {...createForm.register("phone")}
                />
                {createForm.formState.errors.phone ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="staff-email">Email Address</Label>
                <Input
                  id="staff-email"
                  type="email"
                  {...createForm.register("email")}
                />
                {createForm.formState.errors.email ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="staff-password">Initial Password</Label>
                <PasswordInput
                  id="staff-password"
                  {...createForm.register("password")}
                />
                {createForm.formState.errors.password ? (
                  <p className="text-xs text-red-600">
                    {createForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assigned Modules</Label>
              <ModuleChecklist
                selected={createModules}
                onChange={setCreateModules}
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
                  ? "Creating..."
                  : "Create Staff"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Staff Details Dialog */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Staff Profile</DialogTitle>
            <DialogDescription>
              Update profile details for {editTarget?.name}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-staff-name">Full Name</Label>
              <Input id="edit-staff-name" {...editForm.register("name")} />
              {editForm.formState.errors.name ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.name.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-staff-email">Email Address</Label>
              <Input
                id="edit-staff-email"
                type="email"
                {...editForm.register("email")}
              />
              {editForm.formState.errors.email ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.email.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-staff-phone">Phone Number (optional)</Label>
              <Input
                id="edit-staff-phone"
                placeholder="Optional"
                {...editForm.register("phone")}
              />
              {editForm.formState.errors.phone ? (
                <p className="text-xs text-red-600">
                  {editForm.formState.errors.phone.message}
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
                {editForm.formState.isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Assigned Modules Dialog */}
      <Dialog
        open={Boolean(permTarget)}
        onOpenChange={(open) => !open && setPermTarget(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Assigned Modules</DialogTitle>
            <DialogDescription>
              Select which modules {permTarget?.name} ({permTarget?.email}) can
              access.
            </DialogDescription>
          </DialogHeader>
          <ModuleChecklist
            selected={editingModules}
            onChange={setEditingModules}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPermTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={savingModules}
              onClick={handleSaveModules}
            >
              {savingModules ? "Saving..." : "Save Modules"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Staff Password</DialogTitle>
            <DialogDescription>
              Set a new password for {resetTarget?.name}. Existing active
              sessions will be signed out.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={resetForm.handleSubmit(handleResetPasswordSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="reset-pw">New Password</Label>
              <PasswordInput
                id="reset-pw"
                {...resetForm.register("password")}
              />
              {resetForm.formState.errors.password ? (
                <p className="text-xs text-red-600">
                  {resetForm.formState.errors.password.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reset-pw-confirm">Confirm Password</Label>
              <PasswordInput
                id="reset-pw-confirm"
                {...resetForm.register("confirmPassword")}
              />
              {resetForm.formState.errors.confirmPassword ? (
                <p className="text-xs text-red-600">
                  {resetForm.formState.errors.confirmPassword.message}
                </p>
              ) : null}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={resetForm.formState.isSubmitting}
              >
                {resetForm.formState.isSubmitting
                  ? "Resetting..."
                  : "Reset Password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
