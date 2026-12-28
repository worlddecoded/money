"use client";

import Select from "../ui/Select";

type Props = {
  period: string;
  onPeriodChange: (value: string) => void;
};

export default function ReportFilters({
  period,
  onPeriodChange,
}: Props) {
  return (
    <div className="nocfi-report-filters">
      <Select
        label="Reporting period"
        value={period}
        onChange={(event) => onPeriodChange(event.target.value)}
        options={[
          { label: "Last 7 days", value: "7d" },
          { label: "Last 30 days", value: "30d" },
          { label: "This month", value: "month" },
          { label: "Last month", value: "last-month" },
          { label: "Last 3 months", value: "3m" },
          { label: "Last 6 months", value: "6m" },
          { label: "This year", value: "year" },
          { label: "All time", value: "all" },
        ]}
      />
    </div>
  );
}