import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";
import api from "../services/api";
import type { Transaction } from "../types";

const COLORS = [
  "#5b9b78",
  "#e5a15c",
  "#7295c5",
  "#a68bc5",
  "#d47777",
  "#64aaa9",
  "#b2a16b",
  "#8993a5",
];

export default function Analytics() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const response = await api.get("/transactions");
        setTransactions(response.data);
      } catch {
        setError("Unable to load analytics data. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchTransactions();
  }, []);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(`${item.date}T00:00:00`);

      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      income: monthTransactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0),
      expenses: monthTransactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0),
    };
  });

  const categoryMap = transactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((result, item) => {
      result[item.category] = (result[item.category] || 0) + item.amount;
      return result;
    }, {});

  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const highestCategory = categoryData[0];

  const averageMonthlyExpense =
    expenses /
    Math.max(
      1,
      new Set(
        transactions
          .filter((item) => item.type === "expense")
          .map((item) => item.date.substring(0, 7))
      ).size
    );

  const hasTransactions = transactions.length > 0;

  if (loading) {
    return <div className="loading-state">Loading analytics...</div>;
  }

  return (
    <main className="main-content analytics-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL INSIGHTS</p>
          <h1>Analytics</h1>
          <p className="page-subtitle">
            Understand your spending habits and financial performance.
          </p>
        </div>
      </header>

      {error && <p className="error-message">{error}</p>}

      <section className="analytics-summary-grid">
        <div className="analytics-stat-card">
          <div className="analytics-stat-icon income-icon">
            <TrendingUp size={20} />
          </div>
          <span>Total Income</span>
          <h2>{formatCurrency(income)}</h2>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon expense-icon">
            <TrendingDown size={20} />
          </div>
          <span>Total Expenses</span>
          <h2>{formatCurrency(expenses)}</h2>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon savings-icon">
            <Wallet size={20} />
          </div>
          <span>Net Savings</span>
          <h2 className={savings < 0 ? "negative-value" : ""}>
            {formatCurrency(savings)}
          </h2>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon rate-icon">
            <PiggyBank size={20} />
          </div>
          <span>Savings Rate</span>
          <h2>{savingsRate.toFixed(1)}%</h2>
        </div>
      </section>

      <section className="analytics-chart-grid">
        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Income vs Expenses</h3>
              <p>Monthly financial trends · Last 6 months</p>
            </div>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barGap={8}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0ee"
                />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value / 1000}k`}
                />
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value))
                  }
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#5b9b78"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#e5a15c"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Expense Breakdown</h3>
              <p>Spending by category · All recorded transactions</p>
            </div>
          </div>

          {categoryData.length === 0 ? (
            <div className="analytics-empty">No expense data available yet.</div>
          ) : (
            <>
              <div className="analytics-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="58%"
                      outerRadius="85%"
                      paddingAngle={3}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) =>
                        formatCurrency(Number(value))
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="analytics-category-list">
                {categoryData.map((item, index) => (
                  <div className="analytics-category-row" key={item.name}>
                    <div className="category-name">
                      <span
                        className="category-dot"
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.name}
                    </div>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="analytics-insights-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Financial Insights</h3>
            <p>A quick look at your financial activity.</p>
          </div>
        </div>

        {!hasTransactions ? (
          <div className="analytics-empty">
            Add transactions to generate financial insights.
          </div>
        ) : (
          <div className="insights-grid">
            <div className="insight-item">
              <span>Highest Spending Category</span>
              <strong>{highestCategory?.name || "N/A"}</strong>
              <p>
                {highestCategory
                  ? formatCurrency(highestCategory.value)
                  : "No expense data"}
              </p>
            </div>

            <div className="insight-item">
              <span>Average Monthly Expenses</span>
              <strong>{formatCurrency(averageMonthlyExpense)}</strong>
              <p>Based on months with recorded expenses</p>
            </div>

            <div className="insight-item">
              <span>Overall Savings Rate</span>
              <strong>{savingsRate.toFixed(1)}%</strong>
              <p>
                {savingsRate >= 20
                  ? "You are saving at least 20% of your income."
                  : savingsRate >= 0
                    ? "There is room to improve your savings rate."
                    : "Your expenses exceed your recorded income."}
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
