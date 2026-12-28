import PaymentResult from "@/components/subscription/PaymentResult";

type Props = {
  searchParams: Promise<{ status?: string; transaction_id?: string }>;
};

export default async function PaymentCallbackPage({ searchParams }: Props) {
  const { status, transaction_id } = await searchParams;

  return <PaymentResult status={status} transactionId={transaction_id} />;
}
