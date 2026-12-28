"use client";

import PageHeader from "@/components/layout/PageHeader";
import LocalFinanceManager from "@/components/local/LocalFinanceManager";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function AccountsPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading accounts...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Accounts"
        description="Manage cash, bank and wallet accounts. These are stored on this device."
      />
      <LocalFinanceManager kind="account" userId={userId} />
    </div>
  );
}