export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  description?: string;
}

export interface TransactionCreate {
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  description?: string;
}

export interface Budget {
  id: number;
  category: string;
  amount: number;
  month: number;
  year: number;
}

export interface Summary {
  total_income: number;
  total_expenses: number;
  balance: number;
}
