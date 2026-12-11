import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import TodaySaleIcon from "../../assets/Icon/toller_money.svg"
import MonthlyRevenueIcon from "../../assets/Icon/Monetization.svg"
import CustomerIcon from "../../assets/Icon/Customer_brown.svg"
import StaffIcon from "../../assets/Icon/staff.svg"
import SchemeIcon from "../../assets/Icon/Scheme.svg"
import PlusIcon from "../../assets/Icon/plus.svg"
import EditIcon from "../../assets/Icon/edit.svg"
import HomeIcon from "../../assets/Icon/HomeWhite.svg"
import { getBranchDeepDetail } from "../../services/branches"

function formatCurrency(value) {
  const number = Number(value || 0)
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(2)}Cr`
  if (number >= 100000) return `₹${(number / 100000).toFixed(2)}L`
  return `₹${number.toLocaleString("en-IN")}`
}

const STOCK_STATUS_STYLES = {
  IN_STOCK: "bg-emerald-50 text-emerald-600",
  LOW_STOCK: "bg-orange-50 text-orange-500",
  OUT: "bg-red-50 text-red-500",
  UNKNOWN: "bg-stone-100 text-stone-500",
}

const STAFF_STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-600",
  ON_LEAVE: "bg-orange-50 text-orange-500",
  INACTIVE: "bg-gray-100 text-gray-500",
  UNKNOWN: "bg-stone-100 text-stone-500",
}

const SCHEME_STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-600",
  ENDING: "bg-red-50 text-red-500",
  NEW: "bg-blue-50 text-blue-500",
  UNKNOWN: "bg-stone-100 text-stone-500",
}

function initials(name) {
  if (!name) return "NA"
  const parts = name.split(" ")
  if (parts.length < 2) return name.slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function BranchDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [data, setData] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError("")
      try {
        const result = await getBranchDeepDetail(id)
        if (mounted) setData(result)
      } catch {
        if (mounted) setError("Unable to load branch details")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      mounted = false
    }
  }, [id])

  if (loading) return <div className="px-6 py-8 text-sm text-stone-500">Loading branch details...</div>
  if (error) return <div className="px-6 py-8 text-sm text-red-500">{error}</div>
  if (!data) return <div className="px-6 py-8 text-sm text-stone-500">Branch not found</div>

  const stats = [
    {
      label: "TODAY'S SALES",
      value: formatCurrency(data.summary?.today_sales?.value),
      change: data.summary?.today_sales?.change_note || "",
      icon: TodaySaleIcon,
    },
    {
      label: "MONTHLY REVENUE",
      value: formatCurrency(data.summary?.monthly_revenue?.value),
      change: data.summary?.monthly_revenue?.change_note || "",
      icon: MonthlyRevenueIcon,
    },
    {
      label: "CUSTOMERS",
      value: Number(data.summary?.customers?.value || 0).toLocaleString("en-IN"),
      change: data.summary?.customers?.change_note || "",
      icon: CustomerIcon,
    },
    {
      label: "STAFF COUNT",
      value: Number(data.summary?.staff_count?.value || 0).toLocaleString("en-IN"),
      change: data.summary?.staff_count?.change_note || "",
      icon: StaffIcon,
    },
    {
      label: "ACTIVE SCHEMES",
      value: Number(data.summary?.active_schemes?.value || 0).toLocaleString("en-IN"),
      change: data.summary?.active_schemes?.change_note || "",
      icon: SchemeIcon,
    },
  ]

  return (
    <div className="min-h-screen px-6 py-8 font-sans">
      <div className="max-w-281.5 mx-auto flex flex-col gap-6">
        <div className="bg-[#C9963A] rounded-[14px] min-h-34.5 px-7 py-6 text-white relative overflow-hidden flex items-center justify-between">
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -right-2 -bottom-12 w-36 h-36 rounded-full bg-white/5 pointer-events-none" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <img src={HomeIcon} alt="Branch" className="w-5 h-5 object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">{data.branch_name}</h1>
              <p className="text-xs font-medium text-white/80 mt-0.5">{data.address ?? "-"}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-full">{data.status}</span>
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-full">{data.phone ?? "-"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 relative z-10 shrink-0">
            <button
              onClick={() => navigate(`/branches/${id}/edit`)}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-extrabold rounded-xl transition-colors border border-white/30"
            >
              <img src={EditIcon} alt="Edit" className="w-3.5 h-3.5 brightness-[10]" />
              Edit Branch
            </button>
            <button
              onClick={() => navigate("/sales_persons/add")}
              className="flex items-center gap-1.5 px-3 py-2 bg-white text-yellow-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors"
            >
              <img src={PlusIcon} alt="Add" className="w-3.5 h-3.5" />
              Add Staff
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-amber-100 px-4 py-4 shadow-sm flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-[#F5E6C8] flex items-center justify-center">
                  <img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" />
                </div>
                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase leading-tight">{s.label}</p>
              </div>
              <p className="text-xl font-extrabold text-stone-800 leading-none">{s.value}</p>
              <div className="text-[10px] font-semibold text-emerald-500">{s.change}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-sm font-extrabold text-stone-800">Stock Details</h2>
                <p className="text-xs font-medium text-stone-400 mt-0.5">Current inventory by category</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-amber-100">
                    {["CATEGORY", "ITEMS", "WEIGHT (G)", "VALUE", "STATUS"].map((h) => (
                      <th key={h} className="text-left text-[10px] font-extrabold tracking-widest text-stone-400 uppercase pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.stock_details?.map((row, i) => (
                    <tr key={`${row.category}-${i}`} className={`hover:bg-amber-50 transition-colors ${i !== data.stock_details.length - 1 ? "border-b border-dashed border-amber-100" : ""}`}>
                      <td className="py-3.5 pr-4 text-sm font-extrabold text-stone-800">{row.category}</td>
                      <td className="py-3.5 pr-4 text-sm font-medium text-stone-600">{row.items}</td>
                      <td className="py-3.5 pr-4 text-sm font-medium text-stone-600">{Number(row.weight_grams || 0).toFixed(2)}g</td>
                      <td className="py-3.5 pr-4 text-sm font-extrabold text-yellow-600">{formatCurrency(row.value)}</td>
                      <td className="py-3.5">
                        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${STOCK_STATUS_STYLES[row.status] || STOCK_STATUS_STYLES.UNKNOWN}`}>{(row.status || "UNKNOWN").replaceAll("_", " ")}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
              <h2 className="text-sm font-extrabold text-stone-800 mb-4">Branch Staff</h2>
              <div className="flex flex-col gap-3">
                {data.branch_staff?.map((s) => (
                  <div key={s.employee_id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F5EBD6] flex items-center justify-center shrink-0">
                        <span className="text-[#A67C1C] text-sm font-bold">{initials(s.employee_name)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-stone-800 leading-none">{s.employee_name}</p>
                        <p className="text-xs font-medium text-stone-400 mt-0.5">{s.role}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${STAFF_STATUS_STYLES[s.status] || STAFF_STATUS_STYLES.UNKNOWN}`}>{(s.status || "UNKNOWN").replaceAll("_", " ")}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
              <h2 className="text-sm font-extrabold text-stone-800 mb-4">Active Schemes</h2>
              <div className="flex flex-col gap-3">
                {data.active_schemes?.map((s) => (
                  <div key={s.scheme_id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold text-stone-800 leading-none">{s.scheme_name}</p>
                      <p className="text-xs font-medium text-stone-400 mt-0.5">{s.enrolled_count} enrolled</p>
                    </div>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${SCHEME_STATUS_STYLES[s.status] || SCHEME_STATUS_STYLES.UNKNOWN}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
