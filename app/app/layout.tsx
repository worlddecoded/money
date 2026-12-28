import type { Metadata } from "next";
import OfflineAppGate from "@/components/auth/OfflineAppGate";

export const metadata: Metadata = {
  title: {
    default: "NOCFI",
    template: "%s | NOCFI",
  },
  description: "Track it. Understand it.",
};

export const dynamic = "force-dynamic";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OfflineAppGate>{children}</OfflineAppGate>;
}