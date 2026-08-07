from datetime import date as date_type
from datetime import datetime as datetime_type

from pydantic import BaseModel, ConfigDict, Field, field_validator

SESSION_VALUES = ("morning", "evening")
MILK_TYPE_VALUES = ("cow", "buffalo")
PAYMENT_MODE_VALUES = ("cash", "upi", "bank_transfer")
EXPENSE_CATEGORY_VALUES = (
    "transport",
    "diesel",
    "electricity",
    "staff_salary",
    "maintenance",
    "miscellaneous",
)


def _norm_lower(v: str):
    return v.strip().lower()


# ---------- Farmers ----------


class FarmerBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    mobile: str = Field(min_length=1, max_length=20)
    village: str | None = None
    address: str | None = None
    photo_url: str | None = None
    notes: str | None = None
    advance: float = Field(default=0.0, ge=0)


class FarmerCreate(FarmerBase):
    pass


class FarmerUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    mobile: str | None = Field(default=None, min_length=1, max_length=20)
    village: str | None = None
    address: str | None = None
    photo_url: str | None = None
    notes: str | None = None
    advance: float | None = Field(default=None, ge=0)
    is_active: bool | None = None


class Farmer(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    mobile: str
    village: str | None = None
    address: str | None = None
    photo_url: str | None = None
    notes: str | None = None
    advance: float
    date_added: datetime_type
    is_active: bool


# ---------- Milk Rates ----------


class MilkRate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    milk_type: str
    base_rate: float
    fat_incentive: float
    snf_incentive: float
    use_fat_pricing: bool
    use_snf_pricing: bool
    effective_from: datetime_type


class RateUpdate(BaseModel):
    base_rate: float = Field(gt=0)
    fat_incentive: float = 0.0
    snf_incentive: float = 0.0
    use_fat_pricing: bool = False
    use_snf_pricing: bool = False


# ---------- Collections ----------


class CollectionCreate(BaseModel):
    farmer_id: int
    date: date_type
    session: str
    milk_type: str
    quantity: float = Field(gt=0)
    fat: float = 0.0
    snf: float = 0.0
    notes: str | None = None

    @field_validator("session")
    @classmethod
    def _session(cls, v: str) -> str:
        v = _norm_lower(v)
        if v not in SESSION_VALUES:
            raise ValueError("session must be 'morning' or 'evening'")
        return v

    @field_validator("milk_type")
    @classmethod
    def _milk_type(cls, v: str) -> str:
        v = _norm_lower(v)
        if v not in MILK_TYPE_VALUES:
            raise ValueError("milk_type must be 'cow' or 'buffalo'")
        return v


class CollectionUpdate(BaseModel):
    farmer_id: int | None = None
    date: date_type | None = None
    session: str | None = None
    milk_type: str | None = None
    quantity: float | None = Field(default=None, gt=0)
    fat: float | None = None
    snf: float | None = None
    notes: str | None = None

    @field_validator("session")
    @classmethod
    def _session(cls, v: str) -> str:
        return _norm_lower(v)

    @field_validator("milk_type")
    @classmethod
    def _milk_type(cls, v: str) -> str:
        return _norm_lower(v)


class Collection(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farmer_id: int
    farmer_name: str | None = None
    date: date_type
    session: str
    milk_type: str
    quantity: float
    fat: float
    snf: float
    rate: float
    total_amount: float
    notes: str | None = None
    created_at: datetime_type


# ---------- Payments ----------


class PaymentCreate(BaseModel):
    farmer_id: int
    date: date_type = Field(default_factory=date_type.today)
    amount: float = Field(gt=0)
    mode: str
    notes: str | None = None

    @field_validator("mode")
    @classmethod
    def _mode(cls, v: str) -> str:
        v = _norm_lower(v)
        if v not in PAYMENT_MODE_VALUES:
            raise ValueError("mode must be one of: cash, upi, bank_transfer")
        return v


class PaymentUpdate(BaseModel):
    date: date_type | None = None
    amount: float | None = Field(default=None, gt=0)
    mode: str | None = None
    notes: str | None = None

    @field_validator("mode")
    @classmethod
    def _mode(cls, v: str) -> str:
        return _norm_lower(v)


class Payment(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farmer_id: int
    farmer_name: str | None = None
    date: date_type
    amount: float
    mode: str
    notes: str | None = None
    created_at: datetime_type


# ---------- Expenses ----------


class ExpenseCreate(BaseModel):
    date: date_type
    category: str
    description: str | None = None
    amount: float = Field(gt=0)

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        v = _norm_lower(v)
        if v not in EXPENSE_CATEGORY_VALUES:
            raise ValueError(f"category must be one of: {', '.join(EXPENSE_CATEGORY_VALUES)}")
        return v


class ExpenseUpdate(BaseModel):
    date: date_type | None = None
    category: str | None = None
    description: str | None = None
    amount: float | None = Field(default=None, gt=0)

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        return _norm_lower(v)


class Expense(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: date_type
    category: str
    description: str | None = None
    amount: float
    created_at: datetime_type


# ---------- Settings ----------


class Settings(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    dairy_name: str
    owner_name: str
    address: str | None = None
    default_cow_rate: float
    default_buffalo_rate: float
    currency_symbol: str
    language: str
    theme: str


class SettingsUpdate(BaseModel):
    dairy_name: str | None = None
    owner_name: str | None = None
    address: str | None = None
    currency_symbol: str | None = None
    language: str | None = None
    theme: str | None = None


# ---------- Derived / computed ----------


class LedgerEntry(BaseModel):
    type: str
    id: int
    date: date_type
    description: str
    amount: float
    detail: str | None = None
    balance: float | None = None


class FarmerLedger(BaseModel):
    farmer_id: int
    farmer_name: str
    advance_amount: float
    total_supplied_liters: float
    total_earnings: float
    total_paid: float
    balance: float
    pending_balance: float
    advance_remaining: float
    history: list[LedgerEntry]


class ActivityItem(BaseModel):
    type: str
    id: int
    description: str
    amount: float | None = None
    when: datetime_type


class DailyCollection(BaseModel):
    date: date_type
    liters: float
    amount: float


class DashboardSummary(BaseModel):
    morning_liters: float
    evening_liters: float
    today_amount: float
    pending_payments_total: float
    monthly_liters: float
    monthly_expenses: float
    estimated_profit: float
    daily_collections: list[DailyCollection]
    recent_activities: list[ActivityItem]
