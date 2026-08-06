# DairyDesk — Specification (v1.0)

## Problem
Small and medium milk collection center owners currently track farmer details, daily
milk collection (fat/SNF/quantity), rates, payments, and expenses across paper
notebooks. This causes calculation mistakes, lost records, slow monthly
settlements, poor visibility into pending farmer balances, and no business
insight. DairyDesk replaces this with a single digital system for the owner.

## Users
- **Primary: Milk Collection Center Owner.** Runs the whole business solo (or
  with one helper). Cares about: speed (entering a collection must be fast),
  correctness (amount must always be right), knowing who owes what, and seeing
  whether the business is profitable at a glance. Basic smartphone/computer
  literacy only — no technical background.

## User Stories
1. As the owner, I want to record a farmer's morning/evening milk collection in
   under 30 seconds with the amount auto-calculated, so that I never have to do
   manual math or make errors.
2. As the owner, I want to see each farmer's running balance (supplied, earned,
   paid, pending), so that I always know who I owe money to.
3. As the owner, I want to record full or partial payments to a farmer, so that
   balances stay accurate and I have proof of what was paid.
4. As the owner, I want a dashboard that shows today's and this month's numbers
   at a glance, so I can run the business without digging through records.
5. As the owner, I want to generate and export daily/monthly/farmer reports, so
   I can do settlements and keep records for accounting.
6. As the owner, I want to back up and restore my data, so that I don't lose my
   business records if something goes wrong with my device.

## Acceptance Criteria

### Farmer Management
- **AC-1**: Given the Farmers page, when the owner submits the "Add Farmer" form
  with at least Name and Mobile Number, a new farmer is created with an
  auto-generated ID, `date_added` set to now, and `is_active = true` by default.
- **AC-2**: Given an existing farmer, when the owner edits any field and saves,
  the farmer record is updated and reflected immediately in the farmer list.
- **AC-3**: Given an existing farmer, when the owner deletes them, the farmer is
  removed from the active list (soft-delete/deactivate is acceptable) and their
  historical collections/payments remain intact for reporting.
- **AC-4**: Given the Farmers page, when the owner types into the search box, the
  list filters in real time by name, mobile number, or village.
- **AC-5**: Given a farmer, when the owner opens their detail page, they see the
  farmer's full ledger (see AC-11–AC-13) and full collection/payment history.
- **AC-6**: The owner can toggle a farmer between Active and Inactive without
  deleting them; inactive farmers are excluded from the collection-entry farmer
  picker by default but still visible/searchable on the Farmers page.

### Daily Milk Collection
- **AC-7**: Given the Collection page, when the owner selects a date, session
  (Morning/Evening), farmer, milk type (Cow/Buffalo), quantity, fat %, and SNF
  %, the system computes `rate` from the active Milk Rate configuration and
  `total_amount = quantity × rate` automatically, without manual entry of the
  amount.
- **AC-8**: Given a farmer already has a collection entry for the same date +
  session + milk type, when the owner tries to add another one for that exact
  combination, the system blocks it with a clear error message ("Entry already
  exists — edit it instead") rather than creating a duplicate.
- **AC-9**: The owner can edit or delete any existing collection entry; editing
  recalculates the total amount automatically.
- **AC-10**: The owner can view/filter past collections by date, date range,
  farmer, session, and milk type.

### Rate Management
- **AC-11**: The owner can view and update the current Cow Milk Rate and Buffalo
  Milk Rate at any time; the new rate applies to all collections entered after
  the change (past entries are not recalculated). Rate Management lives in the
  **Settings page's "Milk Rates" section** — it is the single place to change
  rates; Settings' displayed default rates are read-only mirrors of the active
  rates (they are not editable in two places).
- **AC-12**: The owner can optionally enable fat-based and/or SNF-based pricing
  per milk type; when enabled, the effective rate = base rate + (fat% ×
  fat-incentive/point) + (SNF% × snf-incentive/point).

### Farmer Ledger
- **AC-13**: Given a farmer, the ledger shows: total milk supplied (liters),
  total earnings (₹ from collections), total payments received (₹), and pending
  balance (earnings − payments), always consistent with the underlying
  collection and payment records.
- **AC-14**: The ledger includes a chronological transaction history combining
  collections and payments.

### Payments
- **AC-15**: Given a farmer with a pending balance, when the owner records a
  payment (full or partial amount, with mode = Cash/UPI/Bank Transfer, optional
  note), the farmer's pending balance decreases by the payment amount
  immediately.
- **AC-16**: The owner can view a farmer's full payment history and edit/delete
  a payment, with the balance recalculating accordingly.

### Expense Management
- **AC-17**: The owner can add an expense with Date, Category (Transport,
  Diesel, Electricity, Staff Salary, Maintenance, Miscellaneous), Description,
  and Amount, and can edit/delete expenses.
- **AC-18**: The owner can filter expenses by category and date range and see a
  total for the filtered set.

### Dashboard
- **AC-19**: The Dashboard shows, for the current day: Morning Collection
  (liters), Evening Collection (liters), Today's Total Amount (₹), and Pending
  Farmer Payments (₹ total across all farmers) — and for the current month:
  Monthly Collection (liters), Monthly Expenses (₹), Estimated Profit (₹, see
  A-2 for formula).
- **AC-20**: The Dashboard shows a Recent Activities list (latest collections,
  payments, expenses) and Quick Action buttons: Add Collection, Add Farmer,
  Record Payment, Add Expense, each opening the respective form.

### Reports & Analytics
- **AC-21**: The owner can generate Daily, Weekly, Monthly, Farmer, Collection,
  Payment, Expense, and Profit reports for a selected date range.
- **AC-22**: Every report can be exported as Excel (.xlsx), PDF, and CSV from
  the Reports page.
- **AC-23**: The Analytics view shows: Collection Trend (chart), Monthly Growth
  (% change in collection value vs the previous period), Income vs Expenses
  (chart), Profit Trend (chart), and lists of Highest/Lowest supplying farmers
  and total Pending Payments for a selected period.

### Search
- **AC-24**: A global/contextual search allows finding farmers by name, mobile
  number, or village, and collections by date.

### Settings
- **AC-25**: The owner can view/update Dairy Name, Owner Name, Address, Default
  Cow/Buffalo Milk Rates, Currency symbol, Language label, and Theme; saved
  settings persist and are reflected across the app (e.g., currency symbol in
  all amount displays).

### Backup & Restore
- **AC-26**: The owner can trigger a manual backup that downloads a complete
  export of all business data (Farmers, Milk_Collections, Milk_Rates, Payments,
  Expenses, Settings) as a single JSON file, and can restore from a previously
  exported backup file, replacing current data after explicit confirmation.

### Cross-cutting / Non-functional
- **AC-27**: All pages render correctly and remain usable on a mobile viewport
  (≥360px width) as well as desktop.
- **AC-28**: The UI uses a dairy-themed palette of white (base/background),
  sky blue (primary actions/brand), and green (positive/success/profit
  indicators) consistently across all pages.
- **AC-29**: All monetary calculations (collection amount, ledger balances,
  profit) are computed server-side as the source of truth, so the UI cannot
  drift from the database.

## Non-Goals (v1.0)
- Multi-user accounts, roles, or multi-tenant support (single-owner app only).
- Cloud sync/cloud backup, WhatsApp/SMS notifications, QR/barcode cards, native
  mobile app, offline-first PWA behavior, voice entry — all listed as **Future
  Enhancements** in the PRD and out of scope for v1.0.
- Payment gateway integration (payments are recorded, not processed).
- Multi-currency support beyond a display symbol/label.

## Assumptions
- **A-1**: Single-owner, single-device local app for v1.0 — no login/auth is
  required to meet the PRD; can be added later without changing the data model.
- **A-2**: Estimated Profit = Total Collection Value (₹, from milk_collections)
  − Total Expenses (₹) for the selected period. Farmer payments affect cash-in-
  hand/pending balance but not this profit formula (payments are a settlement
  of an already-recognized cost, not a separate expense) — Architect to
  document this precisely.
- **A-3**: Dairy-themed palette = white background/surfaces, sky-blue as the
  primary brand/action color, green reserved for positive/success states
  (active, paid, profit) — firm design constraint, not a suggestion.
- **A-4**: Backup/restore is file-based (export/import a JSON dump the owner
  stores manually) rather than automatic cloud backup, per PRD's own "Future
  Enhancements: Cloud Backup" note.
- **A-5**: "Photo (Optional)" for farmers is a nice-to-have image URL field; not
  required for MVP completeness.

## Open Questions
1. Should Estimated Profit treat farmer payments as the cost basis instead of
   collection value, when payments lag behind collection? Assumed: use
   collection value (A-2); revisit if the owner disagrees.
2. Is a simple PIN/passcode lock desired for this single-user app? Assumed: no
   login screen for v1.0 (A-1).
3. Should deleted farmers be fully removed or always soft-deleted (kept for
   historical reporting)? Assumed: soft-delete (AC-3) to preserve report
   integrity.

