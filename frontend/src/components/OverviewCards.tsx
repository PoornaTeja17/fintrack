import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type { Summary } from "../types";

interface OverviewCardsProps {
  summary: Summary;
}

export default function OverviewCards({ summary }: OverviewCardsProps) {
  const cards = [
    {
      title: "Total Balance",
      amount: summary.balance,
      icon: Wallet,
      color: "purple",
    },
    {
      title: "Total Income",
      amount: summary.total_income,
      icon: ArrowDownLeft,
      color: "green",
    },
    {
      title: "Total Expenses",
      amount: summary.total_expenses,
      icon: ArrowUpRight,
      color: "orange",
    },
  ];

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="overview-cards">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className="overview-card" key={card.title}>
            <div className="card-top">
              <span>{card.title}</span>
              <div className={`card-icon ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>

            <h2>{formatCurrency(card.amount)}</h2>
            <p className="card-caption">All-time overview</p>
          </div>
        );
      })}
    </div>
  );
}
