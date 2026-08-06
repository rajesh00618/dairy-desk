# DairyDesk — Complete Application Report (A to Z)

> Everything about the application — what it is, how it works, its data model, API,
> UI, workflow, how to run it, and how it was built.

---

## 1. What is DairyDesk?

DairyDesk is a **local-first dairy management application** for small and medium
milk collection centers in India. It replaces the paper notebook that center
owners use to track:

- Farmer details and contact information
- Daily milk collection (morning/evening, cow/buffalo) with fat/SNF quality
- Milk pricing (base rate + optional fat/SNF incentives)
- Payments made to farmers and each farmer's running ledger / pending balance
- Business expenses and profit
- Daily / weekly / monthly / per-farmer reports, with Excel / PDF / CSV export
- Backup and restore of the entire business database

Everything runs **locally on the owner's machine** — no cloud, no account, no
internet required. All data lives in a single SQLite file (`dairydesk.db`).

### Target user

A single owner (possibly with one helper) running the collection center. They are
not technical, so the UI is kept fast and simple: a collection entry must take
under 30 seconds, amounts are always auto-calculated, and the money is always
right.

---

## 2. Problem & Goal

**Problem:** Paper notebooks cause calculation mistakes, lost records, slow
monthly settlements, poor visibility into who is owed what, and no business
insight.

**Goal:** A single digital system where the owner can:

1. Record a farmer's collection in under 30 seconds, amount auto-computed
2. See each farmer's running balance (supplied, earned, paid, pending)
3. Record full or partial payments and keep balances accurate
4. See today's and this month's numbers at a glance (Dashboard)
5. Generate and export reports for settlements and accounting
6. Back up and restore all data safely

---

## 3. Feature List (A–Z)

| Feature | What it does |
|---|---|
| **Dashboard** | Today's morning/evening liters, today's total amount, total pending farmer payments, monthly liters, monthly expenses, estimated profit, recent activity feed |
| **Quick Actions** | One-click shortcuts: Add Collection, Add Farmer, Record Payment, Add Expense |
| **Farmers** | Add / edit / search / soft-delete farmers; active–inactive toggle; per-farmer detail page |
| **Farmer Ledger** | Total liters supplied, total earnings, total paid, pending balance, chronological history of collections + payments |
| **Milk Collection** | Morning/evening sessions, cow/buffalo milk, quantity, fat %, SNF %, auto-computed rate & amount; duplicate-entry protection; live rate preview |
| **Milk Rates** | Changeable cow & buffalo rates (base + optional fat/SNF incentive); apply going-forward only (history never recalculated) |
| **Payments** | Full/partial payments with mode (Cash / UPI / Bank Transfer), optional note; edit & delete with balance recalc |
| **Expenses** | Add / edit / delete expenses by category (Transport, Diesel, Electricity, Staff Salary, Maintenance, Miscellaneous) |
| **Reports** | Collection, Payment, Expense, Farmer, and Profit reports for a date range, with totals |
| **Export** | Every report exports to Excel (`.xlsx`), PDF, and CSV (UTF-8 BOM for Excel compatibility) |
| **Analytics** | Collection trend chart, monthly growth %, income vs expense chart, profit trend chart, top/bottom supplying farmers, total pending payments |
| **Search** | Find farmers by name / mobile / village; find collections by date |
| **Settings** | Dairy name, owner name, address, milk rates, currency symbol, language, theme (light/dark); Milk Rates section |
| **Backup & Restore** | One-click JSON backup of all data; restore replaces the database after explicit confirmation |

---

## 4. Technology Stack

### Backend
| Layer | Technology |
|---|---|
| Web framework | **FastAPI** (Python 3.11+) |
| ORM | **SQLAlchemy 2.0** |
| Database | **SQLite** (single file `backend/dairydesk.db`) |
| Validation | **Pydantic** schemas |
| Server | **Uvicorn** |
| Dependencies | `fastapi`, `uvicorn[standard]`, `sqlalchemy>=2.0.36`, `python-multipart` |

### Frontend
| Layer | Technology |
|---|---|
| Framework | **React 18** (Vite 5) |
| Routing | **React Router 6** |
| Styling | **Tailwind CSS 3** (custom `brand` / `cream` / `leaf` palettes) |
| Charts | **Recharts** |
| Excel/CSV export | **xlsx** (SheetJS) |
| PDF export | **jsPDF** + **jspdf-autotable** |
| Fonts | **Playfair Display** (display/serif) + **Inter** (sans) |

### Design language
Premium "luxury dairy" theme:
- Palette: **sky-blue** (`brand`) primary, **beige/cream** surfaces, **white**, **black** logo tile, green (`leaf`) for positive money
- Glassmorphism: frosted translucent cards (`bg-white/70`) with glossy light-catching edges; blurred sidebar & header
- 3D ambiance: floating glass spheres, gold/charcoal rings, beveled cubes, and gems drifting slowly behind the content (respects `prefers-reduced-motion`)
- Custom SVG logo: a minimal cow-head emblem (gold horns, serene eyes, beige muzzle) on a black rounded tile

---

## 5. Architecture Overview

```
┌───────────────────────┐      HTTP/JSON (/api)      ┌────────────────────────────┐
│   React SPA (Vite)    │ ─────────────────────────▶ │  FastAPI backend            │
│   frontend/ (port 5173)│ ◀───────────────────────── │  backend/ (port 8000/8001)  │
│   - pages, components  │   REST responses, errors   │  - routers/                 │
│   - Recharts charts    │                            │  - crud.py (all money math) │
│   - xlsx/jspdf export  │                            │  - SQLAlchemy models        │
└───────────────────────┘                            └──────────────┬─────────────┘
                                                                     │ SQLAlchemy
                                                              ┌──────▼──────┐
                                                              │ SQLite file │
                                                              │ dairydesk.db│
                                                              └─────────────┘
```

**Key principle (AC-29):** all monetary calculations — collection amounts, ledger
balances, profit — are computed **server-side** as the single source of truth.
The UI only displays server results and may *preview* figures cosmetically.

### Backend layout
```
backend/
├── requirements.txt
├── dairydesk.db                      # SQLite database (auto-created + seeded)
└── app/
    ├── main.py                       # FastAPI app, CORS, router wiring, DB init
    ├── database.py                   # engine, session, get_db dependency
    ├── models.py                     # ORM models (6 tables)
    ├── schemas.py                    # Pydantic request/response schemas
    ├── crud.py                       # all DB access + ledger/dashboard/profit math
    ├── seed.py                       # seeds default rates + settings on first run
    └── routers/                      # one router per domain
        ├── farmers.py  rates.py  collections.py  payments.py  expenses.py
        ├── dashboard.py  reports.py  settings.py  backup.py  search.py
```

### Frontend layout
```
frontend/
├── index.html                 # fonts, theme-color, mount point
├── vite.config.js             # dev server, /api proxy, chunk splitting
├── tailwind.config.js         # brand/cream/leaf palettes, fonts
└── src/
    ├── main.jsx               # React bootstrap (Router → Provider → Toast → App)
    ├── App.jsx                # route table
    ├── AppContext.jsx         # loads settings + rates once, exposes currency/dairy name
    ├── api.js                 # fetch wrapper (get/post/put/delete/upload/blob)
    ├── export.js              # exportCSV / exportExcel / exportPDF
    ├── utils.js               # currency/date/color formatters
    ├── index.css              # Tailwind + glass/aura/shape animations
    ├── components/            # Layout, Scene (Aura), StatCard, QuickActions,
    │                          #   Modal, Table, Toast, CowLogo
    └── pages/                 # Dashboard, Farmers, FarmerDetail, Collections,
                               #   Payments, Expenses, Reports, Analytics, Settings
```

---

## 6. Data Model (SQLite)

### `farmers`
| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PK | auto |
| `name` | TEXT | required |
| `mobile` | TEXT | required |
| `village` / `address` | TEXT | optional |
| `photo_url` | TEXT | optional (URL only) |
| `notes` | TEXT | optional |
| `date_added` | DATETIME | auto now |
| `is_active` | BOOLEAN | default true (soft-delete flag) |

### `milk_rates`
| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PK | auto |
| `milk_type` | TEXT | `cow` \| `buffalo` |
| `base_rate` | FLOAT | ₹ per liter |
| `fat_incentive` | FLOAT | ₹ per fat % point |
| `snf_incentive` | FLOAT | ₹ per SNF % point |
| `use_fat_pricing` | BOOLEAN | enable fat-based pricing |
| `use_snf_pricing` | BOOLEAN | enable SNF-based pricing |
| `effective_from` | DATETIME | new rate applies going forward |

Rate changes **insert a new row**; the newest row per type is the active rate.
Each collection stores its own resolved `rate`, so past entries are never altered
by later rate changes.

### `milk_collections`
| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PK | auto |
| `farmer_id` | FK → farmers | |
| `date` | DATE | indexed |
| `session` | TEXT | `morning` \| `evening` |
| `milk_type` | TEXT | `cow` \| `buffalo` |
| `quantity` | FLOAT | liters |
| `fat` / `snf` | FLOAT | % |
| `rate` | FLOAT | resolved rate snapshot at entry time |
| `total_amount` | FLOAT | `quantity × rate`, server-computed |
| `notes` | TEXT | |
| `created_at` | DATETIME | auto now |

**UNIQUE `(farmer_id, date, session, milk_type)`** enforces one entry per
farmer/date/session/milk-type (duplicate protection).

### `payments`
| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PK | |
| `farmer_id` | FK → farmers | |
| `date` | DATE | default today |
| `amount` | FLOAT | |
| `mode` | TEXT | `cash` \| `upi` \| `bank_transfer` |
| `notes` | TEXT | |
| `created_at` | DATETIME | |

### `expenses`
| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PK | |
| `date` | DATE | indexed |
| `category` | TEXT | transport / diesel / electricity / staff_salary / maintenance / miscellaneous |
| `description` | TEXT | |
| `amount` | FLOAT | |
| `created_at` | DATETIME | |

### `settings` (single row, id = 1)
`dairy_name`, `owner_name`, `address`, `default_cow_rate`,
`default_buffalo_rate` (read-only mirrors of active rates), `currency_symbol` (₹),
`language` (English), `theme` (light/dark).

---

## 7. REST API Surface (base path `/api`)

| Method & path | Purpose |
|---|---|
| `GET /health` | liveness check |
| `GET/POST /farmers` | list (with `?search=`, `?active=`) / create |
| `GET/PUT/DELETE /farmers/{id}` | read / update / soft-delete |
| `GET /farmers/{id}/ledger` | full ledger: totals + chronological history |
| `GET /rates` | current cow & buffalo rates |
| `PUT /rates/{milk_type}` | update rate (inserts new version) |
| `GET/POST /collections` | list (filter by date/date_from/date_to/farmer/session/milk_type) / create (409 on duplicate) |
| `PUT/DELETE /collections/{id}` | edit (recalculates amount) / delete |
| `GET/POST /payments` | list (`?farmer_id=`) / create |
| `PUT/DELETE /payments/{id}` | edit / delete |
| `GET/POST /expenses` | list (filter by category/date range, returns total) / create |
| `PUT/DELETE /expenses/{id}` | edit / delete |
| `GET /dashboard` | today + month summary, pending total, recent activity |
| `GET /reports/collections` | collection report + totals |
| `GET /reports/payments` | payment report + totals |
| `GET /reports/expenses` | expense report + totals |
| `GET /reports/farmer/{id}` | combined farmer report (summary + collections + payments) |
| `GET /reports/profit?group_by=day\|week\|month` | profit rows + totals |
| `GET /analytics` | trend, growth %, income-vs-expense, profit trend, top/bottom suppliers, pending total |
| `GET /search?q=` | farmers by name/mobile/village; collections by date |
| `GET/PUT /settings` | read / update settings |
| `GET /backup/export` | download full JSON backup of all 6 tables |
| `POST /backup/import` | upload backup file, **replaces all data** |

Error convention: FastAPI returns `{"detail": "message"}`; the frontend wrapper
throws an `ApiError` with the message, and pages show it in a toast/banner.

---

## 8. Key Business Formulas

- **Collection rate:** `base_rate + (fat% × fat_incentive) + (snf% × snf_incentive)`
  when the respective pricing option is enabled; otherwise just `base_rate`.
- **Collection amount:** `quantity × rate` (rounded to 2 decimals, server-side).
- **Farmer ledger:**
  - `total_liters = Σ quantity`
  - `total_earnings = Σ total_amount`
  - `total_paid = Σ payments.amount`
  - `pending_balance = total_earnings − total_paid`
- **Estimated profit (period):** `Σ collection value − Σ expenses`
  (farmer payments are a *settlement* of an already-recognized cost, not a
  separate expense, so they do not appear in profit).
- **Monthly growth:** `(current period value − previous equal-length period value)
  ÷ previous value × 100`.

---

## 9. UI Pages & Workflow

### App bootstrap
1. `main.jsx` mounts React inside `BrowserRouter`.
2. `AppProvider` fetches `/settings` and `/rates` once; toggles dark mode class
   on `<html>` based on `settings.theme`; exposes `currency` and `dairyName`
   through context.
3. `App.jsx` shows a spinner until data is ready, then renders routes inside the
   `Layout` (sidebar + header + content).

### Dashboard (`/`)
- Stat cards: Today's Morning liters, Evening liters, Today's Amount, Pending
  Farmer Payments; Monthly liters, Monthly Expenses, Estimated Profit.
- Quick Action buttons (Add Collection, Add Farmer, Record Payment, Add Expense).
- Recent Activities feed (latest collections, payments, expenses).
- Date banner for today.

### Farmers (`/farmers`)
- Table with search box (name / mobile / village, real-time).
- Add/Edit modal form (name, mobile, village, address, notes, photo URL).
- Active/Inactive toggle and delete (soft-delete).
- Click a farmer → **FarmerDetail** (`/farmers/:id`).

### Farmer Detail (`/farmers/:id`)
- Ledger summary cards: liters supplied, earnings, paid, pending.
- Chronological history (collections + payments mixed, newest first).
- Add Payment button; edit/delete entries.

### Milk Collection (`/collections`)
- Entry form: date, session (Morning/Evening), farmer (active farmers only),
  milk type (Cow/Buffalo), quantity, fat %, SNF %.
- Live rate + amount preview; amount computed from active rate + incentives.
- Duplicate attempt → clear 409 error: *"Entry already exists — edit it instead."*
- Filters: date, date range, farmer, session, milk type. Edit/delete rows.

### Payments (`/payments`)
- Select a farmer, enter amount, mode (Cash / UPI / Bank Transfer), optional note.
- List payments for a farmer with edit/delete.

### Expenses (`/expenses`)
- Add expense: date, category dropdown, description, amount.
- Filter by category and date range; running total shown.

### Reports (`/reports`)
- Pick report type + date range (+ optional farmer/category filter).
- Types: Collections, Payments, Expenses, Farmer, Profit (group by day/week/month).
- Totals section, then **Export buttons: Excel, PDF, CSV** (generated client-side).

### Analytics (`/analytics`)
- Date range selector.
- Collection Trend line/area chart, Monthly Growth %, Income vs Expenses chart,
  Profit Trend chart, Top/Bottom suppliers, Total pending payments.

### Settings (`/settings`)
- Dairy / owner / address / currency symbol / language / theme.
- **Milk Rates** section — the single place to change cow & buffalo rates
  (base + optional fat/SNF incentive). Displayed defaults are read-only mirrors.
- **Backup & Restore** — Download Backup (JSON), Restore from Backup (file
  picker + explicit confirmation modal that warns it replaces all data).
- Backups are plain JSON; owners are advised to keep them on Drive/pen drive.

### Layout & navigation
- Left sidebar: brand tile (cow logo on black) + dairy name, nav items
  (Dashboard, Farmers, Collection, Payments, Expenses, Reports, Analytics,
  Settings), footer note.
- Sticky top header with the dairy name and an "Offline-ready local records" badge.
- Mobile: hamburger opens a slide-in drawer.

---

## 10. The Design (premium luxury theme)

The app went through an explicit design evolution:
1. Initial MVP UI (plain dairy palette).
2. Dairy-themed redesign.
3. **Luxury redesign** — sky-blue + white + black + beige palette, Playfair
   Display serif for headings/values, Inter for body.
4. Ambient background: 3–4 large blurred color orbs (azure + beige) + floating
   3D objects (glass spheres, gold/charcoal rings, beveled cubes, gems, a glow
   orb) animated with drift/spin/bob, disabled under `prefers-reduced-motion`.
5. Glassmorphism: cards use translucent white + glossy top-edge highlight +
   moving light-sheen on hover + subtle 3D tilt; sidebar/header are frosted beige.
6. Logo iterations: full-body cow → cartoon face → **minimal cow-head emblem**
   (two gold horns, serene closed eyes, beige muzzle, cream top patch).

Currency/numbers use `en-IN` formatting (e.g., `₹1,23,456.00`).

---

## 11. Setup & Running

### Prerequisites
- Python 3.11+, Node.js 18+

### Backend (default port 8000; used in dev at 8001)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```
- DB auto-created and seeded on first run (Cow ₹40/L, Buffalo ₹55/L, settings row).
- Interactive API docs at `http://localhost:8000/docs`.

### Frontend (port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` to the backend
(`VITE_PROXY_TARGET` overrides the target, e.g. `http://127.0.0.1:8001`).

### Production build
```bash
cd frontend
npm run build      # outputs to frontend/dist
```

### Environment variables
| Var | Default | Used by |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173` | backend |
| `DATABASE_URL` | `sqlite:///./dairydesk.db` | backend |
| `VITE_API_BASE_URL` | `/api` | frontend |
| `VITE_PROXY_TARGET` | `http://localhost:8000` | frontend dev proxy |

---

## 12. Data & Workflow: Collection → Ledger → Payment

1. Owner sets/updates **Milk Rates** in Settings (or keeps seeded defaults).
2. Owner adds a **Farmer** (name + mobile required).
3. Each day the owner records **Collections** (morning/evening, cow/buffalo,
   liters, fat, SNF). The server computes rate + amount and stores a snapshot.
   Duplicate (same farmer/date/session/type) is rejected.
4. The **ledger** accumulates earnings automatically.
5. Owner records **Payments** (cash/UPI/bank) against farmers; pending balance
   = earnings − paid, always consistent.
6. Owner tracks **Expenses** by category.
7. **Dashboard** gives today/month at a glance; **Analytics** gives trends;
   **Reports** produce settlement-ready documents exportable to Excel/PDF/CSV.
8. Owner periodically downloads a **Backup** JSON; can **Restore** it anytime
   (restore wipes current data after confirmation).

---

## 13. Development Workflow & History

Conventional commits pushed to GitHub (`origin/main` →
`github.com/rajesh00618/dairy-desk`). History:

```
e5b5a87  Redesign logo: refined minimal cow-head emblem
a991787  Fix blank content render, reduce backdrop blur, redraw logo as cow face
620aff8  Polish luxury theme: beige glass UI, glossy card sheen, 3D tilt, full-body cow logo
a3b33b9  Add 3D floating shapes to fill empty space + new luxury logo
48baa33  Luxury redesign: sky-blue, white, black & beige palette
d6e647c  Premium redesign: refined dairy theme, calm ambient background
67e8757  Dairy-themed UI redesign + clear mock data
927d2e6  DairyDesk v1.0: FastAPI + React dairy management MVP
```

Typical loop: implement → verify in browser (no console errors) → `npm run build`
→ commit → push → user reviews → iterate.

---

## 14. Known Deliberate Decisions & Trade-offs

- **Soft-delete farmers** (`is_active`) so historical collections/payments stay
  reportable (AC-3).
- **Rate snapshot per collection** so later rate changes never rewrite history.
- **Client-side export** (xlsx/jspdf) rather than Python PDF/Excel libs — keeps
  the backend lean; exports are generated from JSON already in the browser.
- **No Backups table** — backup is a stateless export/import transaction over the
  six tables (storing dumps inside the DB would defeat the purpose).
- **No auth** in v1.0 — single-owner local app (CORS is restricted to the
  configured frontend origin).
- **Duplicate protection** is enforced by a DB unique constraint and surfaced as
  a clean HTTP 409.

## 15. Out of Scope (v1.0) / Future Ideas

- Multi-user accounts, roles, multi-tenant
- Cloud sync / cloud backup, WhatsApp/SMS notifications, QR/barcode farmer cards
- Native mobile app, offline PWA, voice entry
- Payment gateway integration (payments are recorded, not processed)
- Photo upload (only a URL field), multi-currency beyond a display symbol

---

## 16. Repository at a Glance

```
dairydesk/
├── README.md                 # quick start
├── 01-spec.md                # product spec & acceptance criteria
├── 02-architecture.md        # architecture decisions
├── report.md                 # this document
├── backend/                  # FastAPI + SQLAlchemy + SQLite
└── frontend/                 # React + Vite + Tailwind SPA
```

**Total codebase:** ~4,400 lines across backend (`app/`), frontend pages,
components, and utilities. Run backend on :8000, frontend on :5173, open the
browser, and the app is ready to use — offline, local-first, no account needed.
