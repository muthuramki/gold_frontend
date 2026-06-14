import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CustomerIcon from "../../assets/Icon/Customer_brown.svg";
import FilterIcon from "../../assets/Icon/Hamburger.svg";
import PlusIcon from "../../assets/Icon/plus.svg";

// ── Icons ─────────────────────────────────────────────────────────────────────
const UpIcon = () => (
  <svg
    width="10" height="10" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2.5"
    strokeLinecap="round" strokeLinejoin="round"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

// ── Data ──────────────────────────────────────────────────────────────────────
const STATS = [
  { label: "TOTAL CUSTOMERS",         value: "5,190", change: "+234 this month",     icon: CustomerIcon },
  { label: "NEW THIS MONTH",          value: "234",   change: "+17% growth",          icon: CustomerIcon },
  { label: "ACTIVE SCHEME MEMBERS",   value: "281",   change: "+5 this month",        icon: CustomerIcon },
  { label: "INACTIVE SCHEME MEMBERS", value: "18",    change: "2 renewed this month", icon: CustomerIcon },
];

const BRANCHES = ["All Branches", "Anna Nagar (1284)", "T. Nagar (2106)", "OMR (876)"];

const CUSTOMERS = [
  { id: 1, initials: "LR", color: "bg-[#F5E4BE]", name: "Lakshmi R.",  code: "CUS-1001", branch: "Anna Nagar", branchKey: "Anna Nagar (1284)", phone: "98400-12345", purchase: "₹4,82,000", visit: "Apr 25, 2026", scheme: "Gold Savings",    type: "VIP"     },
  { id: 2, initials: "SK", color: "bg-[#DBEAFE]", name: "Senthil K.",  code: "CUS-1002", branch: "T. Nagar",   branchKey: "T. Nagar (2106)",   phone: "99400-56789", purchase: "₹2,18,500", visit: "Apr 27, 2026", scheme: "Bride's Gold",   type: "Regular" },
  { id: 3, initials: "PM", color: "bg-[#DCFCE7]", name: "Preethi M.", code: "CUS-1003", branch: "OMR Branch", branchKey: "OMR (876)",          phone: "90400-11223", purchase: "₹86,400",   visit: "Apr 20, 2026", scheme: "—",              type: "New"     },
  { id: 4, initials: "AV", color: "bg-[#E5E7EB]", name: "Arjun V.",   code: "CUS-1004", branch: "T. Nagar",   branchKey: "T. Nagar (2106)",   phone: "87400-88990", purchase: "₹1,24,000", visit: "Apr 26, 2026", scheme: "Silver Loyalty", type: "Regular" },
  { id: 5, initials: "KA", color: "bg-[#FECACA]", name: "Kavitha A.", code: "CUS-1005", branch: "Anna Nagar", branchKey: "Anna Nagar (1284)", phone: "96400-22334", purchase: "₹3,56,400", visit: "Mar 15, 2026", scheme: "Gold Savings",    type: "VIP"     },
  { id: 6, initials: "NO", color: "bg-[#DBEAFE]", name: "Nisha O.",   code: "CUS-1006", branch: "Coimbatore", branchKey: null,                 phone: "94400-55667", purchase: "₹28,000",   visit: "Apr 27, 2026", scheme: "—",              type: "New"     },
];

const SCHEME_STYLES = {
  "Gold Savings":   "bg-emerald-50 text-emerald-600",
  "Bride's Gold":   "bg-amber-50 text-amber-600",
  "Silver Loyalty": "bg-teal-50 text-teal-600",
};

const TYPE_STYLES = {
  VIP:     "bg-[#FFF4D8] text-[#C8952E]",
  Regular: "bg-blue-50 text-blue-500",
  New:     "bg-stone-100 text-stone-500",
};

const TABS = ["All (6)", "VIP (2)", "Regular (2)", "New (2)"];
const TAB_FILTERS = [null, "VIP", "Regular", "New"];

// ── Component ─────────────────────────────────────────────────────────────────
export default function CustomersPage() {
  const [activeBranch, setActiveBranch] = useState("All Branches");
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();

  const filtered = CUSTOMERS.filter((c) => {
    const branchMatch = activeBranch === "All Branches" || c.branchKey === activeBranch;
    const typeMatch = TAB_FILTERS[activeTab] === null || c.type === TAB_FILTERS[activeTab];
    return branchMatch && typeMatch;
  });

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">

        {/* Page Header */}
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Customers</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              All customer records across branches
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button
              onClick={() => navigate("/customers/add")}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            >
              <img src={PlusIcon} alt="Plus" className="w-4 h-4" />
              Add Customer
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center">
                  <img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" />
                </div>
                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">
                  {s.label}
                </p>
              </div>
              <p className="text-[40px] font-bold text-[#1E1B39] leading-none">{s.value}</p>
              <div className="flex items-center gap-1 text-emerald-500">
                <UpIcon />
                <span className="text-xs font-semibold">{s.change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-4xl border border-[#E9E3D7] shadow-sm overflow-hidden mt-1">

          {/* Tabs + Branch Pills */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#EFEAE0] flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              {TABS.map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(i)}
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
              {BRANCHES.map((b) => (
                <button
                  key={b}
                  onClick={() => setActiveBranch(b)}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition ${
                    activeBranch === b
                      ? "bg-[#C99A2E] text-white"
                      : "bg-white border border-[#E7E0D3] text-gray-600"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <table className="w-full">
            <thead className="bg-[#FBFAF7]">
              <tr className="border-b border-[#ECE7DD]">
                {["CUSTOMER", "BRANCH", "PHONE", "TOTAL PURCHASE", "LAST VISIT", "SCHEME", "TYPE", "ACTION"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${c.color} flex items-center justify-center text-[10px] font-bold text-[#555] flex-shrink-0`}>
                        {c.initials}
                      </div>
                      <div>
                        <div className="text-[12px] font-bold text-[#242424]">{c.name}</div>
                        <div className="text-[11px] text-[#A7A2A2] mt-0.5">{c.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-[11px] text-[#666]">{c.branch}</td>
                  <td className="px-4 py-2.5 text-[11px] text-[#666]">{c.phone}</td>
                  <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{c.purchase}</td>
                  <td className="px-4 py-2.5 text-[11px] text-[#666]">{c.visit}</td>
                  <td className="px-4 py-2.5">
                    {c.scheme === "—" ? (
                      <span className="text-[11px] text-[#B4B4B4]">—</span>
                    ) : (
                      <span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${SCHEME_STYLES[c.scheme]}`}>
                        {c.scheme}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${TYPE_STYLES[c.type]}`}>
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => navigate(`/customers/${c.id}`)}
                      className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEAE0]">
            <p className="text-[10px] text-[#A5A5A5]">Showing {filtered.length} of 5,190 customers</p>
            <div className="flex items-center gap-2">
              <button className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50">‹</button>
              {[1, 2, 3].map((p) => (
                <button key={p} className={`w-7 h-7 rounded-lg text-[10px] font-bold ${p === 1 ? "bg-[#C99A2E] text-white" : "border border-[#E7E0D3] text-[#808080] hover:bg-amber-50"}`}>{p}</button>
              ))}
              <button className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50">›</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}