import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from . import models  # noqa: F401 — register models with Base
from .database import Base, SessionLocal, engine
from .routers import (
    backup,
    collections,
    dashboard,
    expenses,
    farmers,
    payments,
    rates,
    reports,
    search,
    settings,
)
from .seed import seed_all


def _migrate(db) -> None:
    cols = {row[1] for row in db.execute(text("PRAGMA table_info(farmers)")).all()}
    if cols and "advance" not in cols:
        db.execute(text("ALTER TABLE farmers ADD COLUMN advance FLOAT DEFAULT 0.0"))
        db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        _migrate(db)
        seed_all(db)
    finally:
        db.close()
    yield


app = FastAPI(title="DairyDesk API", version="1.0.0", lifespan=lifespan)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = "/api"
app.include_router(farmers.router, prefix=API_PREFIX)
app.include_router(rates.router, prefix=API_PREFIX)
app.include_router(collections.router, prefix=API_PREFIX)
app.include_router(payments.router, prefix=API_PREFIX)
app.include_router(expenses.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(reports.router, prefix=API_PREFIX)
app.include_router(settings.router, prefix=API_PREFIX)
app.include_router(backup.router, prefix=API_PREFIX)
app.include_router(search.router, prefix=API_PREFIX)


@app.get("/api/health")
def health():
    return {"status": "ok"}
