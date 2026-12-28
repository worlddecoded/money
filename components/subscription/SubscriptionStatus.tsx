import Badge from "../ui/Badge";
import type { SubscriptionStatus as Status } from "./types";

const statusConfig: Record<
  Status,
  { label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
  inactive: { label: "Inactive", variant: "neutral" },
  active: { label: "Active", variant: "success" },
  past_due: { label: "Payment overdue", variant: "warning" },
  expired: { label: "Expired", variant: "danger" },
  cancelled: { label: "Cancelled", variant: "neutral" },
};

export default function SubscriptionStatus({
  status,
}: {
  status: Status;
}) {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}