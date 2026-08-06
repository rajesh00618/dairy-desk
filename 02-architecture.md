# DairyDesk — Architecture (v1.0)

## Overview
DairyDesk is a two-tier app: a **FastAPI** backend exposing a REST JSON API over
a **SQLite** database (file `dairydesk.db`), and a **React + Tailwind CSS +
React Router** single-page frontend that consumes that API. All monetary/ledger
calculations happen server-side (AC-29). Charts use Recharts; exports use
`xlsx` (SheetJS) for Excel/CSV and `jspdf` + `jspdf-autotable` for PDF, all
generated client-side from data fetched from the API's report endpoints.

## Components / Modules (backend — `backend/app/`)
- `main.py` — FastAPI app instance, CORS, router registration, startup DB init
  + seed. Satisfies AC-1…29 by wiring routers below. (No file upload/static
  serving: farmer photo is a URL-only field per Assumption A-5.)
- `database.py` — SQLAlchemy engine/session (SQLite, `check_same_thread=False`),
  `Base`, `get_db()` dependency.
- `models.py` — SQLAlchemy ORM models: `Farmer`, `MilkCollection`, `MilkRate`,
  `Payment`, `Expense`, `Setting`. Maps to AC-1, AC-7, AC-11, AC-15, AC-17.
- `schemas.py` — Pydantic request/response schemas per entity + computed
  schemas (`FarmerLedger`, `DashboardSummary`, `AnalyticsSummary`, report rows).
- `crud.py` — DB access functions (create/read/update/delete + aggregation
  queries) used by routers. Single source of ledger/dashboard/profit math
  (AC-13, AC-19, AC-23, AC-29).
- `routers/farmers.py` — `/api/farmers*` — AC-1..6, AC-24.
- `routers/collections.py` — `/api/collections*` — AC-7..10.
- `routers/rates.py` — `/api/rates*` — AC-11, AC-12.
- `routers/payments.py` — `/api/payments*` — AC-15, AC-16.
- `routers/expenses.py` — `/api/expenses*` — AC-17, AC-18.
- `routers/dashboard.py` — `/api/dashboard` — AC-19, AC-20.
- `routers/reports.py` — `/api/reports/*` — AC-21, AC-23 (raw JSON data; export
  file-format work happens client-side from this JSON to keep backend simple
  and avoid extra PDF/Excel Python deps).
- `routers/settings.py` — `/api/settings` — AC-25.
- `routers/backup.py` — `/api/backup/export`, `/api/backup/import` — AC-26.
- `seed.py` — inserts default Milk Rates + Settings row on first run so the
  app is usable immediately (empty farmers/collections otherwise).

## Data Model (SQLite tables)

**farmers**
| field | type | notes |
|---|---|---|
| id | INTEGER PK autoincrement | Farmer ID |
| name | TEXT NOT NULL | |
| mobile | TEXT NOT NULL | |
| village | TEXT | |
| address | TEXT | |
| photo_url | TEXT NULL | AC path optional |
| notes | TEXT | |
| date_added | DATETIME default now | AC-1 |
| is_active | BOOLEAN default true | AC-6 |

**milk_rates**
| field | type | notes |
|---|---|---|
| id | INTEGER PK | single active row per milk_type, historized by created_at |
| milk_type | TEXT ('cow'\|'buffalo') | |
| base_rate | FLOAT | ₹ per liter |
| fat_incentive | FLOAT default 0 | ₹ per fat % point, AC-12 |
| snf_incentive | FLOAT default 0 | ₹ per SNF % point, AC-12 |
| use_fat_pricing | BOOLEAN default false | |
| use_snf_pricing | BOOLEAN default false | |
| effective_from | DATETIME default now | AC-11: new rate applies going forward |

**milk_collections**
| field | type | notes |
|---|---|---|
| id | INTEGER PK | |
| farmer_id | INTEGER FK farmers.id | |
| date | DATE | |
| session | TEXT ('morning'\|'evening') | |
| milk_type | TEXT ('cow'\|'buffalo') | |
| quantity | FLOAT | liters |
| fat | FLOAT | % |
| snf | FLOAT | % |
| rate | FLOAT | resolved rate snapshot at entry time |
| total_amount | FLOAT | quantity × rate, server-computed |
| notes | TEXT | |
| created_at | DATETIME default now | |
| UNIQUE(farmer_id, date, session, milk_type) | | enforces AC-8 (no duplicate) |

**payments**
| field | type | notes |
|---|---|---|
| id | INTEGER PK | |
| farmer_id | INTEGER FK farmers.id | |
| date | DATE default today | |
| amount | FLOAT | |
| mode | TEXT ('cash'\|'upi'\|'bank_transfer') | |
| notes | TEXT | |
| created_at | DATETIME default now | |

**expenses**
| field | type | notes |
|---|---|---|
| id | INTEGER PK | |
| date | DATE | |
| category | TEXT enum (transport, diesel, electricity, staff_salary, maintenance, miscellaneous) | |
| description | TEXT | |
| amount | FLOAT | |
| created_at | DATETIME default now | |

**settings** (single row, id=1)
| field | type | notes |
|---|---|---|
| id | INTEGER PK =1 | |
| dairy_name | TEXT | |
| owner_name | TEXT | |
| address | TEXT | |
| default_cow_rate | FLOAT | **read-only mirror** of active cow `milk_rates` row (AC-11) |
| default_buffalo_rate | FLOAT | read-only mirror of active buffalo `milk_rates` row |
| currency_symbol | TEXT default '₹' | |
| language | TEXT default 'English' | |
| theme | TEXT default 'light' | AC-25 |

No `Backups` table is needed as a persistent entity — backup/restore
(AC-26) operates as a stateless export/import action over the other six
tables, serialized to one JSON file (per Assumption A-4). **Deliberate
deviation from the PRD's Database Tables list**: the PRD lists a `Backups`
table; a persistent table would store file dumps inside the DB that backup is
meant to protect, so the arch instead treats backup as a pure export/import
transaction. If history of backup actions is ever needed, add a `backup_logs`
table then.

## API Surface (base path `/api`)

**Farmers**
- `GET /farmers?search=&active=` → 200 `Farmer[]` — AC-4, AC-6
- `POST /farmers` body `FarmerCreate` → 201 `Farmer` | 422 — AC-1
- `GET /farmers/{id}` → 200 `Farmer` | 404
- `PUT /farmers/{id}` body `FarmerUpdate` → 200 `Farmer` | 404 — AC-2
- `DELETE /farmers/{id}` → 204 (soft-deletes: is_active=false) | 404 — AC-3
- `GET /farmers/{id}/ledger` → 200 `FarmerLedger` {total_supplied_liters,
  total_earnings, total_paid, pending_balance, history: [...]} — AC-13, AC-14

**Milk Rates**
- `GET /rates` → 200 `{cow: MilkRate, buffalo: MilkRate}` — AC-11
- `PUT /rates/{milk_type}` body `MilkRateUpdate` → 200 `MilkRate` — AC-11, AC-12

**Collections**
- `GET /collections?date=&date_from=&date_to=&farmer_id=&session=&milk_type=`
  → 200 `Collection[]` — AC-10
- `POST /collections` body `CollectionCreate` → 201 `Collection` | 409 (duplicate,
  AC-8) | 422
- `PUT /collections/{id}` → 200 `Collection` | 404 — AC-9 (recalculates amount)
- `DELETE /collections/{id}` → 204 | 404

**Payments**
- `GET /payments?farmer_id=` → 200 `Payment[]` — AC-16
- `POST /payments` body `PaymentCreate` → 201 `Payment` | 422 — AC-15
- `PUT /payments/{id}` → 200 `Payment` | 404
- `DELETE /payments/{id}` → 204 | 404

**Expenses**
- `GET /expenses?category=&date_from=&date_to=` → 200 `{items: Expense[],
  total: number}` — AC-18
- `POST /expenses` → 201 `Expense` — AC-17
- `PUT /expenses/{id}` → 200 `Expense` | 404
- `DELETE /expenses/{id}` → 204 | 404

**Dashboard**
- `GET /dashboard` → 200 `DashboardSummary` {morning_liters, evening_liters,
  today_amount, pending_payments_total, monthly_liters, monthly_expenses,
  estimated_profit, recent_activities: [...]} — AC-19, AC-20

**Reports**
- `GET /reports/collections?from=&to=&farmer_id=` → 200 rows — AC-21
- `GET /reports/payments?from=&to=&farmer_id=` → 200 rows — AC-21
- `GET /reports/expenses?from=&to=&category=` → 200 rows — AC-21
- `GET /reports/farmer/{id}?from=&to=` → 200 combined farmer report — AC-21
- `GET /reports/profit?from=&to=&group_by=day|week|month` → 200 rows
  {period, collection_value, expenses, profit} — AC-21, A-2 formula
- `GET /analytics?from=&to=` → 200 `AnalyticsSummary` {collection_trend[],
  monthly_growth (%, value vs previous equal-length period),
  income_vs_expense[], profit_trend[], top_suppliers[], bottom_suppliers[],
  pending_payments_total} — AC-23
  (Excel/PDF/CSV file generation for all of the above happens **client-side**
  in the frontend from this JSON, using xlsx + jspdf; no backend file-export
  endpoints are needed — simplifies backend, avoids Python PDF/Excel deps.)

**Settings**
- `GET /settings` → 200 `Settings` — AC-25
- `PUT /settings` → 200 `Settings` — AC-25

**Backup**
- `GET /backup/export` → 200 JSON file download of all tables — AC-26
- `POST /backup/import` (multipart file upload) → 200 `{restored: true}` |
  400 (invalid file) — AC-26, requires explicit confirm on the frontend before
  calling this (destructive: replaces all data)

**Search**
- `GET /search?q=` → 200 `{farmers: Farmer[], collections: Collection[]}` —
  AC-24 (also reuses `/farmers?search=` for the Farmers page itself)

## Tech Choices & Trade-offs
- **FastAPI + SQLAlchemy + SQLite**: fixed by CEO; SQLite is a single file,
  zero-ops, perfect for a single-owner local app; rejected Postgres (needless
  ops overhead for one user).
- **Client-side export (xlsx, jspdf)** instead of Python `openpyxl`/`reportlab`
  on the backend: keeps backend dependency-light and reports are already JSON
  the frontend has in memory. Trade-off: PDF layout control is a bit less
  precise than a dedicated Python PDF lib, acceptable for tabular reports.
- **Soft-delete for farmers** (`is_active` flag) instead of hard delete:
  required to satisfy AC-3 (history must remain intact for reports) without a
  separate archive table.
- **Rate snapshot on each collection row** (`rate`, `total_amount` stored, not
  computed on read): guarantees historical collections are never altered by a
  later rate change (AC-11), keeps report queries fast.

## File / Module Layout
```
dairydesk/
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py, database.py, models.py, schemas.py, crud.py, seed.py
│       └── routers/ (farmers, rates, collections, payments, expenses,
│                      dashboard, reports, settings, backup, search).py
└── frontend/
    ├── package.json, tailwind.config.js, postcss.config.js, vite.config.js
    └── src/
        ├── main.jsx, App.jsx, api.js, index.css
        ├── components/ (Layout, StatCard, Modal, Table, QuickActions)
        └── pages/ (Dashboard, Farmers, FarmerDetail, Collections, Payments,
                     Expenses, Reports, Analytics, Settings — Settings contains
                     the Milk Rates section; no separate Rates page)
```

## Cross-Cutting Concerns
- **Errors**: FastAPI returns `{"detail": "message"}` on 4xx/5xx; frontend
  `api.js` wrapper throws on non-2xx and pages show the message in an inline
  banner/toast.
- **Config**: backend reads `CORS_ORIGINS` (default `http://localhost:5173`),
  `DATABASE_URL` (default `sqlite:///./dairydesk.db`). Frontend reads
  `VITE_API_BASE_URL` (default `http://localhost:8000/api`).
- **Auth**: none for v1.0 (Assumption A-1). CORS restricted to configured
  frontend origin.
- **Currency/formatting**: `currency_symbol` from Settings fetched once in
  `App.jsx`, provided via React context so every page formats consistently.

## Design/Palette Constraint (binding on Designer & Frontend Dev)
Tailwind theme tokens:
- `brand.sky` (primary actions, links, active nav) → Tailwind `sky-500/600`.
- `brand.green` (success/positive/profit/paid) → Tailwind `emerald-500/600`.
- White + `slate-50/100` surfaces, `slate-700/900` text.
- Restrained `rose-500` only for pending/negative money states (not part of
  the 3-color brand but needed for legibility).

## Risks
1. Duplicate-prevention (AC-8) via DB unique constraint — API must catch
   `IntegrityError` and translate to a clean 409, not leak raw SQLite error.
2. Client-side PDF/Excel export quality on large datasets — paginate/summarize
   rather than dumping thousands of rows into one PDF table.
3. Rate resolution (fat/SNF pricing) must be server-computed and stored at
   POST time; any client-side preview calc is cosmetic only (AC-29 wins).

