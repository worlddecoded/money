"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import type { CategoryReport } from "./types";

const COLORS = [
  "var(--chart-1)",
  "#ED985F",
  "#3978A8",
  "#70A68B",
  "#9B83BB",
  "#D9B75E",
  "#8995A3",
];

type Props = {
  data: CategoryReport[];
};

export default function ExpenseCategoryChart({ data }: Props) {
  return (
    <Card
      title="Expenses by category"
      description="See which categories account for your spending."
    >
      {data.length ? (
        <div className="nocfi-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {data.map((item, index) => (
                  <Cell
                    key={item.category}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState
          title="No spending data"
          description="Your category breakdown will appear here."
        />
      )}
    </Card>
  );
}