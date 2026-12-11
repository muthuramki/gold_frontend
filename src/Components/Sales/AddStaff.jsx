import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { createStaff, getStaffById, updateStaff } from "../../services/staff"
import { getBranches } from "../../services/branches"

const DESIGNATION_OPTIONS = ["Sales Person", "Manager"]

export default function AddStaff() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(isEditMode)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    branch_id: "",
    designation: "",
  })

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      try {
        const [branchesData, staffData] = await Promise.all([
          getBranches({ page: 1, page_size: 100 }),
          isEditMode ? getStaffById(id) : Promise.resolve(null),
        ])
        if (!mounted) return
        setBranches(Array.isArray(branchesData?.items) ? branchesData.items : [])
        if (staffData) {
          setForm({
            first_name: staffData.first_name || "",
            last_name: staffData.last_name || "",
            email: staffData.email || "",
            phone: staffData.phone || "",
            branch_id: staffData.branch_id ? String(staffData.branch_id) : "",
            designation: staffData.designation || staffData.role || "",
          })
        }
      } catch {
        if (mounted) setError(isEditMode ? "Unable to load staff details" : "Unable to load branches")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [id, isEditMode])

  async function onSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      const payload = {
        ...form,
        branch_id: Number(form.branch_id),
      }
      const result = isEditMode ? await updateStaff(id, payload) : await createStaff(payload)
      navigate(`/sales_persons/${result.user_id || id}`)
    } catch {
      setError(isEditMode ? "Failed to update staff" : "Failed to create staff")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="px-6 py-8 text-sm text-stone-500">Loading staff form...</div>
  }

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-amber-100 p-6 shadow-sm">
        <h1 className="text-xl font-extrabold text-stone-800">{isEditMode ? "Edit Staff" : "Add Staff"}</h1>
        <p className="text-xs font-medium text-stone-400 mt-1">
          {isEditMode ? "Update staff profile" : "Create a new staff profile"}
        </p>

        {error ? <div className="mt-4 text-sm text-red-500">{error}</div> : null}

        <form onSubmit={onSubmit} className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="First name" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} required />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Last name" value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <input className="h-10 px-3 rounded-xl border border-[#E7E0D3]" placeholder="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <select
            className="h-10 px-3 rounded-xl border border-[#E7E0D3]"
            value={form.designation}
            onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
            required
          >
            <option value="">Select designation</option>
            {DESIGNATION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select className="h-10 px-3 rounded-xl border border-[#E7E0D3]" value={form.branch_id} onChange={(e) => setForm((f) => ({ ...f, branch_id: e.target.value }))} required>
            <option value="">Select branch</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
            ))}
          </select>

          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate("/sales_persons")} className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500">Cancel</button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#C99A2E] text-white text-[12px] font-extrabold rounded-xl disabled:opacity-50">
              {saving ? "Saving..." : isEditMode ? "Update Staff" : "Create Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
