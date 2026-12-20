import { formatINR } from "./format"

/** ₹ in lakhs / crores for headline numbers: 1250000 -> "₹12.50 L". Exact value below 1 lakh. */
export function formatCompactINR(value) {
  const n = Number(value || 0)
  const abs = Math.abs(n)
  if (abs >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`
  if (abs >= 100000) return `₹${(n / 100000).toFixed(2)} L`
  return formatINR(n)
}

export function formatWeight(value, digits = 3) {
  return `${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })} g`
}
