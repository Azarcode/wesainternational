"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { apiRequest } from "@/lib/api-client";
import { getEffectiveModules } from "@/lib/permissions";
import {
  changeOwnPasswordSchema,
  type ChangeOwnPasswordInput,
} from "@/lib/validations/auth";
import { MODULE_OPTIONS } from "@/types/permissions";

export function SettingsView() {
  const { admin, isSuperAdmin } = useAdminAuth();
  const effectiveModules = getEffectiveModules(admin);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangeOwnPasswordInput>({
    resolver: zodResolver(changeOwnPasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ChangeOwnPasswordInput) {
    try {
      const { message } = await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success(message || "Password updated");
      reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update password"
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#172033]">
          Account Settings
        </h2>
        <p className="text-sm text-[#64748B]">
          Review your profile, assigned module access, and update your password.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-[#E2E8F0] lg:col-span-6">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0043A7]" />
              Profile &amp; Access
            </CardTitle>
            <CardDescription>
              Your role and assigned modules enforced by the backend
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#64748B]">Name</p>
                <p className="font-medium text-[#172033]">{admin.name}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Role</p>
                <Badge variant={isSuperAdmin ? "default" : "teal"}>
                  {isSuperAdmin ? "Super Admin" : "Staff"}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Email</p>
                <p className="font-medium text-[#172033]">{admin.email}</p>
              </div>
              {!isSuperAdmin && admin.phone ? (
                <div>
                  <p className="text-xs text-[#64748B]">Phone</p>
                  <p className="font-medium text-[#172033]">{admin.phone}</p>
                </div>
              ) : null}
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Assigned Modules
              </p>
              {isSuperAdmin ? (
                <p className="text-xs text-[#64748B]">
                  Super Admin has unrestricted access to every module and staff
                  management.
                </p>
              ) : effectiveModules.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No modules are currently assigned to your account.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {MODULE_OPTIONS.filter((mod) =>
                    effectiveModules.includes(mod.key)
                  ).map((mod) => (
                    <Badge key={mod.key} variant="default">
                      {mod.label}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E2E8F0] lg:col-span-6">
          <CardHeader className="border-b border-[#E2E8F0] pb-4">
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#0043A7]" />
              Change Password
            </CardTitle>
            <CardDescription>
              Update your account password (minimum 8 characters)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="current-password">Current Password</Label>
                <PasswordInput
                  id="current-password"
                  {...register("currentPassword")}
                />
                {errors.currentPassword ? (
                  <p className="text-xs text-red-600">
                    {errors.currentPassword.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password">New Password</Label>
                <PasswordInput
                  id="new-password"
                  {...register("newPassword")}
                />
                {errors.newPassword ? (
                  <p className="text-xs text-red-600">
                    {errors.newPassword.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <PasswordInput
                  id="confirm-password"
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword ? (
                  <p className="text-xs text-red-600">
                    {errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
