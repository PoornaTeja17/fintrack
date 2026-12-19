# FinTrack — Personal Finance Tracker

FinTrack is a full-stack personal finance tracking application built to help users manage income, expenses, monthly budgets, and spending patterns.

## Features

- **Dashboard:** View total income, expenses, and balance.
- **Transaction Management:** Add, edit, delete, and view transactions.
- **Transaction Filters:** Filter by type, category, and date range.
- **Monthly Budgets:** Set category-wise budgets and monitor spending.
- **Analytics:** Visualize monthly financial trends and category-wise expenses.
- **Insights:** View savings rate, average monthly expenses, and highest spending category.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- Recharts
- Axios
- CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

**Testing**
- Pytest
- HTTPX

## Project Structure

```text
fintrack/
├── app/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── crud.py
├── frontend/
│   └── src/
├── tests/
│   └── test_api.py
└── README.md
