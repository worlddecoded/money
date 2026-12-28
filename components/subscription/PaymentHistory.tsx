import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import type { PaymentRecord } from "./types";

type Props = {
  payments: PaymentRecord[];
};

export default function PaymentHistory({ payments }: Props) {
  if (!payments.length) {
    return (
      <Card title="Payment history">
        <EmptyState
          title="No payments yet"
          description="Your subscription payments will appear here."
        />
      </Card>
    );
  }

  return (
    <Card title="Payment history">
      <div className="nocfi-payment-list">
        {payments.map((payment) => (
          <div className="nocfi-payment-row" key={payment.id}>
            <div>
              <strong>
                {new Intl.NumberFormat("en-NG", {
                  style: "currency",
                  currency: payment.currency,
                  maximumFractionDigits: 2,
                }).format(payment.amount)}
              </strong>

              <small>
                {new Date(payment.created_at).toLocaleDateString("en-NG")}
              </small>

              <small>Reference: {payment.reference}</small>
            </div>

            <Badge
              variant={
                payment.status === "successful"
                  ? "success"
                  : payment.status === "pending"
                    ? "warning"
                    : "danger"
              }
            >
              {payment.status}
            </Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}