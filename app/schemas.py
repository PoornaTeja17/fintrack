from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class TransactionCreate(BaseModel):
    title: str
    amount: float
    type: str
    category: str
    date: date
    description: Optional[str] = None


class TransactionResponse(TransactionCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)


class BudgetCreate(BaseModel):
    category: str
    amount: float
    month: int
    year: int


class BudgetResponse(BudgetCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
