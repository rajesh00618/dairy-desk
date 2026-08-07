from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Farmer(Base):
    __tablename__ = "farmers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    mobile: Mapped[str] = mapped_column(String(20), nullable=False)
    village: Mapped[str | None] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(String(255))
    photo_url: Mapped[str | None] = mapped_column(String(500))
    notes: Mapped[str | None] = mapped_column(Text)
    advance: Mapped[float] = mapped_column(Float, default=0.0)
    date_added: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    collections: Mapped[list["MilkCollection"]] = relationship(back_populates="farmer")
    payments: Mapped[list["Payment"]] = relationship(back_populates="farmer")


class MilkRate(Base):
    __tablename__ = "milk_rates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    milk_type: Mapped[str] = mapped_column(String(10), nullable=False, index=True)
    base_rate: Mapped[float] = mapped_column(Float, nullable=False)
    fat_incentive: Mapped[float] = mapped_column(Float, default=0.0)
    snf_incentive: Mapped[float] = mapped_column(Float, default=0.0)
    use_fat_pricing: Mapped[bool] = mapped_column(Boolean, default=False)
    use_snf_pricing: Mapped[bool] = mapped_column(Boolean, default=False)
    effective_from: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)


class MilkCollection(Base):
    __tablename__ = "milk_collections"
    __table_args__ = (
        UniqueConstraint(
            "farmer_id", "date", "session", "milk_type", name="uq_farmer_date_session_type"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farmer_id: Mapped[int] = mapped_column(ForeignKey("farmers.id"), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    session: Mapped[str] = mapped_column(String(10), nullable=False)
    milk_type: Mapped[str] = mapped_column(String(10), nullable=False)
    quantity: Mapped[float] = mapped_column(Float, nullable=False)
    fat: Mapped[float] = mapped_column(Float, default=0.0)
    snf: Mapped[float] = mapped_column(Float, default=0.0)
    rate: Mapped[float] = mapped_column(Float, nullable=False)
    total_amount: Mapped[float] = mapped_column(Float, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)

    farmer: Mapped["Farmer"] = relationship(back_populates="collections")


class Payment(Base):
    __tablename__ = "payments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farmer_id: Mapped[int] = mapped_column(ForeignKey("farmers.id"), nullable=False)
    date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    mode: Mapped[str] = mapped_column(String(20), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)

    farmer: Mapped["Farmer"] = relationship(back_populates="payments")


class Expense(Base):
    __tablename__ = "expenses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(30), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)


class Setting(Base):
    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    dairy_name: Mapped[str] = mapped_column(String(120), default="My Dairy")
    owner_name: Mapped[str] = mapped_column(String(120), default="")
    address: Mapped[str | None] = mapped_column(String(255))
    default_cow_rate: Mapped[float] = mapped_column(Float, default=40.0)
    default_buffalo_rate: Mapped[float] = mapped_column(Float, default=55.0)
    currency_symbol: Mapped[str] = mapped_column(String(10), default="₹")
    language: Mapped[str] = mapped_column(String(30), default="English")
    theme: Mapped[str] = mapped_column(String(20), default="light")
