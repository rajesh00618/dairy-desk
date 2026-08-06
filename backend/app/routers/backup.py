import json
from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy import Date, DateTime
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db

router = APIRouter(prefix="/backup", tags=["backup"])

REQUIRED_TABLES = ("farmers", "milk_rates", "milk_collections", "payments", "expenses", "settings")


def _dump(db: Session) -> dict:
    def rows(model):
        return [dict((c, getattr(o, c)) for c in o.__table__.columns.keys()) for o in db.query(model).all()]

    return {
        "format": "dairydesk-backup",
        "version": 1,
        "exported_at": None,
        "farmers": rows(models.Farmer),
        "milk_rates": rows(models.MilkRate),
        "milk_collections": rows(models.MilkCollection),
        "payments": rows(models.Payment),
        "expenses": rows(models.Expense),
        "settings": rows(models.Setting),
    }


@router.get("/export")
def export_backup(db: Session = Depends(get_db)):
    data = _dump(db)
    from datetime import datetime

    data["exported_at"] = datetime.now().isoformat()
    return data


@router.post("/import")
async def import_backup(file: UploadFile, db: Session = Depends(get_db)):
    try:
        raw = await file.read()
        data = json.loads(raw.decode("utf-8"))
    except Exception:
        raise HTTPException(400, "Invalid file — expected a DairyDesk backup JSON file")

    if not isinstance(data, dict) or not all(k in data for k in REQUIRED_TABLES):
        raise HTTPException(400, "Invalid backup file — missing required tables")

    try:
        for model in (models.Farmer, models.MilkRate, models.MilkCollection, models.Payment,
                      models.Expense, models.Setting):
            db.query(model).delete()
        db.flush()

        table_to_model = {
            "farmers": models.Farmer,
            "milk_rates": models.MilkRate,
            "milk_collections": models.MilkCollection,
            "payments": models.Payment,
            "expenses": models.Expense,
            "settings": models.Setting,
        }
        for table, model in table_to_model.items():
            for row in data.get(table, []):
                obj = model(**{k: _coerce(model, k, v) for k, v in row.items()})
                db.add(obj)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(400, f"Failed to restore backup: {e}")

    return {"restored": True, "counts": {t: len(data.get(t, [])) for t in REQUIRED_TABLES}}


def _coerce(model, key: str, value):
    if value is None or isinstance(value, (int, float, bool, str)):
        column = model.__table__.columns.get(key)
        if isinstance(column.type, DateTime) and isinstance(value, str):
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        if isinstance(column.type, Date) and isinstance(value, str):
            return date.fromisoformat(value)
        return value
    return value
