export function fmtMoney(n, symbol = "₹") {
  const v = Number(n || 0);
  return `${symbol}${v.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function fmtNum(n, digits = 2) {
  return Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function fmtLiters(n) {
  return `${fmtNum(n, 2)} L`;
}

export function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function fmtDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDaysISO(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function monthStartISO() {
  return `${todayISO().slice(0, 8)}01`;
}

export function monthAgoISO() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function titleCase(s) {
  if (!s) return "";
  return s
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function categoryColor(cat) {
  const map = {
    transport: "bg-sky-100 text-sky-700",
    diesel: "bg-amber-100 text-amber-700",
    electricity: "bg-yellow-100 text-yellow-700",
    staff_salary: "bg-violet-100 text-violet-700",
    maintenance: "bg-slate-200 text-slate-700",
    miscellaneous: "bg-slate-100 text-slate-600",
  };
  return map[cat] || map.miscellaneous;
}

export function sessionColor(session) {
  return session === "morning"
    ? "bg-amber-100 text-amber-700"
    : "bg-indigo-100 text-indigo-700";
}

export function milkTypeColor(mt) {
  return mt === "cow" ? "bg-sky-100 text-sky-700" : "bg-orange-100 text-orange-700";
}

export function modeColor(mode) {
  const map = {
    cash: "bg-emerald-100 text-emerald-700",
    upi: "bg-brand-100 text-brand-700",
    bank_transfer: "bg-violet-100 text-violet-700",
  };
  return map[mode] || "bg-slate-100 text-slate-600";
}
