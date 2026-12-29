"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import Card from "../ui/Card";
import type { MonthlyReport } from "./types";

type Props = {
  data: MonthlyReport[];
};

export default function IncomeExpenseChart({ data }: Props) {
  return (
    <Card
      title="Income vs expenses"
      description="Compare your monthly income and spending."
    >
      <div className="nocfi-chart-container">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="income"
                name="Income"
                fill="var(--chart-1)"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#ED985F"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="nocfi-chart-empty">No report data available.</p>
        )}
      </div>
    </Card>
  );
}