import { useEffect, useMemo, useState } from "react"

import { useNavigate } from "react-router-dom"
import { getBranchesOverview } from "../../services/analytics"

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-500",
  New:    "bg-blue-50 text-blue-500",
  Slow:   "bg-orange-50 text-amber-500",
};

// ── Sub-component ────────────────────────────────────────────────────────────
function BranchItem({ initials, color, name, sub, customers, thisMonth, today, amount, status, isLast }) {
  return (
    <tr className={`hover:bg-amber-50 transition-colors ${!isLast ? "border-b border-dashed border-amber-100" : ""}`}>
      <td className="py-4 px-6">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-xs font-extrabold shrink-0`}>
            {initials}
          </div>
          <div>
            <p className="text-xs font-extrabold text-stone-800">{name}</p>
            <p className="text-xs font-medium text-stone-400 mt-0.5">{sub}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-6 text-xs text-stone-700 font-extrabold">
        {customers.toLocaleString()}
      </td>
      <td className="py-4 px-6 text-xs text-yellow-600 font-extrabold">
        {thisMonth}
      </td>
      <td className="py-4 px-6 text-xs text-emerald-500 font-extrabold">
        {amount}
      </td>
      <td className="py-4 px-6">
        <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${STATUS_STYLES[status] ?? STATUS_STYLES.Active}`}>
          {status}
        </span>
      </td>
    </tr>
  );
}

// ── Export: renders full branch table ────────────────────────────────────────
export default function BranchRow() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadBranches = async () => {
    try {
      setLoading(true)
      setError("")
      const data = await getBranchesOverview({ period: "month", limit: 6 })
      setRows(data)
    } catch {
      setError("Unable to load branch overview")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBranches()
  }, [])

  const formattedRows = useMemo(
    () =>
      rows.map((item, index) => {
        const initials = (item.name || "BR")
          .split(" ")
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase()
        const colors = ["bg-yellow-700", "bg-emerald-600", "bg-violet-600", "bg-sky-600", "bg-rose-500", "bg-slate-500"]
        return {
          initials,
          color: colors[index % colors.length],
          name: item.name,
          sub: item.location || "-",
          customers: Number(item.customers || 0),
          thisMonth: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact" }).format(Number(item.this_month_revenue || 0)),
          today: "",
          amount: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(item.today_revenue || 0)),
          status: (item.status || "ACTIVE").charAt(0) + (item.status || "ACTIVE").slice(1).toLowerCase(),
        }
      }),
    [rows],
  )

  return (
    <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Branch Overview</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Performance & gold rate across all locations</p>
        </div>
        <button type="button" onClick={() => navigate("/branches")} className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors">
          View All
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto pb-2">
        {error && (
          <div className="px-6 py-4 text-sm text-red-700 bg-red-50 border-y border-red-100 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={loadBranches} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold">Retry</button>
          </div>
        )}
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-amber-100">
              {["BRANCH", "CUSTOMERS", "THIS MONTH", "TODAY", "STATUS"].map((h) => (
                <th key={h} className="text-left text-xs uppercase tracking-widest text-stone-400 font-extrabold px-6 py-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 4 }).map((_, idx) => (
              <tr key={idx} className="border-b border-dashed border-amber-100">
                <td className="py-4 px-6" colSpan={5}>
                  <div className="h-8 bg-amber-50 rounded animate-pulse" />
                </td>
              </tr>
            ))}
            {!loading && !error && formattedRows.length === 0 && (
              <tr>
                <td className="py-6 px-6 text-sm text-stone-400" colSpan={5}>No branch overview data found</td>
              </tr>
            )}
            {!loading && !error && formattedRows.map((branch, index) => (
              <BranchItem key={`${branch.name}-${index}`} {...branch} isLast={index === formattedRows.length - 1} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}