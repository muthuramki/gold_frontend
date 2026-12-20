// Client-side CSV export (opens fine in Excel; UTF-8 BOM keeps the ₹ symbol intact).

function cell(value) {
  if (value === null || value === undefined) return ""
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/**
 * columns: [{ key, label, value?: (row) => any }]
 */
export function toCsv(rows, columns) {
  const header = columns.map((c) => cell(c.label)).join(",")
  const lines = (rows || []).map((row) => columns.map((c) => cell(c.value ? c.value(row) : row[c.key])).join(","))
  return [header, ...lines].join("\r\n")
}

export function downloadCsv(filename, rows, columns) {
  const blob = new Blob(["﻿" + toCsv(rows, columns)], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** dd-mm-yyyy for CSV cells / report headings. */
export function ddmmyyyy(value) {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  const dd = String(d.getDate()).padStart(2, "0")
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  return `${dd}-${mm}-${d.getFullYear()}`
}

/** Today in yyyy-mm-dd (local time) for <input type="date">. */
export function isoToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function isoMonthStart() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`
}
