import type { Metadata } from "next";
import SetupFlow from "@/components/setup/SetupFlow";

export const metadata: Metadata = { title: "Set up", robots: { index: false } };

export default function SetupPage() {
  return <SetupFlow />;
}
