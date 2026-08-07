from datetime import date, datetime, time, timedelta
from itertools import groupby

from fastapi import HTTPException
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import models, schemas


# ---------- Farmers ----------


def list_farmers(db: Session, search: str | None = None, active: bool | None = None):
    q = db.query(models.Farmer)
    if search:
        like = f"%{search.strip()}%"
        q = q.filter(
            or_(
                models.Farmer.name.ilike(like),
                models.Farmer.mobile.ilike(like),
                models.Farmer.village.ilike(like),
            )
        )
    if active is not None:
        q = q.filter(models.Farmer.is_active == active)
    return q.order_by(models.Farmer.name.asc()).all()


def get_farmer(db: Session, farmer_id: int):
    return db.get(models.Farmer, farmer_id)


def get_farmer_or_404(db: Session, farmer_id: int):
    farmer = get_farmer(db, farmer_id)
    if not farmer:
        raise HTTPException(404, "Farmer not found")
    return farmer


def create_farmer(db: Session, payload: schemas.FarmerCreate):
    farmer = models.Farmer(**payload.model_dump())
    db.add(farmer)
    db.commit()
    db.refresh(farmer)
    return farmer


def update_farmer(db: Session, farmer: models.Farmer, payload: schemas.FarmerUpdate):
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(farmer, k, v)
    db.commit()
    db.refresh(farmer)
    return farmer


def delete_farmer(db: Session, farmer: models.Farmer):
    farmer.is_active = False
    db.commit()


# ---------- Rates ----------


def get_active_rate(db: Session, milk_type: str) -> models.MilkRate | None:
    return (
        db.query(models.MilkRate)
        .filter(models.MilkRate.milk_type == milk_type)
        .order_by(models.MilkRate.effective_from.desc(), models.MilkRate.id.desc())
        .first()
    )


def get_rates(db: Session) -> dict:
    out = {}
    for mt in ("cow", "buffalo"):
        out[mt] = get_active_rate(db, mt)
    return out


def resolve_rate_value(rate: models.MilkRate, fat: float, snf: float) -> float:
    value = rate.base_rate
    if rate.use_fat_pricing:
        value += fat * rate.fat_incentive
    if rate.use_snf_pricing:
        value += snf * rate.snf_incentive
    return round(value, 2)


def update_rate(db: Session, milk_type: str, payload: schemas.RateUpdate) -> models.MilkRate:
    row = models.MilkRate(milk_type=milk_type, **payload.model_dump())
    db.add(row)
    setting = get_or_create_settings(db)
    if milk_type == "cow":
        setting.default_cow_rate = payload.base_rate
    else:
        setting.default_buffalo_rate = payload.base_rate
    db.commit()
    db.refresh(row)
    return row


# ---------- Collections ----------


def collection_to_dict(c: models.MilkCollection) -> dict:
    return {
        "id": c.id,
        "farmer_id": c.farmer_id,
        "farmer_name": c.farmer.name if c.farmer else None,
        "date": c.date.isoformat(),
        "session": c.session,
        "milk_type": c.milk_type,
        "quantity": c.quantity,
        "fat": c.fat,
        "snf": c.snf,
        "rate": c.rate,
        "total_amount": c.total_amount,
        "notes": c.notes,
        "created_at": c.created_at.isoformat(),
    }


def _compute_charge(db: Session, milk_type: str, quantity: float, fat: float, snf: float):
    rate_row = get_active_rate(db, milk_type)
    if rate_row is None:
        raise HTTPException(400, f"No rate configured for {milk_type} milk")
    rate = resolve_rate_value(rate_row, fat or 0.0, snf or 0.0)
    total = round(quantity * rate, 2)
    return rate, total


def create_collection(db: Session, payload: schemas.CollectionCreate):
    rate, total = _compute_charge(db, payload.milk_type, payload.quantity, payload.fat, payload.snf)
    row = models.MilkCollection(
        farmer_id=payload.farmer_id,
        date=payload.date,
        session=payload.session,
        milk_type=payload.milk_type,
        quantity=payload.quantity,
        fat=payload.fat,
        snf=payload.snf,
        rate=rate,
        total_amount=total,
        notes=payload.notes,
    )
    db.add(row)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "Entry already exists for this farmer, date, session and milk type — edit it instead"
        )
    db.refresh(row)
    return row


def list_collections(
    db: Session,
    date_from: date | None = None,
    date_to: date | None = None,
    farmer_id: int | None = None,
    session: str | None = None,
    milk_type: str | None = None,
    limit: int | None = None,
):
    q = db.query(models.MilkCollection)
    if date_from:
        q = q.filter(models.MilkCollection.date >= date_from)
    if date_to:
        q = q.filter(models.MilkCollection.date <= date_to)
    if farmer_id is not None:
        q = q.filter(models.MilkCollection.farmer_id == farmer_id)
    if session:
        q = q.filter(models.MilkCollection.session == session)
    if milk_type:
        q = q.filter(models.MilkCollection.milk_type == milk_type)
    q = q.order_by(models.MilkCollection.date.desc(), models.MilkCollection.id.desc())
    if limit:
        q = q.limit(limit)
    return q.all()


def get_collection_or_404(db: Session, collection_id: int):
    row = db.get(models.MilkCollection, collection_id)
    if not row:
        raise HTTPException(404, "Collection entry not found")
    return row


def update_collection(db: Session, row: models.MilkCollection, payload: schemas.CollectionUpdate):
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(row, k, v)
    rate, total = _compute_charge(
        db, row.milk_type, row.quantity, row.fat, row.snf
    )
    row.rate = rate
    row.total_amount = total
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "Entry already exists for this farmer, date, session and milk type — edit it instead"
        )
    db.refresh(row)
    return row


def delete_collection(db: Session, row: models.MilkCollection):
    db.delete(row)
    db.commit()


# ---------- Payments ----------


def payment_to_dict(p: models.Payment) -> dict:
    return {
        "id": p.id,
        "farmer_id": p.farmer_id,
        "farmer_name": p.farmer.name if p.farmer else None,
        "date": p.date.isoformat(),
        "amount": p.amount,
        "mode": p.mode,
        "notes": p.notes,
        "created_at": p.created_at.isoformat(),
    }


def create_payment(db: Session, payload: schemas.PaymentCreate):
    get_farmer_or_404(db, payload.farmer_id)
    row = models.Payment(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def list_payments(db: Session, farmer_id: int | None = None):
    q = db.query(models.Payment)
    if farmer_id is not None:
        q = q.filter(models.Payment.farmer_id == farmer_id)
    return q.order_by(models.Payment.date.desc(), models.Payment.id.desc()).all()


def get_payment_or_404(db: Session, payment_id: int):
    row = db.get(models.Payment, payment_id)
    if not row:
        raise HTTPException(404, "Payment not found")
    return row


def update_payment(db: Session, row: models.Payment, payload: schemas.PaymentUpdate):
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(row, k, v)
    db.commit()
    db.refresh(row)
    return row


def delete_payment(db: Session, row: models.Payment):
    db.delete(row)
    db.commit()


# ---------- Expenses ----------


def create_expense(db: Session, payload: schemas.ExpenseCreate):
    row = models.Expense(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def list_expenses(
    db: Session,
    category: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
):
    q = db.query(models.Expense)
    if category:
        q = q.filter(models.Expense.category == category)
    if date_from:
        q = q.filter(models.Expense.date >= date_from)
    if date_to:
        q = q.filter(models.Expense.date <= date_to)
    return q.order_by(models.Expense.date.desc(), models.Expense.id.desc()).all()


def get_expense_or_404(db: Session, expense_id: int):
    row = db.get(models.Expense, expense_id)
    if not row:
        raise HTTPException(404, "Expense not found")
    return row


def update_expense(db: Session, row: models.Expense, payload: schemas.ExpenseUpdate):
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(row, k, v)
    db.commit()
    db.refresh(row)
    return row


def delete_expense(db: Session, row: models.Expense):
    db.delete(row)
    db.commit()


# ---------- Settings ----------


def get_or_create_settings(db: Session) -> models.Setting:
    s = db.get(models.Setting, 1)
    if not s:
        s = models.Setting(id=1)
        db.add(s)
        db.commit()
        db.refresh(s)
    return s


def update_settings(db: Session, payload: schemas.SettingsUpdate):
    s = get_or_create_settings(db)
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return s


# ---------- Farmer ledger ----------


def farmer_ledger(db: Session, farmer_id: int) -> schemas.FarmerLedger:
    farmer = get_farmer_or_404(db, farmer_id)
    collections = (
        db.query(models.MilkCollection)
        .filter(models.MilkCollection.farmer_id == farmer_id)
        .order_by(models.MilkCollection.date.desc(), models.MilkCollection.id.desc())
        .all()
    )
    payments = (
        db.query(models.Payment)
        .filter(models.Payment.farmer_id == farmer_id)
        .order_by(models.Payment.date.desc(), models.Payment.id.desc())
        .all()
    )

    total_liters = round(sum(c.quantity for c in collections), 2)
    total_earnings = round(sum(c.total_amount for c in collections), 2)
    total_paid = round(sum(p.amount for p in payments), 2)
    advance = round(farmer.advance or 0.0, 2)
    balance = round(advance + total_paid - total_earnings, 2)
    pending_balance = round(max(0.0, -balance), 2)
    advance_remaining = round(max(0.0, balance), 2)

    entries = []
    if advance > 0:
        entries.append(
            schemas.LedgerEntry(
                type="advance",
                id=-1,
                date=farmer.date_added.date(),
                description="Advance given",
                amount=advance,
                detail=f"Money given upfront — deducted from daily milk value",
            )
        )
    for c in collections:
        entries.append(
            schemas.LedgerEntry(
                type="collection",
                id=c.id,
                date=c.date,
                description=f"{c.session.title()} · {c.milk_type.title()} milk",
                amount=-c.total_amount,
                detail=f"{c.quantity} L @ {c.rate}/L · Fat {c.fat}% · SNF {c.snf}%",
            )
        )
    for p in payments:
        entries.append(
            schemas.LedgerEntry(
                type="payment",
                id=p.id,
                date=p.date,
                description=f"Payment ({p.mode.replace('_', ' ').title()})",
                amount=p.amount,
                detail=p.notes or "",
            )
        )

    running = 0.0
    for e in sorted(entries, key=lambda e: (e.date, e.id)):
        running += e.amount
        e.balance = round(running, 2)

    entries.sort(key=lambda e: (e.date, e.id), reverse=True)

    return schemas.FarmerLedger(
        farmer_id=farmer.id,
        farmer_name=farmer.name,
        advance_amount=advance,
        total_supplied_liters=total_liters,
        total_earnings=total_earnings,
        total_paid=total_paid,
        balance=balance,
        pending_balance=pending_balance,
        advance_remaining=advance_remaining,
        history=entries,
    )


# ---------- Aggregations used by dashboard / reports / analytics ----------


def _collection_totals(db: Session, start: date, end: date):
    rows = (
        db.query(models.MilkCollection)
        .filter(models.MilkCollection.date >= start, models.MilkCollection.date <= end)
        .all()
    )
    return rows


def _expense_totals(db: Session, start: date, end: date):
    rows = (
        db.query(models.Expense)
        .filter(models.Expense.date >= start, models.Expense.date <= end)
        .all()
    )
    return rows


def pending_payments_total(db: Session) -> float:
    farmers = db.query(models.Farmer).all()
    total = 0.0
    for f in farmers:
        earnings = (
            db.query(models.MilkCollection)
            .filter(models.MilkCollection.farmer_id == f.id)
            .with_entities(models.MilkCollection.total_amount)
            .all()
        )
        paid = (
            db.query(models.Payment)
            .filter(models.Payment.farmer_id == f.id)
            .with_entities(models.Payment.amount)
            .all()
        )
        advance = f.advance or 0.0
        pending = sum(e[0] for e in earnings) - advance - sum(p[0] for p in paid)
        if pending > 0:
            total += pending
    return round(total, 2)


def dashboard_summary(db: Session) -> schemas.DashboardSummary:
    today = date.today()
    month_start = today.replace(day=1)
    month_end = today

    today_rows = _collection_totals(db, today, today)
    month_rows = _collection_totals(db, month_start, month_end)
    month_expenses = _expense_totals(db, month_start, month_end)

    morning = round(sum(r.quantity for r in today_rows if r.session == "morning"), 2)
    evening = round(sum(r.quantity for r in today_rows if r.session == "evening"), 2)
    today_amount = round(sum(r.total_amount for r in today_rows), 2)
    monthly_liters = round(sum(r.quantity for r in month_rows), 2)
    monthly_collection_value = round(sum(r.total_amount for r in month_rows), 2)
    monthly_expenses_value = round(sum(e.amount for e in month_expenses), 2)

    recent = []
    for c in db.query(models.MilkCollection).order_by(models.MilkCollection.created_at.desc()).limit(10).all():
        recent.append(
            schemas.ActivityItem(
                type="collection",
                id=c.id,
                description=f"{c.farmer.name if c.farmer else 'Farmer'} — {c.session.title()} {c.milk_type.title()} · {c.quantity} L",
                amount=c.total_amount,
                when=c.created_at,
            )
        )
    for p in db.query(models.Payment).order_by(models.Payment.created_at.desc()).limit(10).all():
        recent.append(
            schemas.ActivityItem(
                type="payment",
                id=p.id,
                description=f"{p.farmer.name if p.farmer else 'Farmer'} — Payment ({p.mode.replace('_', ' ').title()})",
                amount=p.amount,
                when=p.created_at,
            )
        )
    for e in db.query(models.Expense).order_by(models.Expense.created_at.desc()).limit(10).all():
        recent.append(
            schemas.ActivityItem(
                type="expense",
                id=e.id,
                description=f"Expense — {e.category.replace('_', ' ').title()}"
                + (f" · {e.description}" if e.description else ""),
                amount=e.amount,
                when=e.created_at,
            )
        )
    recent.sort(key=lambda a: a.when, reverse=True)
    recent = recent[:10]

    daily_days = 14
    daily_start = today - timedelta(days=daily_days - 1)
    by_day = {}
    for r in _collection_totals(db, daily_start, today):
        b = by_day.setdefault(r.date, {"liters": 0.0, "amount": 0.0})
        b["liters"] += r.quantity
        b["amount"] += r.total_amount
    daily_collections = []
    for i in range(daily_days):
        d = daily_start + timedelta(days=i)
        b = by_day.get(d, {"liters": 0.0, "amount": 0.0})
        daily_collections.append(
            schemas.DailyCollection(
                date=d, liters=round(b["liters"], 2), amount=round(b["amount"], 2)
            )
        )

    return schemas.DashboardSummary(
        morning_liters=morning,
        evening_liters=evening,
        today_amount=today_amount,
        pending_payments_total=pending_payments_total(db),
        monthly_liters=monthly_liters,
        monthly_expenses=monthly_expenses_value,
        estimated_profit=round(monthly_collection_value - monthly_expenses_value, 2),
        daily_collections=daily_collections,
        recent_activities=recent,
    )
