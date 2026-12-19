import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { Transaction } from "../types";

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export default function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <section className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <h3>Recent Transactions</h3>
          <p>Your latest financial activity</p>
        </div>
        <span className="view-all">View all</span>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          No transactions yet. Add your first transaction to get started.
        </div>
      ) : (
        <div className="transaction-list">
          {transactions.slice(0, 5).map((transaction) => {
            const isIncome = transaction.type === "income";

            return (
              <div className="transaction-row" key={transaction.id}>
                <div className={`transaction-icon ${isIncome ? "income" : "expense"}`}>
                  {isIncome ? (
                    <ArrowDownLeft size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )}
                </div>

                <div className="transaction-info">
                  <strong>{transaction.title}</strong>
                  <span>{transaction.category} · {transaction.date}</span>
                </div>

                <strong className={isIncome ? "amount-income" : "amount-expense"}>
                  {isIncome ? "+" : "-"}{formatCurrency(transaction.amount)}
                </strong>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
