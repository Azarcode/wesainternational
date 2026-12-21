import { AccessDenied } from "@/components/layout/permission-guard";
import { PackagesManager } from "@/components/packages/packages-manager";
import { getCurrentAdmin } from "@/lib/auth/session";
import { hasModulePermission } from "@/lib/permissions";
import { MODULES } from "@/types/permissions";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const admin = await getCurrentAdmin();
  if (!hasModulePermission(admin, MODULES.PACKAGES)) {
    return <AccessDenied />;
  }

  return <PackagesManager />;
}
