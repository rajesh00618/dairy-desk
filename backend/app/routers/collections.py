from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/collections", tags=["collections"])


@router.get("", response_model=list[schemas.Collection])
def list_collections(
    date: date | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    farmer_id: int | None = None,
    session: str | None = None,
    milk_type: str | None = None,
    db: Session = Depends(get_db),
):
    if date is not None:
        date_from = date_to = date
    rows = crud.list_collections(
        db,
        date_from=date_from,
        date_to=date_to,
        farmer_id=farmer_id,
        session=session,
        milk_type=milk_type,
    )
    return [crud.collection_to_dict(r) for r in rows]


@router.post("", response_model=schemas.Collection, status_code=201)
def create_collection(payload: schemas.CollectionCreate, db: Session = Depends(get_db)):
    crud.get_farmer_or_404(db, payload.farmer_id)
    row = crud.create_collection(db, payload)
    return crud.collection_to_dict(row)


@router.put("/{collection_id}", response_model=schemas.Collection)
def update_collection(
    collection_id: int, payload: schemas.CollectionUpdate, db: Session = Depends(get_db)
):
    row = crud.get_collection_or_404(db, collection_id)
    row = crud.update_collection(db, row, payload)
    return crud.collection_to_dict(row)


@router.delete("/{collection_id}", status_code=204)
def delete_collection(collection_id: int, db: Session = Depends(get_db)):
    row = crud.get_collection_or_404(db, collection_id)
    crud.delete_collection(db, row)
