import { DocumentsManager } from "@/components/documents/documents-manager";
import { AccessDenied } from "@/components/layout/permission-guard";
import { getCurrentAdmin } from "@/lib/auth/session";
import { hasModulePermission } from "@/lib/permissions";
import { MODULES } from "@/types/permissions";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const admin = await getCurrentAdmin();
  if (!hasModulePermission(admin, MODULES.DOCUMENTS)) {
    return <AccessDenied />;
  }

  return <DocumentsManager />;
}
