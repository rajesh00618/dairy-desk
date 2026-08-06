from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.get("")
def list_expenses(
    category: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    db: Session = Depends(get_db),
):
    rows = crud.list_expenses(db, category=category, date_from=date_from, date_to=date_to)
    return {"items": rows, "total": round(sum(e.amount for e in rows), 2)}


@router.post("", response_model=schemas.Expense, status_code=201)
def create_expense(payload: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    return crud.create_expense(db, payload)


@router.put("/{expense_id}", response_model=schemas.Expense)
def update_expense(expense_id: int, payload: schemas.ExpenseUpdate, db: Session = Depends(get_db)):
    row = crud.get_expense_or_404(db, expense_id)
    return crud.update_expense(db, row, payload)


@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    row = crud.get_expense_or_404(db, expense_id)
    crud.delete_expense(db, row)
