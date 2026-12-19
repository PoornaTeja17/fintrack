
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Analytics from "./pages/Analytics";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [openTransactionForm, setOpenTransactionForm] = useState(false);

  function handleAddTransaction() {
    setActivePage("Transactions");
    setOpenTransactionForm(true);
  }

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="main-content">
        {activePage === "Overview" && (
          <Dashboard onAddTransaction={handleAddTransaction} />
        )}

        {activePage === "Transactions" && (
          <Transactions
            openForm={openTransactionForm}
            onFormOpened={() => setOpenTransactionForm(false)}
          />
        )}

        {activePage === "Budgets" && <Budgets />}
        {activePage === "Analytics" && <Analytics />}
      </main>
    </div>
  );
}

export default App;
