import Badge from "../ui/Badge";
import type { SubscriptionStatus as Status } from "./types";

const statusConfig: Record<
  Status,
  { label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
  active: { label: "Active", variant: "success" },
  pending: { label: "Payment pending", variant: "warning" },
  expired: { label: "Expired", variant: "danger" },
  grace_period: { label: "Grace period", variant: "warning" },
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