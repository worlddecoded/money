"use client";

import LocalReports from "@/components/reports/LocalReports";
import { useDeviceSession } from "@/hooks/useDeviceSession";

export default function ReportsPage() {
  const { userId, ready } = useDeviceSession();

  if (!ready) return <div className="p-6">Loading reports...</div>;
  if (!userId) return <div className="p-6">No saved device session.</div>;

  return (
    <LocalReports
      userId={userId}
      currency="NGN"
      categories={[]}
    />
  );
}