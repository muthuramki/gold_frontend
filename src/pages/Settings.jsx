import { useEffect, useMemo, useState } from "react"
import { getSettingsNotifications, getSettingsProfile, getSettingsStore, saveAllSettings } from "../services/settings"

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
const CameraIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
  </svg>
)

function Toggle({ enabled, onChange }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${enabled ? "bg-[#C99A2E]" : "bg-stone-200"}`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-4" : "translate-x-1"}`} />
    </button>
  )
}

function Field({ label, value, onChange, placeholder, readOnly }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{label}</label>
      <input
        value={value || ""}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`h-9 px-3 rounded-xl border border-[#E7E0D3] text-[12px] text-stone-700 outline-none focus:border-[#C99A2E] transition ${readOnly ? "bg-stone-50 text-stone-400 cursor-default" : "bg-white"}`}
      />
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

export default function SettingsPage() {
  const [activeNav, setActiveNav] = useState("profile")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "", role: "" })
  const [store, setStore] = useState({ store_name: "", gst_number: "", currency: "INR", timezone: "Asia/Kolkata" })
  const [notifs, setNotifs] = useState({
    daily_sales_summary: true,
    low_stock_alerts: true,
    scheme_maturity_reminders: true,
    new_branch_registrations: false,
    gold_rate_fluctuation: true,
  })

  useEffect(() => {
    let mounted = true

    async function loadData() {
      setLoading(true)
      setMessage("")
      try {
        const [profileRes, storeRes, notifRes] = await Promise.all([
          getSettingsProfile(),
          getSettingsStore(),
          getSettingsNotifications(),
        ])
        if (!mounted) return
        setProfile(profileRes || {})
        setStore(storeRes || {})
        setNotifs((prev) => ({ ...prev, ...(notifRes || {}) }))
      } catch {
        if (mounted) setMessage("Unable to load settings")
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadData()
    return () => {
      mounted = false
    }
  }, [])

  const initials = useMemo(() => {
    const name = profile.full_name || "Admin"
    const parts = name.split(" ")
    if (parts.length < 2) return name.slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }, [profile.full_name])

  async function onSaveAll() {
    setSaving(true)
    setMessage("")
    try {
      await saveAllSettings({
        profile: {
          full_name: profile.full_name,
          email: profile.email,
          phone: profile.phone,
        },
        store,
        notifications: notifs,
      })
      setMessage("Settings saved successfully")
    } catch {
      setMessage("Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen px-4 py-5 font-sans bg-[#F8F6F1]">
      <div className="max-w-287.5 mx-auto flex flex-col gap-1">
        <div className="mb-3">
          <h1 className="text-xl font-extrabold text-stone-800">Settings</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">Profile, store, and notification preferences</p>
        </div>

        {message ? <div className="mb-2 text-sm text-stone-600">{message}</div> : null}

        <div className="flex gap-4 items-start">
          <div className="w-44 shrink-0 bg-white rounded-3xl border border-amber-100 shadow-sm p-2 flex flex-col gap-1">
            {NAV.map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setActiveNav(key)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-[12px] font-bold transition-all text-left ${
                  activeNav === key
                    ? "bg-[#F5E6C8] text-[#C58E18]"
                    : "text-stone-500 hover:bg-stone-50"
                }`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>

          <div className="flex-1 flex flex-col gap-4">
            {(activeNav === "profile" || activeNav === "store" || activeNav === "notifications") && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">Admin Profile</h2>

                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-[#C99A2E] flex items-center justify-center text-white text-lg font-extrabold">
                      {initials}
                    </div>
                  </div>
                  <div>
                    <p className="text-[14px] font-extrabold text-stone-800">{profile.full_name || "-"}</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">{profile.role || "shop_admin"}</p>
                    <button className="mt-1.5 flex items-center gap-1.5 px-3 py-1.5 border border-[#D6B36D] rounded-xl text-[10px] font-bold text-[#C58E18] hover:bg-[#FFF8EA] transition">
                      <CameraIcon /> Change Photo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name" value={profile.full_name} onChange={(v) => setProfile((p) => ({ ...p, full_name: v }))} />
                  <Field label="Email" value={profile.email} onChange={(v) => setProfile((p) => ({ ...p, email: v }))} />
                  <Field label="Phone" value={profile.phone} onChange={(v) => setProfile((p) => ({ ...p, phone: v }))} />
                  <Field label="Role" value={profile.role} readOnly />
                </div>
              </div>
            )}

            {(activeNav === "profile" || activeNav === "store" || activeNav === "notifications") && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">Store Settings</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Store Name" value={store.store_name} onChange={(v) => setStore((s) => ({ ...s, store_name: v }))} />
                  <Field label="GST Number" value={store.gst_number} onChange={(v) => setStore((s) => ({ ...s, gst_number: v }))} />
                  <Field label="Currency" value={store.currency} onChange={(v) => setStore((s) => ({ ...s, currency: v }))} />
                  <Field label="Timezone" value={store.timezone} onChange={(v) => setStore((s) => ({ ...s, timezone: v }))} />
                </div>
              </div>
            )}

            {(activeNav === "profile" || activeNav === "notifications") && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">Notification Preferences</h2>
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
              </div>
            )}

            {activeNav === "billing" && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-2">Billing & GST</h2>
                <p className="text-[12px] text-stone-400">Billing details and GST configuration will appear here.</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1 pb-2">
              <button
                disabled={loading}
                onClick={() => window.location.reload()}
                className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500 hover:bg-stone-50 transition disabled:opacity-50"
              >
                Discard Changes
              </button>
              <button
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
