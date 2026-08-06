from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/rates", tags=["rates"])


@router.get("")
def get_rates(db: Session = Depends(get_db)):
    rates = crud.get_rates(db)
    if rates["cow"] is None:
        raise HTTPException(400, "Cow milk rate is not configured")
    if rates["buffalo"] is None:
        raise HTTPException(400, "Buffalo milk rate is not configured")
    return {
        "cow": schemas.MilkRate.model_validate(rates["cow"]),
        "buffalo": schemas.MilkRate.model_validate(rates["buffalo"]),
    }


@router.put("/{milk_type}", response_model=schemas.MilkRate)
def update_rate(milk_type: str, payload: schemas.RateUpdate, db: Session = Depends(get_db)):
    if milk_type not in ("cow", "buffalo"):
        raise HTTPException(422, "milk_type must be 'cow' or 'buffalo'")
    return crud.update_rate(db, milk_type, payload)
