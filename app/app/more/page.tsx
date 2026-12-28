import type { Metadata } from "next";
import MoreMenu from "@/components/layout/MoreMenu";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "More",
};

export default function MorePage() {
  return (
    <div>
      <PageHeader
        title="More"
        description="Manage the rest of your NOCFI experience."
      />

      <MoreMenu />
    </div>
  );
}