
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import api from "../services/api";
import type { Summary, Transaction, Budget } from "../types";

import OverviewCards from "../components/OverviewCards";
import RecentTransactions from "../components/RecentTransactions";
import SpendingChart from "../components/SpendingChart";
import BudgetOverview from "../components/BudgetOverview";

interface DashboardProps {
  onAddTransaction: () => void;
}

export default function Dashboard({ onAddTransaction }: DashboardProps) {
  const [summary, setSummary] = useState<Summary>({
    total_income: 0,
    total_expenses: 0,
    balance: 0,
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const today = new Date();

        const [summaryResponse, transactionsResponse, budgetsResponse] =
          await Promise.all([
            api.get("/summary"),
            api.get("/transactions"),
            api.get("/budgets", {
              params: {
                month: today.getMonth() + 1,
                year: today.getFullYear(),
              },
            }),
          ]);

        setSummary(summaryResponse.data);
        setTransactions(transactionsResponse.data);
        setBudgets(budgetsResponse.data);
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Here's what's happening with your money.
          </p>
        </div>

        <button className="primary-button" onClick={onAddTransaction}>
          <Plus size={18} />
          Add Transaction
        </button>
      </header>

      {loading ? (
        <div className="loading-state">Loading your financial data...</div>
      ) : (
        <>
          <OverviewCards summary={summary} />

          <div className="dashboard-grid">
            <SpendingChart transactions={transactions} />
            <BudgetOverview
              budgets={budgets}
              transactions={transactions}
            />
          </div>

          <RecentTransactions transactions={transactions} />
        </>
      )}
    </main>
  );
}
