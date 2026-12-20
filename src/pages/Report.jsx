import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { hasAnyRole } from "../utils/roleUtils"
import { DayBook, GstReport, OldGoldReport, StockValuation } from "../Components/reports/AccountReports"
import RevenueIcon from "../assets/Icon/toller_money.svg"
import GoldIcon from "../assets/Icon/total_branch.svg"
import CustomerIcon from "../assets/Icon/Customer_brown.svg"
import StaffIcon from "../assets/Icon/staff.svg"
import FilterIcon from "../assets/Icon/Hamburger.svg"
import {
  getBranchPerformance,
  getReportTrend,
  getReportsSummary,
  getSalesByCategory,
  getSchemeCollection,
} from "../services/reports"

const UpIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
)

const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const STATUS_STYLES = {
  IN_STOCK: "bg-emerald-50 text-emerald-600",
  LOW_STOCK: "bg-amber-50 text-amber-600",
  OUT: "bg-red-50 text-red-500",
}

function formatCurrency(value) {
  const number = Number(value || 0)
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(1)}Cr`
  if (number >= 100000) return `₹${(number / 100000).toFixed(1)}L`
  return `₹${number.toLocaleString("en-IN")}`
}

const REPORT_TABS = [
  { key: "overview", label: "Overview" },
  { key: "gst", label: "GST report" },
  { key: "daybook", label: "Day book" },
  { key: "oldgold", label: "Old gold" },
  { key: "valuation", label: "Stock valuation" },
]

const TAB_TITLES = {
  gst: ["GST Report", "Invoice-wise taxable value, CGST and SGST (HSN 7113) for the period"],
  daybook: ["Day Book", "Collections by payment mode, scheme installments and old gold for a day"],
  oldgold: ["Old Gold Register", "Old gold taken in against invoices"],
  valuation: ["Stock Valuation", "Stock on hand valued at today's live gold rate"],
}

export default function ReportsPage() {
  const user = useSelector((state) => state.auth.user)
  const isAdmin = hasAnyRole(user, ["SUPER_ADMIN", "SHOP_ADMIN", "BRANCH_ADMIN"])
  const [tab, setTab] = useState("overview")
  const active = isAdmin ? tab : "overview"

  return (
    <div className="flex flex-col gap-2">
      {isAdmin && (
        <div className="flex flex-wrap gap-2 px-4 pt-3 print:hidden">
          {REPORT_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-[12px] font-bold rounded-xl transition ${active === t.key ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-stone-600 hover:bg-amber-50"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      {active === "overview" ? (
        <ReportsAnalyticsPage />
      ) : (
        <div className="px-4 py-3 flex flex-col gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">{TAB_TITLES[active][0]}</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">{TAB_TITLES[active][1]}</p>
          </div>
          {active === "gst" && <GstReport />}
          {active === "daybook" && <DayBook />}
          {active === "oldgold" && <OldGoldReport />}
          {active === "valuation" && <StockValuation />}
        </div>
      )}
    </div>
  )
}

function ReportsAnalyticsPage() {
  const [chartFilter, setChartFilter] = useState("all")
  const [summary, setSummary] = useState({})
  const [trend, setTrend] = useState([])
  const [branchPerformance, setBranchPerformance] = useState([])
  const [categories, setCategories] = useState([])
  const [schemes, setSchemes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let mounted = true

    async function loadData() {
      setLoading(true)
      setError("")
      try {
        const [summaryRes, trendRes, branchRes, categoryRes, schemeRes] = await Promise.all([
          getReportsSummary(),
          getReportTrend({ metal: chartFilter }),
          getBranchPerformance(),
          getSalesByCategory(),
          getSchemeCollection(),
        ])
        if (!mounted) return
        setSummary(summaryRes || {})
        setTrend(trendRes || [])
        setBranchPerformance(branchRes || [])
        setCategories(categoryRes || [])
        setSchemes(schemeRes || [])
      } catch {
        if (!mounted) return
        setError("Unable to load reports right now")
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadData()
    return () => {
      mounted = false
    }
  }, [chartFilter])

  const maxTrendValue = useMemo(() => {
    const values = trend.map((d) => Number(d.revenue || 0))
    return Math.max(1, ...values)
  }, [trend])

  const maxBranchRevenue = useMemo(() => {
    const values = branchPerformance.map((b) => Number(b.revenue || 0))
    return Math.max(1, ...values)
  }, [branchPerformance])

  const stats = [
    {
      label: "TOTAL REVENUE (MONTH)",
      value: formatCurrency(summary.total_revenue_month),
      change: "Monthly gross",
      icon: RevenueIcon,
    },
    {
      label: "GOLD ITEMS",
      value: formatCurrency(summary.gold_items_revenue),
      change: "Gold category sales",
      icon: GoldIcon,
    },
    {
      label: "SILVER ITEMS",
      value: formatCurrency(summary.silver_items_revenue),
      change: "Silver category sales",
      icon: StaffIcon,
    },
    {
      label: "NEW CUSTOMERS",
      value: Number(summary.new_customers_month || 0).toLocaleString("en-IN"),
      change: "Onboarded this month",
      icon: CustomerIcon,
    },
    {
      label: "ITEMS SOLD",
      value: Number(summary.items_sold_month || 0).toLocaleString("en-IN"),
      change: "Total quantity sold",
      icon: StaffIcon,
    },
  ]

  return (
    <div className="min-h-screen px-4 py-5 font-sans bg-[#F8F6F1]">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">
        <div className="mb-1">
          <h1 className="text-xl font-extrabold text-stone-800">Reports & Analytics</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">Revenue, stock, and performance overview</p>
        </div>

        {error ? <div className="text-sm text-red-500">{error}</div> : null}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F5E6C8] flex items-center justify-center shrink-0">
                  <img src={s.icon} alt={s.label} className="w-4 h-4 object-contain" />
                </div>
                <p className="text-[9px] font-extrabold tracking-widest text-stone-400 uppercase leading-tight">{s.label}</p>
              </div>
              <p className="text-[28px] font-bold text-[#1E1B39] leading-none">{loading ? "..." : s.value}</p>
              <div className="flex items-center gap-1 text-emerald-500">
                <UpIcon />
                <span className="text-[10px] font-semibold">{s.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-extrabold text-stone-800">Monthly Revenue Trend</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setChartFilter((v) => (v === "all" ? "gold" : v === "gold" ? "silver" : "all"))}
                  className="flex items-center gap-1 px-3 py-1.5 border border-[#D6B36D] rounded-lg text-[10px] font-bold text-[#C58E18] hover:bg-amber-50"
                >
                  {chartFilter.toUpperCase()} <ChevronDown />
                </button>
              </div>
            </div>

            <div className="flex gap-1 items-end h-48 mt-2 relative">
              <div className="flex-1 flex items-end gap-1.5 h-full">
                {trend.map((d) => {
                  const value = Number(d.revenue || 0)
                  const heightPct = (value / maxTrendValue) * 100
                  const isHighlight = d.month === "Dec" || d.month === "Apr"
                  return (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1 justify-end h-full group relative">
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        <div className="bg-[#1E1B39] text-white text-[9px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                          {formatCurrency(value)}
                        </div>
                      </div>
                      <div
                        className={`w-full rounded-t-lg transition-all ${isHighlight ? "bg-[#C99A2E]" : "bg-[#E8D9B0]"}`}
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[8px] text-stone-400 font-medium mt-1">{d.month}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <h2 className="text-[13px] font-extrabold text-stone-800 mb-0.5">Branch Performance</h2>
            <p className="text-[10px] text-stone-400 mb-4">Revenue this month</p>
            <div className="flex flex-col gap-3.5">
              {branchPerformance.map((b) => {
                const pct = Math.round((Number(b.revenue || 0) / maxBranchRevenue) * 100)
                return (
                  <div key={b.branch_id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-[#2C2C2C]">{b.branch_name}</span>
                      <span className="text-[11px] font-bold text-[#C58E18]">{formatCurrency(b.revenue)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-stone-100">
                      <div className="h-1.5 rounded-full bg-[#C99A2E]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFEAE0]">
              <h2 className="text-[13px] font-extrabold text-stone-800">Sales by Category</h2>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-200 text-stone-600 text-[10px] font-extrabold rounded-lg hover:bg-amber-50 shadow-sm">
                <img src={FilterIcon} alt="Filter" className="w-3 h-3" />
                Filter
              </button>
            </div>
            <table className="w-full">
              <thead className="bg-[#FBFAF7]">
                <tr className="border-b border-[#ECE7DD]">
                  {["CATEGORY", "ITEMS", "WEIGHT (G)", "REVENUE", "STATUS"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[9px] font-bold tracking-[1.5px] text-[#B7AE9B]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.category} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">
                    <td className="px-4 py-3 text-[11px] font-bold text-[#242424]">{c.category}</td>
                    <td className="px-4 py-3 text-[11px] text-[#656565]">{c.items}</td>
                    <td className="px-4 py-3 text-[11px] text-[#656565]">{Number(c.weight_grams || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-[12px] font-semibold text-[#C58E18]">{formatCurrency(c.revenue)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-semibold ${STATUS_STYLES[c.status] || STATUS_STYLES.IN_STOCK}`}>
                        {(c.status || "IN_STOCK").replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <h2 className="text-[13px] font-extrabold text-stone-800 mb-0.5">Scheme Collection</h2>
            <p className="text-[10px] text-stone-400 mb-4">Monthly instalments received</p>
            <div className="flex flex-col gap-5">
              {schemes.map((s) => (
                <div key={s.scheme_id}>
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="text-[12px] font-bold text-[#242424]">{s.scheme_name}</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">{s.members} members · ₹{Number(s.average_installment || 0).toLocaleString("en-IN")} avg</p>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#C58E18]">{formatCurrency(s.collected_amount)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 mt-2">
                    <div className="h-1.5 rounded-full bg-emerald-400" style={{ width: `${s.collected_percent}%` }} />
                  </div>
                  <p className="text-[9px] text-stone-400 mt-1 text-right">{s.collected_percent}% collected</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
