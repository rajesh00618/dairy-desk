from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/farmers", tags=["farmers"])


@router.get("", response_model=list[schemas.Farmer])
def list_farmers(
    search: str | None = None,
    active: bool | None = None,
    db: Session = Depends(get_db),
):
    return crud.list_farmers(db, search=search, active=active)


@router.post("", response_model=schemas.Farmer, status_code=201)
def create_farmer(payload: schemas.FarmerCreate, db: Session = Depends(get_db)):
    return crud.create_farmer(db, payload)


@router.get("/{farmer_id}", response_model=schemas.Farmer)
def get_farmer(farmer_id: int, db: Session = Depends(get_db)):
    return crud.get_farmer_or_404(db, farmer_id)


@router.put("/{farmer_id}", response_model=schemas.Farmer)
def update_farmer(farmer_id: int, payload: schemas.FarmerUpdate, db: Session = Depends(get_db)):
    farmer = crud.get_farmer_or_404(db, farmer_id)
    return crud.update_farmer(db, farmer, payload)


@router.delete("/{farmer_id}", status_code=204)
def delete_farmer(farmer_id: int, db: Session = Depends(get_db)):
    farmer = crud.get_farmer_or_404(db, farmer_id)
    crud.delete_farmer(db, farmer)


@router.get("/{farmer_id}/ledger", response_model=schemas.FarmerLedger)
def get_ledger(farmer_id: int, db: Session = Depends(get_db)):
    return crud.farmer_ledger(db, farmer_id)
