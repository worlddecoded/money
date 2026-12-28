"use client";

import PageHeader from "@/components/layout/PageHeader";
import LocalFinanceManager from "@/components/local/LocalFinanceManager";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function GoalsPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading goals...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Savings goals"
        description="Track savings targets. Goals are stored on this device."
      />
      <LocalFinanceManager kind="goal" userId={userId} />
    </div>
  );
}