import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import {
  getSettingsNotifications,
  getSettingsProfile,
  getSettingsStore,
  updateSettingsNotifications,
  updateSettingsProfile,
  updateSettingsStore,
} from "../services/settings"
import { getShops } from "../services/shops"
import { apiError } from "../utils/format"
import { hasAnyRole } from "../utils/roleUtils"

const ProfileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
)
const StoreIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)
const BellIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)
const BillingIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
)

function Toggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${enabled ? "bg-[#C99A2E]" : "bg-stone-200"}`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-4" : "translate-x-1"}`} />
    </button>
  )
}

function Field({ label, value, onChange, placeholder, readOnly, maxLength, className = "", multiline }) {
  const cls = `px-3 rounded-xl border border-[#E7E0D3] text-[12px] text-stone-700 outline-none focus:border-[#C99A2E] transition ${readOnly ? "bg-stone-50 text-stone-400 cursor-default" : "bg-white"}`
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{label}</label>
      {multiline ? (
        <textarea
          value={value || ""}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          placeholder={placeholder}
          readOnly={readOnly}
          className={`${cls} h-20 py-2`}
        />
      ) : (
        <input
          value={value || ""}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          placeholder={placeholder}
          readOnly={readOnly}
          maxLength={maxLength}
          className={`${cls} h-9`}
        />
      )}
    </div>
  )
}

const NAV = [
  { key: "profile", label: "Profile", Icon: ProfileIcon },
  { key: "store", label: "Store Settings", Icon: StoreIcon },
  { key: "notifications", label: "Notifications", Icon: BellIcon },
  { key: "billing", label: "Billing & GST", Icon: BillingIcon },
]

const NOTIF_ITEMS = [
  { key: "daily_sales_summary", title: "Daily Sales Summary", sub: "Receive end-of-day sales report by email" },
  { key: "low_stock_alerts", title: "Low Stock Alerts", sub: "Alert when product stock falls below threshold" },
  { key: "scheme_maturity_reminders", title: "Scheme Maturity Reminders", sub: "Notify 7 days before scheme matures" },
  { key: "new_branch_registrations", title: "New Branch Registrations", sub: "Alert when new branch is added" },
  { key: "gold_rate_fluctuation", title: "Gold Rate Fluctuation", sub: "Alert when gold rate changes by ₹1000" },
]

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
const GST_STATES = {
  "27": "Maharashtra", "29": "Karnataka", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "36": "Telangana", "37": "Andhra Pradesh",
  "07": "Delhi", "24": "Gujarat", "09": "Uttar Pradesh", "19": "West Bengal", "08": "Rajasthan",
}

const EMPTY_STORE = { store_name: "", legal_name: "", gst_number: "", phone: "", email: "", address: "", city: "", currency: "INR", timezone: "Asia/Kolkata" }

function Section({ title, children, subtitle }) {
  return (
    <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
      <h2 className="text-[13px] font-extrabold text-stone-800">{title}</h2>
      {subtitle && <p className="text-[11px] text-stone-400 mt-0.5">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </div>
  )
}

export default function SettingsPage() {
  const user = useSelector((state) => state.auth.user)
  const isSuperAdmin = hasAnyRole(user, ["SUPER_ADMIN"])
  const [activeNav, setActiveNav] = useState("profile")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [reloadKey, setReloadKey] = useState(0)

  const [shops, setShops] = useState([])
  const [shopId, setShopId] = useState("")
  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "", role: "" })
  const [store, setStore] = useState(EMPTY_STORE)
  const [notifs, setNotifs] = useState({
    daily_sales_summary: true,
    low_stock_alerts: true,
    scheme_maturity_reminders: true,
    new_branch_registrations: false,
    gold_rate_fluctuation: true,
  })

  useEffect(() => {
    if (!isSuperAdmin) return
    getShops({ page_size: 100 })
      .then((r) => {
        const items = r.items || []
        setShops(items)
        setShopId((cur) => cur || (items[0] ? String(items[0].shop_id) : ""))
      })
      .catch(() => setShops([]))
  }, [isSuperAdmin])

  useEffect(() => {
    let mounted = true

    async function loadData() {
      setLoading(true)
      try {
        const [profileRes, storeRes, notifRes] = await Promise.all([
          getSettingsProfile(),
          getSettingsStore(isSuperAdmin && shopId ? { shop_id: shopId } : {}),
          getSettingsNotifications(),
        ])
        if (!mounted) return
        setProfile(profileRes || {})
        setStore({ ...EMPTY_STORE, ...Object.fromEntries(Object.entries(storeRes || {}).filter(([, v]) => v !== null)) })
        setNotifs((prev) => ({ ...prev, ...(notifRes || {}) }))
      } catch (err) {
        if (mounted) setMessage({ type: "error", text: apiError(err, "Unable to load settings") })
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadData()
    return () => {
      mounted = false
    }
  }, [isSuperAdmin, shopId, reloadKey])

  const initials = useMemo(() => {
    const name = profile.full_name || "Admin"
    const parts = name.split(" ")
    if (parts.length < 2) return name.slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }, [profile.full_name])

  const gstin = (store.gst_number || "").trim().toUpperCase()
  const gstinValid = !gstin || GSTIN_RE.test(gstin)

  async function onSaveAll() {
    setMessage({ type: "", text: "" })
    if (!profile.full_name?.trim()) return setMessage({ type: "error", text: "Full name is required" })
    if (!store.store_name?.trim()) return setMessage({ type: "error", text: "Store name is required" })
    if (!gstinValid) return setMessage({ type: "error", text: "GST number looks invalid (15 characters, e.g. 33ABCDE1234F1Z5)" })
    if (store.phone && !/^[0-9+\-\s]{8,15}$/.test(store.phone.trim())) return setMessage({ type: "error", text: "Store phone looks invalid" })
    setSaving(true)
    try {
      await updateSettingsProfile({ full_name: profile.full_name.trim(), email: profile.email || null, phone: profile.phone || null })
      const saved = await updateSettingsStore(
        {
          store_name: store.store_name.trim(),
          legal_name: store.legal_name || "",
          gst_number: gstin,
          phone: store.phone || "",
          email: store.email || "",
          address: store.address || "",
          city: store.city || "",
          currency: store.currency || "INR",
          timezone: store.timezone || "Asia/Kolkata",
        },
        isSuperAdmin && shopId ? { shop_id: shopId } : {},
      )
      setStore({ ...EMPTY_STORE, ...Object.fromEntries(Object.entries(saved || {}).filter(([, v]) => v !== null)) })
      await updateSettingsNotifications(notifs)
      setMessage({ type: "success", text: "Settings saved. Store name, GST number, address and phone now print on invoices." })
    } catch (err) {
      setMessage({ type: "error", text: apiError(err, "Failed to save settings") })
    } finally {
      setSaving(false)
    }
  }

  const setS = (key) => (v) => setStore((s) => ({ ...s, [key]: v }))

  return (
    <div className="min-h-screen px-4 py-5 font-sans bg-[#F8F6F1]">
      <div className="max-w-287.5 mx-auto flex flex-col gap-1">
        <div className="mb-3">
          <h1 className="text-xl font-extrabold text-stone-800">Settings</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">Profile, store, notification and GST settings</p>
        </div>

        {message.text ? (
          <div className={`mb-2 rounded-xl px-4 py-2 text-sm border ${message.type === "error" ? "bg-red-50 border-red-100 text-red-700" : "bg-emerald-50 border-emerald-100 text-emerald-700"}`}>
            {message.text}
          </div>
        ) : null}

        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="w-full md:w-44 shrink-0 bg-white rounded-3xl border border-amber-100 shadow-sm p-2 flex md:flex-col gap-1 overflow-x-auto">
            {NAV.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveNav(key)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-[12px] font-bold transition-all text-left whitespace-nowrap ${
                  activeNav === key ? "bg-[#F5E6C8] text-[#C58E18]" : "text-stone-500 hover:bg-stone-50"
                }`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>

          <div className="flex-1 w-full flex flex-col gap-4">
            {isSuperAdmin && (activeNav === "store" || activeNav === "billing") && (
              <div className="bg-white rounded-2xl border border-[#E9E3D7] px-4 py-3 flex items-center gap-3">
                <span className="text-[11px] font-bold text-stone-500">Shop</span>
                <select value={shopId} onChange={(e) => setShopId(e.target.value)} className="h-9 px-3 rounded-xl border border-[#E7E0D3] text-[12px] bg-white">
                  {shops.map((s) => <option key={s.shop_id} value={s.shop_id}>{s.name}</option>)}
                </select>
                <span className="text-[11px] text-stone-400">Super admin: choose which shop's store details to edit</span>
              </div>
            )}

            {loading ? (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] p-10 text-center text-sm text-stone-500">Loading settings...</div>
            ) : (
              <>
                {activeNav === "profile" && (
                  <Section title="Admin Profile">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 rounded-full bg-[#C99A2E] flex items-center justify-center text-white text-lg font-extrabold">{initials}</div>
                      <div>
                        <p className="text-[14px] font-extrabold text-stone-800">{profile.full_name || "-"}</p>
                        <p className="text-[11px] text-stone-400 mt-0.5">{profile.role || "-"}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Full Name" value={profile.full_name} onChange={(v) => setProfile((p) => ({ ...p, full_name: v }))} />
                      <Field label="Email" value={profile.email} onChange={(v) => setProfile((p) => ({ ...p, email: v }))} />
                      <Field label="Phone" value={profile.phone} onChange={(v) => setProfile((p) => ({ ...p, phone: v }))} maxLength={15} />
                      <Field label="Role" value={profile.role} readOnly />
                    </div>
                  </Section>
                )}

                {activeNav === "store" && (
                  <Section title="Store Settings" subtitle="Store name, address and phone are printed on every tax invoice">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Store Name *" value={store.store_name} onChange={setS("store_name")} maxLength={255} />
                      <Field label="Legal / Registered Name" value={store.legal_name} onChange={setS("legal_name")} maxLength={255} />
                      <Field label="Store Phone" value={store.phone} onChange={setS("phone")} maxLength={15} />
                      <Field label="Store Email" value={store.email} onChange={setS("email")} maxLength={255} />
                      <Field label="Address (on invoice)" value={store.address} onChange={setS("address")} className="md:col-span-2" multiline />
                      <Field label="City" value={store.city} onChange={setS("city")} maxLength={100} />
                      <Field label="GST Number" value={store.gst_number} onChange={(v) => setS("gst_number")(v.toUpperCase())} maxLength={15} />
                      <Field label="Currency" value={store.currency} readOnly />
                      <Field label="Timezone" value={store.timezone} readOnly />
                    </div>
                  </Section>
                )}

                {activeNav === "notifications" && (
                  <Section title="Notification Preferences">
                    <div className="flex flex-col divide-y divide-[#F2EEE8]">
                      {NOTIF_ITEMS.map((item) => (
                        <div key={item.key} className="flex items-center justify-between py-3.5">
                          <div>
                            <p className="text-[12px] font-bold text-stone-700">{item.title}</p>
                            <p className="text-[10px] text-stone-400 mt-0.5">{item.sub}</p>
                          </div>
                          <Toggle enabled={Boolean(notifs[item.key])} onChange={(value) => setNotifs((n) => ({ ...n, [item.key]: value }))} />
                        </div>
                      ))}
                    </div>
                  </Section>
                )}

                {activeNav === "billing" && (
                  <>
                    <Section title="GST Registration" subtitle="Used on tax invoices and the GST report">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="GSTIN" value={store.gst_number} onChange={(v) => setS("gst_number")(v.toUpperCase())} maxLength={15} />
                        <Field label="Legal / Registered Name" value={store.legal_name} onChange={setS("legal_name")} maxLength={255} />
                        <Field label="State (from GSTIN)" value={gstin.length >= 2 ? `${gstin.slice(0, 2)} - ${GST_STATES[gstin.slice(0, 2)] || "State code"}` : ""} readOnly />
                        <Field label="PAN (from GSTIN)" value={gstin.length >= 12 ? gstin.slice(2, 12) : ""} readOnly />
                      </div>
                      {!gstinValid && <p className="text-[11px] text-red-600 mt-2">This GSTIN does not look valid (format: 2-digit state code, PAN, entity number, Z, check digit).</p>}
                    </Section>
                    <Section title="Tax structure" subtitle="Fixed by GST law for jewellery; applied automatically by POS billing">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[12px]">
                        {[
                          ["HSN code", "7113"],
                          ["GST rate", "3%"],
                          ["CGST", "1.5%"],
                          ["SGST", "1.5%"],
                        ].map(([k, v]) => (
                          <div key={k} className="rounded-2xl border border-[#EFEAE0] bg-[#FFFCF5] px-4 py-3">
                            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{k}</p>
                            <p className="text-[16px] font-extrabold text-stone-800 mt-1">{v}</p>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-stone-400 mt-3">GST is charged on metal value + wastage + making charges. Old gold exchange, scheme redemption and discounts are adjusted after GST.</p>
                    </Section>
                    <Section title="Invoice header preview">
                      <div className="rounded-2xl border border-dashed border-[#D6B36D] px-5 py-4 text-center">
                        <p className="text-[16px] font-extrabold text-stone-800">{store.store_name || "Store name"}</p>
                        {store.legal_name && <p className="text-[11px] text-stone-500">{store.legal_name}</p>}
                        <p className="text-[11px] text-stone-500 mt-1 whitespace-pre-line">{store.address || "Address not set"}</p>
                        <p className="text-[11px] text-stone-500">{[store.phone && `Ph: ${store.phone}`, gstin && `GSTIN: ${gstin}`].filter(Boolean).join(" · ") || "Phone / GSTIN not set"}</p>
                        <p className="text-[10px] font-bold tracking-widest text-[#C58E18] mt-2">TAX INVOICE</p>
                      </div>
                    </Section>
                  </>
                )}
              </>
            )}

            <div className="flex items-center justify-end gap-3 pt-1 pb-2">
              <button
                type="button"
                disabled={loading || saving}
                onClick={() => { setMessage({ type: "", text: "" }); setReloadKey((k) => k + 1) }}
                className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500 hover:bg-stone-50 transition disabled:opacity-50"
              >
                Discard Changes
              </button>
              <button
                type="button"
                disabled={loading || saving}
                onClick={onSaveAll}
                className="px-6 py-2 bg-[#C99A2E] hover:bg-[#b5891f] text-white text-[12px] font-extrabold rounded-xl transition shadow-sm disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save All Settings"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
