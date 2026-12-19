import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { Transaction } from "../types";

interface SpendingChartProps {
  transactions: Transaction[];
}

export default function SpendingChart({
  transactions,
}: SpendingChartProps) {
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);
      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      income: monthTransactions
        .filter((transaction) => transaction.type === "income")
        .reduce((sum, transaction) => sum + transaction.amount, 0),
      expenses: monthTransactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((sum, transaction) => sum + transaction.amount, 0),
    };
  });

  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>Income vs Expenses</h3>
          <p>Your financial activity over the last 6 months</p>
        </div>

        <div className="chart-legend">
          <span><i className="legend-income" /> Income</span>
          <span><i className="legend-expense" /> Expenses</span>
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} barGap={8}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ee" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `₹${value / 1000}k`}
            />
            <Tooltip
              formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
            />
            <Bar dataKey="income" fill="#279b75" radius={[5, 5, 0, 0]} />
            <Bar dataKey="expenses" fill="#f0a36b" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
