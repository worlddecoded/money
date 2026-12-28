"use client";

import PageHeader from "@/components/layout/PageHeader";
import LocalFinanceManager from "@/components/local/LocalFinanceManager";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function BudgetsPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading budgets...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Budgets"
        description="Create spending limits. Budgets are stored on this device."
      />
      <LocalFinanceManager kind="budget" userId={userId} />
    </div>
  );
}