from sqlalchemy.orm import Session
from app import models, schemas


# Transactions

def get_transactions(db: Session):
    return db.query(models.Transaction).order_by(
        models.Transaction.date.desc()
    ).all()


def create_transaction(db: Session, transaction: schemas.TransactionCreate):
    db_transaction = models.Transaction(**transaction.dict())
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction


def get_transaction(db: Session, transaction_id: int):
    return db.query(models.Transaction).filter(
        models.Transaction.id == transaction_id
    ).first()


def update_transaction(
    db: Session,
    transaction_id: int,
    transaction: schemas.TransactionCreate
):
    db_transaction = get_transaction(db, transaction_id)

    if db_transaction is None:
        return None

    for key, value in transaction.dict().items():
        setattr(db_transaction, key, value)

    db.commit()
    db.refresh(db_transaction)
    return db_transaction


def delete_transaction(db: Session, transaction_id: int):
    db_transaction = get_transaction(db, transaction_id)

    if db_transaction is None:
        return False

    db.delete(db_transaction)
    db.commit()
    return True


# Budgets

def get_budgets(db: Session, month: int, year: int):
    return db.query(models.Budget).filter(
        models.Budget.month == month,
        models.Budget.year == year
    ).all()


def create_budget(db: Session, budget: schemas.BudgetCreate):
    db_budget = models.Budget(**budget.dict())
    db.add(db_budget)
    db.commit()
    db.refresh(db_budget)
    return db_budget
