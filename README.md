# DairyDesk

Local-first dairy management app for small Indian dairies — record milk collections, track farmer ledgers, manage payments/expenses, and export business reports. All data stays on your machine (SQLite).

## Stack

- **Backend:** FastAPI + SQLAlchemy + SQLite (`backend/`)
- **Frontend:** React + Vite + Tailwind + Recharts (`frontend/`)

## Prerequisites

- Python 3.11+
- Node.js 18+

## Setup & Run

### 1. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The SQLite database `backend/dairydesk.db` is created automatically on first run and seeded with default milk rates (Cow ₹40/L, Buffalo ₹55/L). Set `DATABASE_URL` to use a different DB file.

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

The dev server proxies `/api` to the backend. If your backend runs on a different port, set it:

```bash
VITE_PROXY_TARGET=http://127.0.0.1:8001 npm run dev
```

### Production build

```bash
cd frontend
npm run build   # outputs to frontend/dist
```

## Deploy on Render

DairyDesk is pre-configured as a **single Docker web service** — FastAPI serves both
the API (`/api`) and the built React app from the same origin, so there's no CORS or
proxy configuration needed. The `Dockerfile` builds the React app and runs uvicorn in
one image. Deploying via Docker is intentional: Render would otherwise auto-detect the
repo as a **Node.js** service (because of `frontend/package.json`) and fail to start.

1. Push this repo to GitHub.
2. In the [Render dashboard](https://dashboard.render.com), click **New → Blueprint**.
3. Select the repo and choose `render.yaml` (auto-detected). Render builds the Docker
   image (frontend → backend) and starts uvicorn.
   - Manual alternative: **New → Web Service** → repo → Runtime **Docker**. Render
     detects `Dockerfile` automatically; there is no build/start command to fill in.
4. Open the generated `https://dairydesk.onrender.com` URL.

**Important — free-tier data is ephemeral:** Render's free plan wipes the SQLite
database on every restart/redeploy, so deployed data does not persist. For permanent
records, upgrade the service and add a persistent disk, then set
`DATABASE_URL=sqlite:////var/data/dairydesk.db` (mount disk at `/var/data`), or use a
managed Postgres database. For your real day-to-day business records, the local
installation (this README above) remains the source of truth.

## Features

- **Dashboard** — today's collections, pending payments, monthly profit, recent activity
- **Farmers** — manage farmers, per-farmer ledger with running balance
- **Milk Collection** — morning/evening entries with cow/buffalo split, optional fat/SNF pricing, live rate preview, duplicate-entry protection (one entry per farmer/date/session/milk-type)
- **Rates** — changeable base/fat/SNF rates that apply to new entries only (past entries never recalculated)
- **Payments & Expenses** — record against farmer ledgers, category tags
- **Reports** — collection, payment, expense, farmer, and profit reports with CSV/Excel/PDF export
- **Analytics** — collection trends, income vs expense, profit trend, top/bottom suppliers
- **Backup & Restore** — one-click JSON backup of all data; restore replaces the database

## API

Interactive docs at http://localhost:8000/docs once the backend is running.

## Project docs

- `01-spec.md` — product spec & acceptance criteria
- `02-architecture.md` — architecture decisions
