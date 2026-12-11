import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { getCustomer } from "../../services/customers"

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`
}

export default function CustomerDetail() {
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
        const result = await getCustomer(id)
        if (mounted) setData(result)
      } catch {
        if (mounted) setError("Unable to load customer details")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      mounted = false
    }
  }, [id])

  if (loading) return <div className="px-6 py-8 text-sm text-stone-500">Loading customer details...</div>
  if (error) return <div className="px-6 py-8 text-sm text-red-500">{error}</div>
  if (!data) return <div className="px-6 py-8 text-sm text-stone-500">Customer not found</div>

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-amber-100 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">{[data.first_name, data.last_name].filter(Boolean).join(" ") || "Customer"}</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">{data.customer_code || "-"}</p>
          </div>
          <button onClick={() => navigate("/customers")} className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500">Back</button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Branch</span><div className="font-bold text-stone-800 mt-1">{data.branch_name || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Status</span><div className="font-bold text-stone-800 mt-1">{data.status || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Phone</span><div className="font-bold text-stone-800 mt-1">{data.phone || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Email</span><div className="font-bold text-stone-800 mt-1">{data.email || "-"}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Total Purchase</span><div className="font-bold text-[#C58E18] mt-1">{formatCurrency(data.total_purchase)}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Visits</span><div className="font-bold text-stone-800 mt-1">{data.total_visits || 0}</div></div>
          <div className="p-4 rounded-xl border border-[#EFEAE0]"><span className="text-stone-400">Enrolled Schemes</span><div className="font-bold text-stone-800 mt-1">{data.enrolled_schemes || 0}</div></div>
        </div>
      </div>
    </div>
  )
}
