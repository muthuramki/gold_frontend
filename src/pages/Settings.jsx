import { useState } from "react";

// ── Icons ─────────────────────────────────────────────────────────────────────
const ProfileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const StoreIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);
const BellIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const BillingIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);
const CameraIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
  </svg>
);

// ── Toggle ────────────────────────────────────────────────────────────────────
function Toggle({ enabled, onChange }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${enabled ? "bg-[#C99A2E]" : "bg-stone-200"}`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-4" : "translate-x-1"}`} />
    </button>
  );
}

// ── Input Field ───────────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder, readOnly }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{label}</label>
      <input
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`h-9 px-3 rounded-xl border border-[#E7E0D3] text-[12px] text-stone-700 outline-none focus:border-[#C99A2E] transition ${readOnly ? "bg-stone-50 text-stone-400 cursor-default" : "bg-white"}`}
      />
    </div>
  );
}

// ── Sidebar Nav ───────────────────────────────────────────────────────────────
const NAV = [
  { key: "profile",       label: "Profile",        Icon: ProfileIcon  },
  { key: "store",         label: "Store Settings", Icon: StoreIcon    },
  { key: "notifications", label: "Notifications",  Icon: BellIcon     },
  { key: "billing",       label: "Billing & GST",  Icon: BillingIcon  },
];

// ── Notification items ────────────────────────────────────────────────────────
const NOTIF_ITEMS = [
  { key: "daily",    title: "Daily Sales Summary",       sub: "Receive end-of-day sales report by email" },
  { key: "stock",    title: "Low Stock Alerts",          sub: "Alert when product stock falls below threshold" },
  { key: "scheme",   title: "Scheme Maturity Reminders", sub: "Notify 7 days before scheme matures" },
  { key: "branch",   title: "New Branch Registrations",  sub: "Alert when new branch is added" },
  { key: "gold",     title: "Gold Rate Fluctuation",     sub: "Alert when gold rate changes by ₹1000" },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const [activeNav, setActiveNav] = useState("profile");

  // Profile
  const [fullName,  setFullName]  = useState("Rajan Kumar");
  const [email,     setEmail]     = useState("rajan@dhanalakshmi.com");
  const [phone,     setPhone]     = useState("+91 98400-12345");

  // Store
  const [storeName, setStoreName] = useState("Dhanalakshmi Jewellers");
  const [gst,       setGst]       = useState("33AABCD4234612X");
  const [currency,  setCurrency]  = useState("INR – Indian Rupee (₹)");
  const [timezone,  setTimezone]  = useState("Asia/Kolkata (IST, UTC+5:30)");

  // Notifications
  const [notifs, setNotifs] = useState({ daily: true, stock: true, scheme: true, branch: false, gold: true });
  const toggleNotif = (key) => setNotifs((n) => ({ ...n, [key]: !n[key] }));

  return (
    <div className="min-h-screen px-4 py-5 font-sans bg-[#F8F6F1]">
      <div className="max-w-287.5 mx-auto flex flex-col gap-1">

        {/* Page Header */}
        <div className="mb-3">
          <h1 className="text-xl font-extrabold text-stone-800">Settings</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">Revenue, stock, and performance overview</p>
        </div>

        <div className="flex gap-4 items-start">

          {/* Sidebar */}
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

          {/* Main Content */}
          <div className="flex-1 flex flex-col gap-4">

            {/* ── Admin Profile ── */}
            {(activeNav === "profile" || activeNav === "store" || activeNav === "notifications") && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">Admin Profile</h2>

                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-[#C99A2E] flex items-center justify-center text-white text-lg font-extrabold">
                      RK
                    </div>
                  </div>
                  <div>
                    <p className="text-[14px] font-extrabold text-stone-800">Rajan Kumar</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">Gold Shop Administrator</p>
                    <button className="mt-1.5 flex items-center gap-1.5 px-3 py-1.5 border border-[#D6B36D] rounded-xl text-[10px] font-bold text-[#C58E18] hover:bg-[#FFF8EA] transition">
                      <CameraIcon /> Change Photo
                    </button>
                  </div>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name" value={fullName}  onChange={setFullName}  />
                  <Field label="Email"     value={email}     onChange={setEmail}     />
                  <Field label="Phone"     value={phone}     onChange={setPhone}     />
                  <Field label="Role"      value="Gold Shop Admin" readOnly          />
                </div>
              </div>
            )}

            {/* ── Store Settings ── */}
            {(activeNav === "profile" || activeNav === "store" || activeNav === "notifications") && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">Store Settings</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Store Name" value={storeName} onChange={setStoreName} />
                  <Field label="GST Number" value={gst}       onChange={setGst}       />
                  <Field label="Currency"   value={currency}  onChange={setCurrency}  />
                  <Field label="Timezone"   value={timezone}  onChange={setTimezone}  />
                </div>
              </div>
            )}

            {/* ── Notification Preferences ── */}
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
                      <Toggle enabled={notifs[item.key]} onChange={() => toggleNotif(item.key)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Billing & GST placeholder ── */}
            {activeNav === "billing" && (
              <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-6">
                <h2 className="text-[13px] font-extrabold text-stone-800 mb-2">Billing & GST</h2>
                <p className="text-[12px] text-stone-400">Billing details and GST configuration will appear here.</p>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-1 pb-2">
              <button className="px-5 py-2 border border-[#E7E0D3] rounded-xl text-[12px] font-bold text-stone-500 hover:bg-stone-50 transition">
                Discard Changes
              </button>
              <button className="px-6 py-2 bg-[#C99A2E] hover:bg-[#b5891f] text-white text-[12px] font-extrabold rounded-xl transition shadow-sm">
                Save All Settings
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}