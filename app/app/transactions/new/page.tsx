"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import LocalNewTransaction from "@/components/transactions/LocalNewTransaction";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function NewTransactionPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="New transaction"
        description="Saved on this device first; backed up to Google Sheets when online."
        action={
          <Link href="/app/transactions" className="nocfi-add-button">
            <ArrowLeft size={17} />
            Back
          </Link>
        }
      />
      <div className="nocfi-card">
        <LocalNewTransaction userId={userId} />
      </div>
    </div>
  );
}