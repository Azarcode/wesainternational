import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { AccessDenied } from "@/components/layout/permission-guard";
import { getCurrentAdmin } from "@/lib/auth/session";
import { hasModulePermission } from "@/lib/permissions";
import { MODULES } from "@/types/permissions";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!hasModulePermission(admin, MODULES.CUSTOMERS)) {
    return <AccessDenied />;
  }

  const { id } = await params;
  return <CustomerDetailView customerId={id} />;
}
