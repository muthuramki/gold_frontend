import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import StaffIcon from "../../assets/Icon/staff.svg"
import ThunderIcon from "../../assets/Icon/Thunder.svg"
import RevenueIcon from "../../assets/Icon/toller_money.svg"
import PhoneIcon from "../../assets/Icon/Phone.svg"
import FilterIcon from "../../assets/Icon/Hamburger.svg"
import PlusIcon from "../../assets/Icon/plus.svg"
import { getStaff, getStaffSummary } from "../../services/staff"
import { getBranches } from "../../services/branches"

const UpIcon = () => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
)

const STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-600",
  ON_LEAVE: "bg-amber-50 text-amber-600",
  INACTIVE: "bg-red-50 text-red-500",
}

function formatCurrency(value) {
  const number = Number(value || 0)
  return `₹${number.toLocaleString("en-IN")}`
}

function getInitials(name) {
  if (!name) return "NA"
  const parts = name.trim().split(" ")
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function ProgressBar({ value }) {
  const fill =
    value >= 80 ? "bg-emerald-400" : value >= 60 ? "bg-amber-400" : "bg-red-400"
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 rounded-full bg-stone-100">
        <div className={`h-1.5 rounded-full ${fill}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] text-[#A7A2A2]">{value}%</span>
    </div>
  )
}

export default function SalesPersonsPage() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState({
    total_staff: 0,
    active_today: 0,
    top_earner_name: "-",
    top_earner_amount: 0,
    sales_calls_today: 0,
  })
  const [staff, setStaff] = useState([])
  const [branches, setBranches] = useState([])
  const [activeBranchId, setActiveBranchId] = useState(null)
  const [activeTab, setActiveTab] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    page_size: 10,
    total_pages: 0,
    status_counts: { all: 0, active: 0, on_leave: 0 },
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let mounted = true

    async function loadBaseData() {
      try {
        const [summaryRes, branchesRes] = await Promise.all([getStaffSummary(), getBranches({ page: 1, page_size: 100 })])
        if (!mounted) return
        setSummary(summaryRes || {})
        setBranches(Array.isArray(branchesRes?.items) ? branchesRes.items : [])
      } catch {
        if (!mounted) return
        setError("Unable to load data right now")
      }
    }

    loadBaseData()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    async function loadStaffData() {
      setLoading(true)
      setError("")
      try {
        const statusFilter = [null, "active", "on_leave"][activeTab]
        const params = { page, page_size: pageSize }
        if (activeBranchId !== null) params.branch_id = activeBranchId
        if (statusFilter) params.status = statusFilter

        const staffPayload = await getStaff(params)
        if (!mounted) return
        setStaff(Array.isArray(staffPayload.staff) ? staffPayload.staff : [])
        setPagination({
          total: Number(staffPayload.total || 0),
          page: Number(staffPayload.page || page),
          page_size: Number(staffPayload.page_size || pageSize),
          total_pages: Number(staffPayload.total_pages || 0),
          status_counts: staffPayload.status_counts || { all: 0, active: 0, on_leave: 0 },
        })
      } catch {
        if (!mounted) return
        setError("Unable to load staff right now")
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadStaffData()
    return () => {
      mounted = false
    }
  }, [activeTab, activeBranchId, page, pageSize])

  const tabs = [
    `All (${pagination.status_counts?.all || 0})`,
    `Active (${pagination.status_counts?.active || 0})`,
    `On Leave (${pagination.status_counts?.on_leave || 0})`,
  ]

  const stats = [
    {
      label: "TOTAL STAFF",
      value: Number(summary.total_staff || 0).toLocaleString("en-IN"),
      change: "Registered employees",
      icon: StaffIcon,
    },
    {
      label: "ACTIVE TODAY",
      value: Number(summary.active_today || 0).toLocaleString("en-IN"),
      change: "Attendance today",
      icon: ThunderIcon,
    },
    {
      label: "TOP EARNER MONTH",
      value: formatCurrency(summary.top_earner_amount),
      change: summary.top_earner_name || "-",
      icon: RevenueIcon,
    },
    {
      label: "SALES CALLS TODAY",
      value: Number(summary.sales_calls_today || 0).toLocaleString("en-IN"),
      change: "Customer interactions",
      icon: PhoneIcon,
    },
  ]

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Sales Persons</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              Team performance across all branches
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button
              onClick={() => navigate("/sales_persons/add")}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            >
              <img src={PlusIcon} alt="Plus" className="w-4 h-4" />
              Add Staff
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center">
                  <img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" />
                </div>
                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">
                  {s.label}
                </p>
              </div>
              <p className="text-[34px] font-bold text-[#1E1B39] leading-none">{s.value}</p>
              <div className="flex items-center gap-1 text-emerald-500">
                <UpIcon />
                <span className="text-xs font-semibold">{s.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-4xl border border-[#E9E3D7] shadow-sm overflow-hidden mt-1">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#EFEAE0] flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              {tabs.map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(i)
                    setPage(1)
                  }}
                  className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${
                    activeTab === i
                      ? "bg-[#C99A2E] text-white"
                      : "bg-white border border-[#E7E0D3] text-gray-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                key="all-branches"
                onClick={() => {
                  setActiveBranchId(null)
                  setPage(1)
                }}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition ${
                  activeBranchId === null
                    ? "bg-[#C99A2E] text-white"
                    : "bg-white border border-[#E7E0D3] text-gray-600"
                }`}
              >
                All Branches
              </button>
              {branches.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setActiveBranchId(b.id)
                    setPage(1)
                  }}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition ${
                    activeBranchId === b.id
                      ? "bg-[#C99A2E] text-white"
                      : "bg-white border border-[#E7E0D3] text-gray-600"
                  }`}
                >
                  {b.branch_name}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="px-5 py-10 text-sm text-stone-500">Loading staff...</div>
          ) : error ? (
            <div className="px-5 py-10 text-sm text-red-500">{error}</div>
          ) : (
            <table className="w-full">
              <thead className="bg-[#FBFAF7]">
                <tr className="border-b border-[#ECE7DD]">
                  {["EMPLOYEE", "BRANCH", "DESIGNATION", "SALES THIS MONTH", "CUSTOMERS SERVED", "TARGET", "STATUS", "ACTION"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {staff.map((e) => (
                  <tr key={e.employee_id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#DBEAFE] flex items-center justify-center text-[10px] font-bold text-[#555] flex-shrink-0">
                          {getInitials(e.employee_name)}
                        </div>
                        <div>
                          <div className="text-[12px] font-bold text-[#242424]">{e.employee_name}</div>
                          <div className="text-[11px] text-[#A7A2A2] mt-0.5">{e.employee_code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-[#666]">{e.branch_name || "-"}</td>
                    <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{e.designation || "-"}</td>
                    <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{formatCurrency(e.sales_this_month)}</td>
                    <td className="px-4 py-2.5 text-[12px] text-[#656565]">{e.customers_served || 0}</td>
                    <td className="px-4 py-2.5">
                      <ProgressBar value={e.target_percent || 0} />
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${STATUS_STYLES[(e.status || "").toUpperCase()] || STATUS_STYLES.ACTIVE}`}>
                        {(e.status || "ACTIVE").replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => navigate(`/sales_persons/${e.employee_id}`)}
                        className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEAE0]">
            <p className="text-[10px] text-[#A5A5A5]">
              Showing {staff.length === 0 ? 0 : (pagination.page - 1) * pagination.page_size + 1}
              {" - "}
              {(pagination.page - 1) * pagination.page_size + staff.length} of {pagination.total} sales persons
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1}
                className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40"
              >
                ‹
              </button>
              <span className="px-2 text-[11px] font-bold text-[#808080]">
                {pagination.page} / {pagination.total_pages || 1}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(pagination.total_pages || 1, p + 1))}
                disabled={pagination.page >= (pagination.total_pages || 1)}
                className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
