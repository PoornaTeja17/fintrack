import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";

import api from "../services/api";
import type { Transaction, TransactionCreate } from "../types";

const initialForm: TransactionCreate = {
  title: "",
  amount: 0,
  type: "expense",
  category: "Food",
  date: new Date().toISOString().split("T")[0],
  description: "",
};

const categories = [
  "Food",
  "Shopping",
  "Transport",
  "Entertainment",
  "Housing",
  "Health",
  "Salary",
  "Freelance",
  "Other",
];

interface TransactionsProps {
  openForm: boolean;
  onFormOpened: () => void;
}

export default function Transactions({
  openForm,
  onFormOpened,
}: TransactionsProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [form, setForm] = useState<TransactionCreate>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function fetchTransactions() {
    const response = await api.get("/transactions");
    setTransactions(response.data);
  }

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    if (openForm) {
      setForm(initialForm);
      setEditingId(null);
      setShowForm(true);
      onFormOpened();
    }
  }, [openForm, onFormOpened]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      if (editingId !== null) {
        await api.put(`/transactions/${editingId}`, form);
      } else {
        await api.post("/transactions", form);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchTransactions();
    } catch (error) {
      console.error("Failed to save transaction:", error);
      alert("Could not save transaction. Please try again.");
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this transaction?")) return;

    try {
      await api.delete(`/transactions/${id}`);
      await fetchTransactions();
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      alert("Could not delete transaction.");
    }
  }

  function handleEdit(transaction: Transaction) {
    setForm({
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      description: transaction.description || "",
    });

    setEditingId(transaction.id);
    setShowForm(true);
  }

  function resetFilters() {
    setTypeFilter("all");
    setCategoryFilter("all");
    setStartDate("");
    setEndDate("");
  }

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesType =
        typeFilter === "all" || transaction.type === typeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        transaction.category === categoryFilter;

      const matchesStartDate =
        !startDate || transaction.date >= startDate;

      const matchesEndDate =
        !endDate || transaction.date <= endDate;

      return (
        matchesType &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [transactions, typeFilter, categoryFilter, startDate, endDate]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const filtersActive =
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    startDate !== "" ||
    endDate !== "";

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <p className="eyebrow">FINANCIAL ACTIVITY</p>
          <h1>Transactions</h1>
          <p className="page-subtitle">
            Manage your income and expenses.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setForm(initialForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          <Plus size={18} /> Add Transaction
        </button>
      </header>

      {showForm && (
        <form className="panel transaction-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Transaction" : "New Transaction"}</h3>

          <div className="form-grid">
            <label>
              Title
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="e.g. Grocery shopping"
              />
            </label>

            <label>
              Amount (₹)
              <input
                required
                min="0.01"
                type="number"
                step="0.01"
                value={form.amount || ""}
                onChange={(e) =>
                  setForm({ ...form, amount: Number(e.target.value) })
                }
              />
            </label>

            <label>
              Type
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as "income" | "expense",
                  })
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({ ...form, date: e.target.value })
                }
              />
            </label>

            <label>
              Description
              <input
                value={form.description || ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Optional notes"
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {editingId ? "Save Changes" : "Add Transaction"}
            </button>
          </div>
        </form>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>All Transactions</h3>
            <p>
              Showing {filteredTransactions.length} of{" "}
              {transactions.length} transactions
            </p>
          </div>
        </div>

        <div className="transaction-filters">
          <label>
            Type
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label>
            Category
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            From
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>

          {filtersActive && (
            <button
              type="button"
              className="secondary-button clear-filters-button"
              onClick={resetFilters}
            >
              <X size={15} /> Clear Filters
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="empty-state">
            No matching transactions found. Try changing your filters.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <strong>{transaction.title}</strong>
                      <small>{transaction.type}</small>
                    </td>
                    <td>{transaction.category}</td>
                    <td>{transaction.date}</td>
                    <td
                      className={
                        transaction.type === "income"
                          ? "amount-income"
                          : "amount-expense"
                      }
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          title="Edit"
                          onClick={() => handleEdit(transaction)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Delete"
                          onClick={() => handleDelete(transaction.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
