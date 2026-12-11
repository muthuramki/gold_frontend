import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import BranchIcon from "../../assets/Icon/total_branch.svg"
import CustomerIcon from "../../assets/Icon/Customer_brown.svg"
import RevenueIcon from "../../assets/Icon/toller_money.svg"
import StaffIcon from "../../assets/Icon/staff.svg"
import FilterIcon from "../../assets/Icon/Hamburger.svg"
import PlusIcon from "../../assets/Icon/plus.svg"
import { getBranches, getBranchesSummary } from "../../services/branches"

const STATUS_STYLES = { Active: "bg-emerald-50 text-emerald-600", "In Active": "bg-red-50 text-red-500", New: "bg-blue-50 text-blue-500" }

function formatCurrency(value) {
  const number = Number(value || 0)
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(2)}Cr`
  if (number >= 100000) return `₹${(number / 100000).toFixed(2)}L`
  return `₹${number.toLocaleString("en-IN")}`
}

function toDisplayStatus(status) {
  const s = String(status || "").toLowerCase()
  if (s === "active") return "Active"
  if (s === "inactive") return "In Active"
  return "Active"
}

export default function BranchesPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [branches, setBranches] = useState([])
  const [summary, setSummary] = useState(null)
  const [pagination, setPagination] = useState({ total: 0, page: 1, page_size: 10, total_pages: 0, status_counts: { all: 0, active: 0, inactive: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    getBranchesSummary().then(setSummary).catch(() => setSummary(null))
  }, [])

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError("")
      try {
        const params = { page: pagination.page, page_size: pagination.page_size }
        if (activeTab === 1) params.status = "active"
        const payload = await getBranches(params)
        if (!mounted) return
        setBranches(Array.isArray(payload?.items) ? payload.items : [])
        setPagination((prev) => ({
          ...prev,
          total: Number(payload?.total || 0),
          page: Number(payload?.page || prev.page),
          page_size: Number(payload?.page_size || prev.page_size),
          total_pages: Number(payload?.total_pages || 0),
          status_counts: payload?.status_counts || { all: 0, active: 0, inactive: 0 },
        }))
      } catch {
        if (mounted) setError("Unable to load branches")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [activeTab, pagination.page, pagination.page_size, location.state?.refreshAt])

  useEffect(() => {
    const message = location.state?.successMessage
    if (!message) return
    setSuccessMessage(message)
    const timer = setTimeout(() => setSuccessMessage(""), 3000)
    return () => clearTimeout(timer)
  }, [location.state?.successMessage])

  const normalized = branches.map((b) => ({
    id: b.id ?? b.branch_id,
    name: b.branch_name ?? "-",
    since: b.since ? `Since ${b.since}` : "",
    location: b.location ?? "-",
    manager: b.manager?.name ?? "-",
    phone: b.manager?.phone ?? "-",
    customers: b.customers_count != null ? String(b.customers_count) : "-",
    thisMonth: formatCurrency(b.collected_this_month),
    totalCollected: formatCurrency(b.total_collected),
    status: toDisplayStatus(b.status),
  }))

  const fallbackCustomers = branches.reduce((sum, b) => sum + Number(b.customers_count || 0), 0)
  const fallbackRevenue = branches.reduce((sum, b) => sum + Number(b.total_collected || 0), 0)
  const fallbackStaff = branches.reduce((sum, b) => sum + Number(b.staff_count || 0), 0)
  const stats = [
    { label: "TOTAL BRANCHES", value: String(summary?.total_branches?.value ?? pagination.status_counts.all).padStart(2, "0"), icon: BranchIcon },
    { label: "TOTAL CUSTOMERS", value: Number(summary?.total_customers?.value ?? fallbackCustomers).toLocaleString("en-IN"), icon: CustomerIcon },
    { label: "TOTAL REVENUE", value: formatCurrency(summary?.total_revenue?.value ?? fallbackRevenue), icon: RevenueIcon },
    { label: "TOTAL STAFF", value: Number(summary?.total_staff?.value ?? fallbackStaff).toLocaleString("en-IN"), icon: StaffIcon },
  ]

  const tabs = [`All (${pagination.status_counts?.all || 0})`, `Active (${pagination.status_counts?.active || 0})`]

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">All Branches</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">Manage and monitor all store locations</p>
            {successMessage && <p className="text-xs text-emerald-600 mt-2">{successMessage}</p>}
            {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm"><img src={FilterIcon} alt="Filter" className="w-4 h-4" />Filter</button>
            <button className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm" onClick={() => navigate("/branches/add")}><img src={PlusIcon} alt="Plus" className="w-4 h-4" />New Branch</button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2">
              <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center"><img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" /></div><p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">{s.label}</p></div>
              <p className="text-[40px] font-bold text-[#1E1B39] leading-none">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-4xl border border-[#E9E3D7] shadow-sm overflow-hidden mt-1">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-[#EFEAE0]">
            {tabs.map((tab, i) => (
              <button key={tab} onClick={() => { setActiveTab(i); setPagination((p) => ({ ...p, page: 1 })) }} className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${activeTab === i ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}>
                {tab}
              </button>
            ))}
          </div>

          {loading ? <div className="px-5 py-10 text-center text-sm text-stone-500">Loading branches...</div> : normalized.length === 0 ? <div className="px-5 py-10 text-center text-sm text-stone-500">No branches found</div> : (
            <table className="w-full">
              <thead className="bg-[#FBFAF7]"><tr className="border-b border-[#ECE7DD]">{["BRANCH NAME", "LOCATION", "MANAGER", "CUSTOMERS", "THIS MONTH", "TOTAL COLLECTED", "STATUS", "ACTIONS"].map((h) => <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]">{h}</th>)}</tr></thead>
              <tbody>
                {normalized.map((b) => (
                  <tr key={b.id} className="border-b border-[#F2EEE8] last:border-0">
                    <td className="px-4 py-2.5"><div className="text-[12px] font-bold text-[#242424]">{b.name}</div><div className="text-[11px] text-[#A7A2A2] mt-0.5">{b.since}</div></td>
                    <td className="px-4 py-2.5"><div className="text-[11px] text-[#666] leading-5">{b.location}</div></td>
                    <td className="px-4 py-2.5"><div className="text-[12px] font-bold text-[#242424]">{b.manager}</div><div className="text-[11px] text-[#A7A2A2] mt-0.5">{b.phone}</div></td>
                    <td className="px-4 py-2.5"><div className="text-[12px] font-semibold text-[#C58E18]">{b.customers}</div></td>
                    <td className="px-4 py-2.5"><div className="text-[12px] font-semibold text-[#C58E18]">{b.thisMonth}</div></td>
                    <td className="px-4 py-2.5"><div className="text-[12px] text-[#656565]">{b.totalCollected}</div></td>
                    <td className="px-4 py-2.5"><span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${STATUS_STYLES[b.status]}`}>{b.status}</span></td>
                    <td className="px-4 py-2.5"><button onClick={() => navigate(`/branches/${b.id}`)} className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEAE0]">
            <p className="text-[10px] text-[#A5A5A5]">
              Showing {normalized.length === 0 ? 0 : (pagination.page - 1) * pagination.page_size + 1}
              {" - "}
              {(pagination.page - 1) * pagination.page_size + normalized.length} of {pagination.total} branches
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))} disabled={pagination.page <= 1} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">‹</button>
              <span className="px-2 text-[11px] font-bold text-[#808080]">{pagination.page} / {pagination.total_pages || 1}</span>
              <button onClick={() => setPagination((p) => ({ ...p, page: Math.min(p.total_pages || 1, p.page + 1) }))} disabled={pagination.page >= (pagination.total_pages || 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">›</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
