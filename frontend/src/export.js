import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 200);
}

function escCSV(v) {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportCSV(filename, headers, rows) {
  const lines = [headers.map(escCSV).join(",")];
  for (const r of rows) lines.push(r.map(escCSV).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  downloadBlob(blob, filename);
}

export function exportExcel(filename, sheets) {
  const wb = XLSX.utils.book_new();
  for (const s of sheets) {
    const ws = XLSX.utils.aoa_to_sheet([s.header, ...s.rows]);
    ws["!cols"] = s.header.map((_, i) => ({ wch: 16 }));
    XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}

export function exportPDF(filename, title, columns, rows, opts = {}) {
  const doc = new jsPDF({
    orientation: opts.orientation || "landscape",
    unit: "pt",
    format: "a4",
  });
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text(title, 40, 42);
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on ${new Date().toLocaleString("en-IN")}`, 40, 58);
  if (opts.subtitle) {
    doc.text(opts.subtitle, 40, 72);
  }
  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: opts.subtitle ? 82 : 70,
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [2, 132, 199], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    margin: { left: 40, right: 40 },
  });
  if (opts.footer) {
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(opts.footer, 40, (doc.lastAutoTable.finalY || 500) + 24);
  }
  doc.save(filename);
}
