from sqlalchemy.orm import Session

from . import models


def seed_all(db: Session) -> None:
    if db.query(models.Setting).count() == 0:
        db.add(models.Setting(id=1))
    for milk_type, base in (("cow", 40.0), ("buffalo", 55.0)):
        if db.query(models.MilkRate).filter(models.MilkRate.milk_type == milk_type).count() == 0:
            db.add(models.MilkRate(milk_type=milk_type, base_rate=base))
    db.commit()
