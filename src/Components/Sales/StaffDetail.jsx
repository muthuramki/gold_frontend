import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { getStaffById } from "../../services/staff"

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`
}

export default function StaffDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError("")
      try {
        const result = await getStaffById(id)
        if (mounted) setData(result)
      } catch {
        if (mounted) setError("Unable to load staff details")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      mounted = false
    }
  }, [id])

  if (loading) return <div className="px-6 py-8 text-sm text-stone-500">Loading staff details...</div>
  if (error) return <div className="px-6 py-8 text-sm text-red-500">{error}</div>
  if (!data) return <div className="px-6 py-8 text-sm text-stone-500">Staff not found</div>

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-amber-100 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">{data.employee_name || "Staff"}</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">{data.employee_code || "-"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/sales_persons/${id}/edit`)}
              className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]"
            >
              Edit
            </button>
            <button onClick={() => navigate("/sales_persons")} className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500">Back</button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Branch</span><div className="font-bold text-stone-800 mt-1">{data.branch_name || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Designation</span><div className="font-bold text-stone-800 mt-1">{data.designation || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Status</span><div className="font-bold text-stone-800 mt-1">{data.status || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Joined At</span><div className="font-bold text-stone-800 mt-1">{data.joined_at ? new Date(data.joined_at).toLocaleDateString("en-IN") : "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Email</span><div className="font-bold text-stone-800 mt-1">{data.email || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Phone</span><div className="font-bold text-stone-800 mt-1">{data.phone || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Sales This Month</span><div className="font-bold text-[#C58E18] mt-1">{formatCurrency(data.sales_this_month)}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Customers Served</span><div className="font-bold text-stone-800 mt-1">{data.customers_served || 0}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Target</span><div className="font-bold text-stone-800 mt-1">{data.target_percent || 0}%</div></div>
        </div>
      </div>
    </div>
  )
}
