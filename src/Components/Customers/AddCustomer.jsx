import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { createCustomer } from "../../services/customers"
import { getBranches } from "../../services/branches"

export default function AddCustomer() {
  const navigate = useNavigate()
  const [branches, setBranches] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    primary_branch_id: "",
  })

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const data = await getBranches({ page: 1, page_size: 100 })
        if (mounted) setBranches(Array.isArray(data?.items) ? data.items : [])
      } catch {
        if (mounted) setError("Unable to load branches")
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  async function onSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      const result = await createCustomer({
        ...form,
        primary_branch_id: Number(form.primary_branch_id),
      })
      navigate(`/customers/${result.customer_id}`)
    } catch {
      setError("Failed to create customer")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-amber-100 p-6 shadow-sm">
        <h1 className="text-xl font-extrabold text-stone-800">Add Customer</h1>
        <p className="text-xs font-medium text-stone-400 mt-1">Create a new customer profile</p>

        {error ? <div className="mt-4 text-sm text-red-500">{error}</div> : null}

        <form onSubmit={onSubmit} className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="First name" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} required />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Last name" value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <select className="h-10 px-3 rounded-xl border border-[#E7E0D3] md:col-span-2" value={form.primary_branch_id} onChange={(e) => setForm((f) => ({ ...f, primary_branch_id: e.target.value }))} required>
            <option value="">Select branch</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
            ))}
          </select>

          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate("/customers")} className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500">Cancel</button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#C99A2E] text-white text-[12px] font-extrabold rounded-xl disabled:opacity-50">
              {saving ? "Saving..." : "Create Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
