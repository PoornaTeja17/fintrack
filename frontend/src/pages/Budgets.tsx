import { useEffect, useState } from "react";
import api from "../services/api";
import type { Budget, Transaction } from "../types";

const categories = [
  "Food",
  "Shopping",
  "Transport",
  "Entertainment",
  "Housing",
  "Health",
  "Other",
];

function Budgets() {
  const today = new Date();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [budgetResponse, transactionResponse] = await Promise.all([
        api.get("/budgets", { params: { month, year } }),
        api.get("/transactions"),
      ]);

      setBudgets(budgetResponse.data);
      setTransactions(transactionResponse.data);
      setError("");
    } catch {
      setError("Unable to load budgets. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getSpent = (budgetCategory: string) => {
    return transactions
      .filter((transaction) => {
        const transactionDate = new Date(`${transaction.date}T00:00:00`);
        return (
          transaction.type === "expense" &&
          transaction.category === budgetCategory &&
          transactionDate.getMonth() + 1 === month &&
          transactionDate.getFullYear() === year
        );
      })
      .reduce((total, transaction) => total + transaction.amount, 0);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const budgetAmount = Number(amount);

    if (!budgetAmount || budgetAmount <= 0) {
      setError("Please enter a valid budget amount.");
      return;
    }

    try {
      await api.post("/budgets", {
        category,
        amount: budgetAmount,
        month,
        year,
      });

      setAmount("");
      await fetchData();
    } catch {
      setError("Unable to save the budget. Please try again.");
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = budgets.reduce(
    (sum, budget) => sum + getSpent(budget.category),
    0
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">FINANCIAL PLANNING</span>
          <h1>Budgets</h1>
          <p>Set monthly spending limits and keep your expenses under control.</p>
        </div>
      </div>

      <div className="budget-summary-grid">
        <div className="budget-summary-card">
          <span>Total Budget</span>
          <h2>{formatCurrency(totalBudget)}</h2>
        </div>
        <div className="budget-summary-card">
          <span>Total Spent</span>
          <h2>{formatCurrency(totalSpent)}</h2>
        </div>
        <div className="budget-summary-card">
          <span>Remaining</span>
          <h2>{formatCurrency(totalBudget - totalSpent)}</h2>
        </div>
      </div>

      <section className="budget-form-section">
        <h2>Set a Monthly Budget</h2>
        <form onSubmit={handleSubmit} className="budget-form">
          <div className="form-group">
            <label htmlFor="budget-category">Category</label>
            <select
              id="budget-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="budget-amount">Monthly Limit (₹)</label>
            <input
              id="budget-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="e.g. 10000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <button type="submit" className="primary-button">
            Add Budget
          </button>
        </form>
      </section>

      <section className="budget-list-section">
        <div className="section-heading">
          <div>
            <h2>Monthly Budgets</h2>
            <p>
              {today.toLocaleString("en-IN", { month: "long" })} {year}
            </p>
          </div>
          <span>{budgets.length} budgets</span>
        </div>

        {error && <p className="error-message">{error}</p>}

        {loading ? (
          <p>Loading budgets...</p>
        ) : budgets.length === 0 ? (
          <div className="empty-state">
            <h3>No budgets set yet</h3>
            <p>Create your first monthly budget to start tracking spending.</p>
          </div>
        ) : (
          <div className="budget-list">
            {budgets.map((budget) => {
              const spent = getSpent(budget.category);
              const remaining = budget.amount - spent;
              const percentage = (spent / budget.amount) * 100;
              const progress = Math.min(percentage, 100);
              const exceeded = spent > budget.amount;

              return (
                <div className="budget-card" key={budget.id}>
                  <div className="budget-card-header">
                    <div>
                      <h3>{budget.category}</h3>
                      <p>
                        {formatCurrency(spent)} of{" "}
                        {formatCurrency(budget.amount)} spent
                      </p>
                    </div>
                    <span className={exceeded ? "budget-status exceeded" : "budget-status"}>
                      {exceeded ? "Over budget" : `${Math.round(percentage)}% used`}
                    </span>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${exceeded ? "over-limit" : ""}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="budget-card-footer">
                    <span>
                      {exceeded
                        ? `${formatCurrency(Math.abs(remaining))} over budget`
                        : `${formatCurrency(remaining)} remaining`}
                    </span>
                    <span>{formatCurrency(budget.amount)} limit</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Budgets;
