import type { EnquiryStatus } from "@/types/entities";
import { Badge, type BadgeProps } from "./badge";

const STATUS_VARIANT_MAP: Record<EnquiryStatus, BadgeProps["variant"]> = {
  Pending: "warning",
  Contacted: "default",
  "In Progress": "indigo",
  Completed: "success",
  Rejected: "danger",
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  return (
    <Badge variant={STATUS_VARIANT_MAP[status] ?? "secondary"}>
      {status}
    </Badge>
  );
}
