from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import engine, Base, get_db
from app import models, schemas, crud

Base.metadata.create_all(bind=engine)

app = FastAPI(title="FinTrack API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to FinTrack API"}


@app.get("/api/transactions", response_model=list[schemas.TransactionResponse])
def list_transactions(db: Session = Depends(get_db)):
    return crud.get_transactions(db)


@app.post("/api/transactions", response_model=schemas.TransactionResponse)
def add_transaction(
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db)
):
    return crud.create_transaction(db, transaction)


@app.put("/api/transactions/{transaction_id}", response_model=schemas.TransactionResponse)
def edit_transaction(
    transaction_id: int,
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db)
):
    result = crud.update_transaction(db, transaction_id, transaction)
    if result is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return result


@app.delete("/api/transactions/{transaction_id}")
def remove_transaction(transaction_id: int, db: Session = Depends(get_db)):
    if not crud.delete_transaction(db, transaction_id):
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"message": "Transaction deleted successfully"}


@app.get("/api/budgets", response_model=list[schemas.BudgetResponse])
def list_budgets(month: int, year: int, db: Session = Depends(get_db)):
    return crud.get_budgets(db, month, year)


@app.post("/api/budgets", response_model=schemas.BudgetResponse)
def add_budget(budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    return crud.create_budget(db, budget)


@app.get("/api/summary")
def get_summary(db: Session = Depends(get_db)):
    income = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.type == "income"
    ).scalar() or 0

    expenses = db.query(func.sum(models.Transaction.amount)).filter(
        models.Transaction.type == "expense"
    ).scalar() or 0

    return {
        "total_income": income,
        "total_expenses": expenses,
        "balance": income - expenses
    }
