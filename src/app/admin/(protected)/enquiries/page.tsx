import { EnquiriesManager } from "@/components/enquiries/enquiries-manager";
import { AccessDenied } from "@/components/layout/permission-guard";
import { getCurrentAdmin } from "@/lib/auth/session";
import { hasModulePermission } from "@/lib/permissions";
import { MODULES } from "@/types/permissions";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  const admin = await getCurrentAdmin();
  if (!hasModulePermission(admin, MODULES.ENQUIRIES)) {
    return <AccessDenied />;
  }

  return <EnquiriesManager />;
}
