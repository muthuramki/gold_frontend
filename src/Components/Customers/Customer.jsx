import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import CustomerIcon from "../../assets/Icon/Customer_brown.svg"
import FilterIcon from "../../assets/Icon/Hamburger.svg"
import PlusIcon from "../../assets/Icon/plus.svg"
import { getBranches } from "../../services/branches"
import { getCustomers, getCustomersSummary } from "../../services/customers"

const TYPE_STYLES = {
  VIP: "bg-[#FFF4D8] text-[#C8952E]",
  REGULAR: "bg-blue-50 text-blue-500",
  NEW: "bg-stone-100 text-stone-500",
}

const SCHEME_STYLES = { default: "bg-emerald-50 text-emerald-600" }

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`
}

function formatDate(value) {
  if (!value) return "-"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "-"
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

function getInitials(name) {
  if (!name) return "NA"
  const parts = name.trim().split(" ")
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function CustomersPage() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState({ total_customers: 0, new_this_month: 0, active_scheme_members: 0, inactive_scheme_members: 0 })
  const [customers, setCustomers] = useState([])
  const [branchOptions, setBranchOptions] = useState([])
  const [activeBranchId, setActiveBranchId] = useState(null)
  const [activeTab, setActiveTab] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [pagination, setPagination] = useState({ total: 0, page: 1, page_size: 10, total_pages: 0, type_counts: { all: 0, vip: 0, regular: 0, new: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    getCustomersSummary().then((res) => setSummary(res || {})).catch(() => {})
    getBranches({ page: 1, page_size: 100 }).then((res) => setBranchOptions(Array.isArray(res?.items) ? res.items : [])).catch(() => {})
  }, [])

  useEffect(() => {
    let mounted = true
    async function loadCustomers() {
      setLoading(true)
      setError("")
      try {
        const typeFilters = [null, "VIP", "REGULAR", "NEW"]
        const params = { page, page_size: pageSize }
        if (typeFilters[activeTab]) params.type = typeFilters[activeTab]
        if (activeBranchId !== null) params.branch_id = activeBranchId
        const payload = await getCustomers(params)
        if (!mounted) return
        setCustomers(Array.isArray(payload?.customers) ? payload.customers : [])
        setPagination({
          total: Number(payload?.total || 0),
          page: Number(payload?.page || page),
          page_size: Number(payload?.page_size || pageSize),
          total_pages: Number(payload?.total_pages || 0),
          type_counts: payload?.type_counts || { all: 0, vip: 0, regular: 0, new: 0 },
        })
      } catch {
        if (mounted) setError("Unable to load customers right now")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadCustomers()
    return () => {
      mounted = false
    }
  }, [activeTab, activeBranchId, page, pageSize])

  const tabs = useMemo(() => ([
    `All (${pagination.type_counts?.all || 0})`,
    `VIP (${pagination.type_counts?.vip || 0})`,
    `Regular (${pagination.type_counts?.regular || 0})`,
    `New (${pagination.type_counts?.new || 0})`,
  ]), [pagination.type_counts])

  const branchPills = useMemo(() => {
    const items = [{ id: null, label: "All Branches" }]
    branchOptions.forEach((branch) => items.push({ id: branch.id, label: branch.branch_name || "Unknown" }))
    return items
  }, [branchOptions])

  const stats = [
    { label: "TOTAL CUSTOMERS", value: Number(summary.total_customers || 0).toLocaleString("en-IN"), change: `${summary.new_this_month || 0} this month`, icon: CustomerIcon },
    { label: "NEW THIS MONTH", value: Number(summary.new_this_month || 0).toLocaleString("en-IN"), change: "Latest onboardings", icon: CustomerIcon },
    { label: "ACTIVE SCHEME MEMBERS", value: Number(summary.active_scheme_members || 0).toLocaleString("en-IN"), change: "Enrolled and active", icon: CustomerIcon },
    { label: "INACTIVE SCHEME MEMBERS", value: Number(summary.inactive_scheme_members || 0).toLocaleString("en-IN"), change: "Not in active plans", icon: CustomerIcon },
  ]

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Customers</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">All customer records across branches</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button onClick={() => navigate("/customers/add")} className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm">
              <img src={PlusIcon} alt="Plus" className="w-4 h-4" />
              Add Customer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center"><img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" /></div>
                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">{s.label}</p>
              </div>
              <p className="text-[34px] font-bold text-[#1E1B39] leading-none">{s.value}</p>
              <span className="text-xs font-semibold text-emerald-500">{s.change}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-4xl border border-[#E9E3D7] shadow-sm overflow-hidden mt-1">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#EFEAE0] flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              {tabs.map((tab, i) => (
                <button key={tab} onClick={() => { setActiveTab(i); setPage(1) }} className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${activeTab === i ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {branchPills.map((branch) => (
                <button key={String(branch.id)} onClick={() => { setActiveBranchId(branch.id); setPage(1) }} className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition ${activeBranchId === branch.id ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}>
                  {branch.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? <div className="px-5 py-10 text-sm text-stone-500">Loading customers...</div> : error ? <div className="px-5 py-10 text-sm text-red-500">{error}</div> : (
            <table className="w-full">
              <thead className="bg-[#FBFAF7]">
                <tr className="border-b border-[#ECE7DD]">
                  {["CUSTOMER", "BRANCH", "PHONE", "TOTAL PURCHASE", "LAST VISIT", "SCHEME", "TYPE", "ACTION"].map((h) => <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.customer_id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">
                    <td className="px-4 py-2.5"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-[#F5E4BE] flex items-center justify-center text-[10px] font-bold text-[#555] flex-shrink-0">{getInitials(c.customer_name)}</div><div><div className="text-[12px] font-bold text-[#242424]">{c.customer_name}</div><div className="text-[11px] text-[#A7A2A2] mt-0.5">{c.customer_code || "-"}</div></div></div></td>
                    <td className="px-4 py-2.5 text-[11px] text-[#666]">{c.branch_name || "-"}</td>
                    <td className="px-4 py-2.5 text-[11px] text-[#666]">{c.phone || "-"}</td>
                    <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{formatCurrency(c.total_purchase)}</td>
                    <td className="px-4 py-2.5 text-[11px] text-[#666]">{formatDate(c.last_visit)}</td>
                    <td className="px-4 py-2.5">{c.scheme_name ? <span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${SCHEME_STYLES.default}`}>{c.scheme_name}</span> : <span className="text-[11px] text-[#B4B4B4]">-</span>}</td>
                    <td className="px-4 py-2.5"><span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${TYPE_STYLES[(c.customer_type || "").toUpperCase()] || TYPE_STYLES.REGULAR}`}>{(c.customer_type || "REGULAR").replace("REGULAR", "Regular").replace("VIP", "VIP").replace("NEW", "New")}</span></td>
                    <td className="px-4 py-2.5"><button onClick={() => navigate(`/customers/${c.customer_id}`)} className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEAE0]">
            <p className="text-[10px] text-[#A5A5A5]">
              Showing {customers.length === 0 ? 0 : (pagination.page - 1) * pagination.page_size + 1}
              {" - "}
              {(pagination.page - 1) * pagination.page_size + customers.length} of {pagination.total} customers
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={pagination.page <= 1} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">‹</button>
              <span className="px-2 text-[11px] font-bold text-[#808080]">{pagination.page} / {pagination.total_pages || 1}</span>
              <button onClick={() => setPage((p) => Math.min(pagination.total_pages || 1, p + 1))} disabled={pagination.page >= (pagination.total_pages || 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">›</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
