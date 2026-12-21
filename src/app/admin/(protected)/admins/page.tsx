import { AdminsManager } from "@/components/admins/admins-manager";
import { AccessDenied } from "@/components/layout/permission-guard";
import { getCurrentAdmin } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminsPage() {
  const admin = await getCurrentAdmin();
  if (!isSuperAdmin(admin)) {
    return (
      <AccessDenied
        title="Super Admin Only"
        message="Only the Super Admin can manage staff accounts and permissions."
      />
    );
  }

  return <AdminsManager />;
}
