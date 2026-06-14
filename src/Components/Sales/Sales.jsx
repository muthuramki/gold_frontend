import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StaffIcon from "../../assets/Icon/staff.svg";
import ThunderIcon from "../../assets/Icon/Thunder.svg";
import RevenueIcon from "../../assets/Icon/toller_money.svg";
import PhoneIcon from "../../assets/Icon/Phone.svg";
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
  { label: "TOTAL STAFF",       value: "9,450", change: "+2 this month",     icon: StaffIcon   },
  { label: "ACTIVE TODAY",      value: "8,920", change: "94.45% attendance", icon: ThunderIcon },
  { label: "TOP EARNER MONTH",  value: "₹4.2L", change: "Murugan K.",        icon: RevenueIcon },
  { label: "SALES CALLS TODAY", value: "284",   change: "+12% vs yesterday", icon: PhoneIcon   },
];

const BRANCHES = ["All Branches", "Anna Nagar (1284)", "T. Nagar (2106)", "OMR (876)"];

const EMPLOYEES = [
  { id: 1, initials: "MK", color: "bg-[#DBEAFE]", name: "Murugan K.",  code: "EMP-001", branch: "Anna Nagar", branchKey: "Anna Nagar (1284)", role: "Branch Manager",  sales: "₹4.2L", customers: 148,  target: 89, status: "Active"   },
  { id: 2, initials: "PR", color: "bg-[#FEF3C7]", name: "Priya R.",    code: "EMP-002", branch: "Anna Nagar", branchKey: "Anna Nagar (1284)", role: "Sales Executive", sales: "₹2.8L", customers: 94,   target: 70, status: "Active"   },
  { id: 3, initials: "VK", color: "bg-[#DCFCE7]", name: "Vijay K.",    code: "EMP-008", branch: "T. Nagar",   branchKey: "T. Nagar (2106)",   role: "Senior Sales",    sales: "₹3.5L", customers: 128,  target: 52, status: "Active"   },
  { id: 4, initials: "AL", color: "bg-[#FECACA]", name: "Anitha L.",   code: "EMP-014", branch: "Anna Nagar", branchKey: "Anna Nagar (1284)", role: "Cashier",         sales: "—",     customers: null, target: 0,  status: "On Leave" },
  { id: 5, initials: "RS", color: "bg-[#EDE9FE]", name: "Ramesh S.",   code: "EMP-101", branch: "OMR Branch", branchKey: "OMR (876)",          role: "Sales Executive", sales: "₹1.9L", customers: 62,   target: 54, status: "Active"   },
];

const STATUS_STYLES = {
  Active:     "bg-emerald-50 text-emerald-600",
  "On Leave": "bg-amber-50 text-amber-600",
  Inactive:   "bg-red-50 text-red-500",
};

const TABS = ["All (5)", "Active (4)", "On Leave (1)"];
const TAB_FILTERS = [null, "Active", "On Leave"];

// ── Sub-components ────────────────────────────────────────────────────────────
function ProgressBar({ value }) {
  const fill =
    value >= 80 ? "bg-emerald-400" : value >= 60 ? "bg-amber-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 rounded-full bg-stone-100">
        <div className={`h-1.5 rounded-full ${fill}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] text-[#A7A2A2]">{value}%</span>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function SalesPersonsPage() {
  const [activeBranch, setActiveBranch] = useState("All Branches");
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();

  const filtered = EMPLOYEES.filter((e) => {
    const branchMatch = activeBranch === "All Branches" || e.branchKey === activeBranch;
    const statusMatch = TAB_FILTERS[activeTab] === null || e.status === TAB_FILTERS[activeTab];
    return branchMatch && statusMatch;
  });

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">

        {/* Page Header */}
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Sales Persons</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              Team performance across all branches
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button
              onClick={() => navigate("/staff/add")}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            >
              <img src={PlusIcon} alt="Plus" className="w-4 h-4" />
              Add Staff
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
                {["EMPLOYEE", "BRANCH", "ROLE", "SALES THIS MONTH", "CUSTOMERS SERVED", "TARGET", "STATUS", "ACTION"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">

                  {/* Employee */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${e.color} flex items-center justify-center text-[10px] font-bold text-[#555] flex-shrink-0`}>
                        {e.initials}
                      </div>
                      <div>
                        <div className="text-[12px] font-bold text-[#242424]">{e.name}</div>
                        <div className="text-[11px] text-[#A7A2A2] mt-0.5">{e.code}</div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-2.5 text-[11px] text-[#666]">{e.branch}</td>
                  <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{e.role}</td>
                  <td className="px-4 py-2.5 text-[12px] font-semibold text-[#C58E18]">{e.sales}</td>
                  <td className="px-4 py-2.5 text-[12px] text-[#656565]">
                    {e.customers !== null ? e.customers : "—"}
                  </td>

                  {/* Target Progress */}
                  <td className="px-4 py-2.5">
                    {e.target > 0
                      ? <ProgressBar value={e.target} />
                      : <span className="text-[11px] text-[#B4B4B4]">—</span>
                    }
                  </td>

                  {/* Status */}
                  <td className="px-4 py-2.5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-semibold ${STATUS_STYLES[e.status]}`}>
                      {e.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => navigate(`/staff/${e.id}`)}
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
            <p className="text-[10px] text-[#A5A5A5]">
              Showing {filtered.length} of 9,450 sales persons
            </p>
            <div className="flex items-center gap-2">
              <button className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50">‹</button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  className={`w-7 h-7 rounded-lg text-[10px] font-bold ${
                    p === 1
                      ? "bg-[#C99A2E] text-white"
                      : "border border-[#E7E0D3] text-[#808080] hover:bg-amber-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50">›</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}