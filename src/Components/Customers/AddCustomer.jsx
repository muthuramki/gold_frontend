import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { createCustomer, getCustomerHistory, updateCustomer } from "../../services/customers"
import { getBranches } from "../../services/branches"
import { getStaffProfile } from "../../services/staffPortal"
import { apiError } from "../../utils/format"

const INPUT = "h-10 px-3 rounded-xl border border-[#E7E0D3] text-[13px] outline-none focus:border-[#C99A2E]"
const LABEL = "text-[11px] font-semibold text-[#6F6F6F]"
const PHONE_RE = /^[6-9][0-9]{9}$/

const EMPTY = {
  first_name: "",
  last_name: "",
  phone: "",
  email: "",
  primary_branch_id: "",
  gender: "",
  dob: "",
  status: "active",
  address: "",
  city: "",
  state: "",
  pincode: "",
}

export default function AddCustomer() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState(EMPTY)

  useEffect(() => {
    let mounted = true
    getBranches({ page: 1, page_size: 100 })
      .then((data) => mounted && setBranches(Array.isArray(data?.items) ? data.items : []))
      .catch(() =>
        // Staff cannot list branches: fall back to their own branch.
        getStaffProfile()
          .then((p) => {
            if (!mounted) return
            const b = p?.branch
            if (!b?.branch_id) return setError("Unable to load branches")
            setBranches([{ id: b.branch_id, branch_name: b.name }])
            setForm((f) => (f.primary_branch_id ? f : { ...f, primary_branch_id: String(b.branch_id) }))
          })
          .catch(() => mounted && setError("Unable to load branches"))
      )
    if (isEdit) {
      getCustomerHistory(id)
        .then((h) => {
          if (!mounted || !h) return
          const c = h.customer
          setForm({
            first_name: c.first_name || "",
            last_name: c.last_name || "",
            phone: c.phone || "",
            email: c.email || "",
            primary_branch_id: c.primary_branch_id ? String(c.primary_branch_id) : "",
            gender: c.gender || "",
            dob: c.dob || "",
            status: c.status || "active",
            address: c.address || "",
            city: c.city || "",
            state: c.state || "",
            pincode: c.pincode || "",
          })
        })
        .catch((err) => mounted && setError(apiError(err, "Unable to load customer")))
        .finally(() => mounted && setLoading(false))
    }
    return () => {
      mounted = false
    }
  }, [id, isEdit])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(event) {
    event.preventDefault()
    setError("")
    if (!form.first_name.trim()) return setError("First name is required")
    if (form.phone && !PHONE_RE.test(form.phone.trim())) return setError("Phone must be a 10-digit mobile number")
    if (form.pincode && !/^[1-9][0-9]{5}$/.test(form.pincode.trim())) return setError("Pincode must be 6 digits")
    setSaving(true)
    try {
      if (isEdit) {
        const payload = {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim() || null,
          phone: form.phone.trim() || null,
          email: form.email.trim() || null,
          primary_branch_id: form.primary_branch_id ? Number(form.primary_branch_id) : undefined,
          gender: form.gender || null,
          dob: form.dob || null,
          status: form.status,
          address: form.address.trim() || null,
          city: form.city.trim() || null,
          state: form.state.trim() || null,
          pincode: form.pincode.trim() || null,
        }
        await updateCustomer(id, payload)
        navigate(`/customers/${id}`)
      } else {
        const result = await createCustomer({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim() || null,
          phone: form.phone.trim() || null,
          email: form.email.trim() || null,
          primary_branch_id: Number(form.primary_branch_id),
        })
        navigate(`/customers/${result.customer_id}`)
      }
    } catch (err) {
      setError(apiError(err, isEdit ? "Failed to update customer" : "Failed to create customer"))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="px-6 py-8 text-sm text-stone-500">Loading customer...</div>

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-amber-100 p-6 shadow-sm">
        <h1 className="text-xl font-extrabold text-stone-800">{isEdit ? "Edit Customer" : "Add Customer"}</h1>
        <p className="text-xs font-medium text-stone-400 mt-1">{isEdit ? "Update the customer's details" : "Create a new customer profile"}</p>

        {error ? <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div> : null}

        <form onSubmit={onSubmit} className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1"><span className={LABEL}>First name *</span><input className={INPUT} value={form.first_name} onChange={set("first_name")} required /></label>
          <label className="flex flex-col gap-1"><span className={LABEL}>Last name</span><input className={INPUT} value={form.last_name} onChange={set("last_name")} /></label>
          <label className="flex flex-col gap-1"><span className={LABEL}>Phone</span><input className={INPUT} value={form.phone} maxLength={10} onChange={set("phone")} /></label>
          <label className="flex flex-col gap-1"><span className={LABEL}>Email</span><input className={INPUT} type="email" value={form.email} onChange={set("email")} /></label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className={LABEL}>Primary branch *</span>
            <select className={INPUT} value={form.primary_branch_id} onChange={set("primary_branch_id")} required>
              <option value="">Select branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.branch_name}</option>
              ))}
            </select>
          </label>

          {isEdit && (
            <>
              <label className="flex flex-col gap-1">
                <span className={LABEL}>Gender</span>
                <select className={INPUT} value={form.gender} onChange={set("gender")}>
                  <option value="">Not specified</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="flex flex-col gap-1"><span className={LABEL}>Date of birth</span><input className={INPUT} type="date" value={form.dob} onChange={set("dob")} /></label>
              <label className="flex flex-col gap-1">
                <span className={LABEL}>Status</span>
                <select className={INPUT} value={form.status} onChange={set("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="blocked">Blocked</option>
                </select>
              </label>
              <div />
              <label className="flex flex-col gap-1 md:col-span-2"><span className={LABEL}>Address</span><input className={INPUT} value={form.address} onChange={set("address")} /></label>
              <label className="flex flex-col gap-1"><span className={LABEL}>City</span><input className={INPUT} value={form.city} onChange={set("city")} /></label>
              <label className="flex flex-col gap-1"><span className={LABEL}>State</span><input className={INPUT} value={form.state} onChange={set("state")} /></label>
              <label className="flex flex-col gap-1"><span className={LABEL}>Pincode</span><input className={INPUT} value={form.pincode} maxLength={6} onChange={set("pincode")} /></label>
            </>
          )}

          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate(isEdit ? `/customers/${id}` : "/customers")} className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500">Cancel</button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#C99A2E] text-white text-[12px] font-extrabold rounded-xl disabled:opacity-50">
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
