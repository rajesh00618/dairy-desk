from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=schemas.Settings)
def get_settings(db: Session = Depends(get_db)):
    return crud.get_or_create_settings(db)


@router.put("", response_model=schemas.Settings)
def update_settings(payload: schemas.SettingsUpdate, db: Session = Depends(get_db)):
    return crud.update_settings(db, payload)
