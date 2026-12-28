"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import LocalTransactionManager from "@/components/transactions/LocalTransactionManager";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function TransactionsPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading transactions...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Transactions"
        description="Transactions are synchronized with your Google Sheet and cached on this device."
        action={
          <Link href="/app/transactions/new" className="nocfi-add-button">
            <Plus size={17} />
            Add transaction
          </Link>
        }
      />
      <LocalTransactionManager
        userId={userId}
        accounts={[]}
        categories={[]}
      />
    </div>
  );
}