from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
def search(q: str, db: Session = Depends(get_db)):
    term = q.strip()
    like = f"%{term}%"
    farmers = (
        db.query(models.Farmer)
        .filter(
            or_(
                models.Farmer.name.ilike(like),
                models.Farmer.mobile.ilike(like),
                models.Farmer.village.ilike(like),
            )
        )
        .order_by(models.Farmer.name.asc())
        .all()
    )
    collections = []
    try:
        d = date.fromisoformat(term)
        collections = (
            db.query(models.MilkCollection)
            .filter(models.MilkCollection.date == d)
            .order_by(models.MilkCollection.date.desc(), models.MilkCollection.id.desc())
            .all()
        )
    except ValueError:
        pass

    return {
        "farmers": [
            {
                "id": f.id,
                "name": f.name,
                "mobile": f.mobile,
                "village": f.village or "",
                "is_active": f.is_active,
            }
            for f in farmers
        ],
        "collections": [
            {
                "id": c.id,
                "date": c.date.isoformat(),
                "farmer_id": c.farmer_id,
                "farmer_name": c.farmer.name if c.farmer else "",
                "session": c.session,
                "milk_type": c.milk_type,
                "quantity": c.quantity,
                "total_amount": c.total_amount,
            }
            for c in collections
        ],
    }
