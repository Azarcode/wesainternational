import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/layout/admin-shell";
import { AdminAuthProvider } from "@/hooks/use-admin-auth";
import { getCurrentAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminAuthProvider admin={admin}>
      <AdminShell admin={admin}>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
