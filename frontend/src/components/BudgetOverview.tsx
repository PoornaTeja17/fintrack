import type { Budget, Transaction } from "../types";

interface BudgetOverviewProps {
  budgets: Budget[];
  transactions: Transaction[];
}

export default function BudgetOverview({
  budgets,
  transactions,
}: BudgetOverviewProps) {
  const currentDate = new Date();

  const currentMonthTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.date + "T00:00:00");

    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear() &&
      transaction.type === "expense"
    );
  });

  const budgetData = budgets.map((budget) => {
    const spent = currentMonthTransactions
      .filter((transaction) => transaction.category === budget.category)
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    const percentage = budget.amount > 0
      ? (spent / budget.amount) * 100
      : 0;

    return {
      ...budget,
      spent,
      percentage: Math.min(percentage, 100),
      exceeded: spent > budget.amount,
    };
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <section className="panel budget-panel">
      <div className="panel-heading">
        <div>
          <h3>Monthly Budgets</h3>
          <p>Track your spending limits</p>
        </div>
      </div>

      {budgetData.length === 0 ? (
        <div className="empty-state">
          No budgets set yet. Create a budget to track your spending.
        </div>
      ) : (
        <div className="budget-list">
          {budgetData.map((budget) => (
            <div className="budget-item" key={budget.id}>
              <div className="budget-label">
                <strong>{budget.category}</strong>
                <span>
                  {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                </span>
              </div>

              <div className="budget-track">
                <div
                  className={`budget-progress ${budget.exceeded ? "over-budget" : ""}`}
                  style={{ width: `${budget.percentage}%` }}
                />
              </div>

              {budget.exceeded && (
                <small className="budget-warning">Budget exceeded</small>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
