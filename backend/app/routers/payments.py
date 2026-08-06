from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("", response_model=list[schemas.Payment])
def list_payments(farmer_id: int | None = None, db: Session = Depends(get_db)):
    rows = crud.list_payments(db, farmer_id=farmer_id)
    return [crud.payment_to_dict(p) for p in rows]


@router.post("", response_model=schemas.Payment, status_code=201)
def create_payment(payload: schemas.PaymentCreate, db: Session = Depends(get_db)):
    row = crud.create_payment(db, payload)
    return crud.payment_to_dict(row)


@router.put("/{payment_id}", response_model=schemas.Payment)
def update_payment(payment_id: int, payload: schemas.PaymentUpdate, db: Session = Depends(get_db)):
    row = crud.get_payment_or_404(db, payment_id)
    row = crud.update_payment(db, row, payload)
    return crud.payment_to_dict(row)


@router.delete("/{payment_id}", status_code=204)
def delete_payment(payment_id: int, db: Session = Depends(get_db)):
    row = crud.get_payment_or_404(db, payment_id)
    crud.delete_payment(db, row)
