"use client";

import PageHeader from "@/components/layout/PageHeader";
import LocalFinanceManager from "@/components/local/LocalFinanceManager";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function CategoriesPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading categories...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Categories"
        description="Organise income and expenses. Categories are stored on this device."
      />
      <LocalFinanceManager kind="category" userId={userId} />
    </div>
  );
}