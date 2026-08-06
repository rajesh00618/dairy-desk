import { useMemo, useState } from "react";

export default function Table({ columns, rows, keyFn, empty = "No records found", footer }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) =>
      columns.some((c) => (c.searchable === false ? false : String(c.value ? c.value(r) : r[c.key] ?? "").toLowerCase().includes(q)))
    );
  }, [rows, columns, query]);

  return (
    <div className="card overflow-hidden p-0">
      <div className="flex items-center gap-2 border-b border-slate-100 p-3 dark:border-slate-700">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search this table…"
          className="input max-w-xs"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`th ${c.align === "right" ? "text-right" : ""}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {filtered.map((r) => (
              <tr
                key={keyFn(r)}
                className="transition hover:bg-brand-50/60 dark:hover:bg-slate-700/40"
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`td ${c.align === "right" ? "text-right" : ""} ${c.width || ""}`}
                  >
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-10 text-center text-sm text-slate-400">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
          {footer && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold dark:border-slate-600 dark:bg-slate-800/70">
                {columns.map((c) => (
                  <td key={c.key} className={`td font-semibold ${c.align === "right" ? "text-right" : ""}`}>
                    {c.footer ? c.footer(filtered) : ""}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
