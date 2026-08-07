from datetime import date, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import crud, models
from ..database import get_db

router = APIRouter(tags=["reports"])

FromDate = Annotated[date | None, Query(alias="from")]
ToDate = Annotated[date | None, Query(alias="to")]


def _period_key(d: date, group_by: str) -> str:
    if group_by == "week":
        iso = d.isocalendar()
        return f"{iso[0]}-W{iso[1]:02d}"
    if group_by == "month":
        return f"{d.year:04d}-{d.month:02d}"
    return d.isoformat()


def _date_range(from_d: date | None, to_d: date | None):
    to = to_d or date.today()
    if from_d is None:
        from_d = to.replace(year=to.year - 1)
    if from_d > to:
        raise HTTPException(400, "from date cannot be after to date")
    return from_d, to


@router.get("/reports/collections")
def report_collections(
    from_d: FromDate = None,
    to_d: ToDate = None,
    farmer_id: int | None = None,
    db: Session = Depends(get_db),
):
    from_d, to_d = _date_range(from_d, to_d)
    rows = crud.list_collections(db, date_from=from_d, date_to=to_d, farmer_id=farmer_id)
    out = []
    for r in rows:
        out.append(
            {
                "id": r.id,
                "date": r.date.isoformat(),
                "farmer_id": r.farmer_id,
                "farmer_name": r.farmer.name if r.farmer else "",
                "session": r.session,
                "milk_type": r.milk_type,
                "quantity": r.quantity,
                "fat": r.fat,
                "snf": r.snf,
                "rate": r.rate,
                "total_amount": r.total_amount,
            }
        )
    return {"items": out, "total_liters": round(sum(r.quantity for r in rows), 2),
            "total_amount": round(sum(r.total_amount for r in rows), 2)}


@router.get("/reports/payments")
def report_payments(
    from_d: FromDate = None,
    to_d: ToDate = None,
    farmer_id: int | None = None,
    db: Session = Depends(get_db),
):
    from_d, to_d = _date_range(from_d, to_d)
    q = db.query(models.Payment).filter(
        models.Payment.date >= from_d, models.Payment.date <= to_d
    )
    if farmer_id is not None:
        q = q.filter(models.Payment.farmer_id == farmer_id)
    rows = q.order_by(models.Payment.date.desc(), models.Payment.id.desc()).all()
    out = []
    for r in rows:
        out.append(
            {
                "id": r.id,
                "date": r.date.isoformat(),
                "farmer_id": r.farmer_id,
                "farmer_name": r.farmer.name if r.farmer else "",
                "mode": r.mode,
                "amount": r.amount,
                "notes": r.notes or "",
            }
        )
    return {"items": out, "total_amount": round(sum(r.amount for r in rows), 2)}


@router.get("/reports/expenses")
def report_expenses(
    from_d: FromDate = None,
    to_d: ToDate = None,
    category: str | None = None,
    db: Session = Depends(get_db),
):
    from_d, to_d = _date_range(from_d, to_d)
    rows = crud.list_expenses(db, category=category, date_from=from_d, date_to=to_d)
    out = []
    for r in rows:
        out.append(
            {
                "id": r.id,
                "date": r.date.isoformat(),
                "category": r.category,
                "description": r.description or "",
                "amount": r.amount,
            }
        )
    return {"items": out, "total_amount": round(sum(r.amount for r in rows), 2)}


@router.get("/reports/farmer/{farmer_id}")
def report_farmer(
    farmer_id: int,
    from_d: FromDate = None,
    to_d: ToDate = None,
    db: Session = Depends(get_db),
):
    farmer = crud.get_farmer_or_404(db, farmer_id)
    from_d, to_d = _date_range(from_d, to_d)
    collections = crud.list_collections(db, date_from=from_d, date_to=to_d, farmer_id=farmer_id)
    payments = (
        db.query(models.Payment)
        .filter(
            models.Payment.farmer_id == farmer_id,
            models.Payment.date >= from_d,
            models.Payment.date <= to_d,
        )
        .order_by(models.Payment.date.desc(), models.Payment.id.desc())
        .all()
    )
    earnings = round(sum(c.total_amount for c in collections), 2)
    paid = round(sum(p.amount for p in payments), 2)
    advance = round(farmer.advance or 0.0, 2)
    return {
        "farmer": {
            "id": farmer.id,
            "name": farmer.name,
            "mobile": farmer.mobile,
            "village": farmer.village or "",
        },
        "summary": {
            "total_liters": round(sum(c.quantity for c in collections), 2),
            "total_earnings": earnings,
            "advance_amount": advance,
            "total_paid": paid,
            "balance": round(advance + paid - earnings, 2),
            "pending_balance": round(max(0.0, earnings - advance - paid), 2),
        },
        "collections": [
            {
                "date": c.date.isoformat(),
                "session": c.session,
                "milk_type": c.milk_type,
                "quantity": c.quantity,
                "fat": c.fat,
                "snf": c.snf,
                "rate": c.rate,
                "total_amount": c.total_amount,
            }
            for c in collections
        ],
        "payments": [
            {
                "date": p.date.isoformat(),
                "mode": p.mode,
                "amount": p.amount,
                "notes": p.notes or "",
            }
            for p in payments
        ],
    }


@router.get("/reports/profit")
def report_profit(
    from_d: FromDate = None,
    to_d: ToDate = None,
    group_by: str = "day",
    db: Session = Depends(get_db),
):
    if group_by not in ("day", "week", "month"):
        raise HTTPException(422, "group_by must be day, week or month")
    from_d, to_d = _date_range(from_d, to_d)
    colls = crud._collection_totals(db, from_d, to_d)
    exps = crud._expense_totals(db, from_d, to_d)

    buckets = {}
    for c in colls:
        key = _period_key(c.date, group_by)
        b = buckets.setdefault(key, {"collection_value": 0.0, "expenses": 0.0})
        b["collection_value"] += c.total_amount
    for e in exps:
        key = _period_key(e.date, group_by)
        b = buckets.setdefault(key, {"collection_value": 0.0, "expenses": 0.0})
        b["expenses"] += e.amount

    rows = []
    for key in sorted(buckets):
        cv = round(buckets[key]["collection_value"], 2)
        ex = round(buckets[key]["expenses"], 2)
        rows.append({"period": key, "collection_value": cv, "expenses": ex, "profit": round(cv - ex, 2)})

    return {
        "from": from_d.isoformat(),
        "to": to_d.isoformat(),
        "group_by": group_by,
        "totals": {
            "collection_value": round(sum(r["collection_value"] for r in rows), 2),
            "expenses": round(sum(r["expenses"] for r in rows), 2),
            "profit": round(sum(r["profit"] for r in rows), 2),
        },
        "rows": rows,
    }


@router.get("/analytics")
def analytics(
    from_d: FromDate = None,
    to_d: ToDate = None,
    db: Session = Depends(get_db),
):
    from_d, to_d = _date_range(from_d, to_d)
    span = (to_d - from_d).days
    trend_group = "month" if span > 92 else "day"

    colls = crud._collection_totals(db, from_d, to_d)
    exps = crud._expense_totals(db, from_d, to_d)

    trend_buckets = {}
    for c in colls:
        key = _period_key(c.date, trend_group)
        trend_buckets[key] = trend_buckets.get(key, 0.0) + c.total_amount
    collection_trend = [
        {"period": k, "value": round(v, 2)} for k, v in sorted(trend_buckets.items())
    ]

    buckets = {}
    for c in colls:
        key = _period_key(c.date, "month")
        b = buckets.setdefault(key, {"income": 0.0, "expenses": 0.0})
        b["income"] += c.total_amount
    for e in exps:
        key = _period_key(e.date, "month")
        b = buckets.setdefault(key, {"income": 0.0, "expenses": 0.0})
        b["expenses"] += e.amount

    income_vs_expense = []
    profit_trend = []
    for key in sorted(buckets):
        inc = round(buckets[key]["income"], 2)
        ex = round(buckets[key]["expenses"], 2)
        income_vs_expense.append({"period": key, "income": inc, "expenses": ex})
        profit_trend.append({"period": key, "income": inc, "expenses": ex, "profit": round(inc - ex, 2)})

    span_days = span + 1
    prev_to = from_d - timedelta(days=1)
    prev_from = prev_to - timedelta(days=span_days - 1)
    prev_colls = crud._collection_totals(db, prev_from, prev_to)
    prev_value = sum(c.total_amount for c in prev_colls)
    cur_value = sum(c.total_amount for c in colls)
    if prev_value > 0:
        monthly_growth = round((cur_value - prev_value) / prev_value * 100, 1)
    else:
        monthly_growth = round(cur_value * 100.0, 1) if cur_value else 0.0

    by_farmer = {}
    for c in colls:
        f = c.farmer
        if f is None:
            continue
        a = by_farmer.setdefault(f.id, {"name": f.name, "liters": 0.0, "amount": 0.0})
        a["liters"] += c.quantity
        a["amount"] += c.total_amount
    ranked = [
        {"farmer_id": fid, "name": a["name"], "liters": round(a["liters"], 2), "amount": round(a["amount"], 2)}
        for fid, a in sorted(by_farmer.items(), key=lambda kv: kv[1]["amount"], reverse=True)
    ]

    return {
        "from": from_d.isoformat(),
        "to": to_d.isoformat(),
        "collection_trend": collection_trend,
        "monthly_growth": monthly_growth,
        "income_vs_expense": income_vs_expense,
        "profit_trend": profit_trend,
        "top_suppliers": ranked[:5],
        "bottom_suppliers": list(reversed(ranked[-5:])) if ranked else [],
        "pending_payments_total": crud.pending_payments_total(db),
    }
