import { useState } from "react";
import RevenueIcon from "../assets/Icon/toller_money.svg";
import GoldIcon from "../assets/Icon/total_branch.svg";
import CustomerIcon from "../assets/Icon/Customer_brown.svg";
import StaffIcon from "../assets/Icon/staff.svg";
import FilterIcon from "../assets/Icon/Hamburger.svg";

// ── Icons ─────────────────────────────────────────────────────────────────────
const UpIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);
const DownIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

// ── Data ──────────────────────────────────────────────────────────────────────
const STATS = [
  { label: "TOTAL REVENUE (APR)",  value: "₹48.2L", change: "+0.1%",  positive: true,  icon: RevenueIcon  },
  { label: "GOLD ITEMS",           value: "₹52.4L", change: "+0.2%",  positive: true,  icon: GoldIcon     },
  { label: "SILVER ITEMS",         value: "₹28.8L", change: "-1.2%",  positive: false, icon: StaffIcon    },
  { label: "NEW CUSTOMERS",        value: "234",     change: "+34",    positive: true,  icon: CustomerIcon },
  { label: "ITEMS SOLD",           value: "1,482",   change: "+4.7%",  positive: true,  icon: StaffIcon    },
];

const MONTHLY_DATA = [
  { month: "Jan", value: 3.4,  label: "₹3.4cr"  },
  { month: "Feb", value: 3.6,  label: "₹3.6cr"  },
  { month: "Mar", value: 8.9,  label: "₹8.9cr"  },
  { month: "Apr", value: 11,   label: "₹11cr"   },
  { month: "May", value: 7.9,  label: "₹7.9cr"  },
  { month: "Jun", value: 6.1,  label: "₹6.1cr"  },
  { month: "Jul", value: 4.3,  label: "₹4.3cr"  },
  { month: "Aug", value: 9.3,  label: "₹9.3cr"  },
  { month: "Sep", value: 7.2,  label: "₹7.2cr"  },
  { month: "Oct", value: 5.2,  label: "₹5.2cr"  },
  { month: "Nov", value: 8.5,  label: "₹8.5cr"  },
  { month: "Dec", value: 17,   label: "₹17cr"   },
];

const BRANCH_PERFORMANCE = [
  { name: "T. Nagar",    value: "₹16.7L", pct: 90 },
  { name: "Anna Nagar",  value: "₹14.3L", pct: 76 },
  { name: "OMR Branch",  value: "₹8.4L",  pct: 55 },
  { name: "Porur",       value: "₹6.1L",  pct: 40 },
  { name: "Madurai",     value: "₹2.8L",  pct: 20 },
  { name: "Coimbatore",  value: "₹1.2L",  pct: 10 },
];

const CATEGORIES = [
  { icon: "⭕", name: "22KT Gold Necklace", items: 48,  weight: "1,240g", revenue: "₹1.17Cr", status: "In Stock"  },
  { icon: "⭕", name: "Bangles Set",         items: 62,  weight: "820g",   revenue: "₹77.5L",  status: "In Stock"  },
  { icon: "⭕", name: "Diamond Rings",       items: 24,  weight: "180g",   revenue: "₹28.4L",  status: "Low Stock" },
  { icon: "⭕", name: "Earrings",            items: 86,  weight: "340g",   revenue: "₹21.6L",  status: "In Stock"  },
  { icon: "⭕", name: "Silver Items",        items: 120, weight: "2,400g", revenue: "₹21.6L",  status: "In Stock"  },
];

const SCHEMES = [
  { name: "Gold Savings Plan",       members: "410 members · ₹5,000 avg", value: "₹1.42L", pct: 100, color: "bg-emerald-400" },
  { name: "Bride's Gold Collection", members: "97 members · ₹5,000 avg",  value: "₹3.9L",  pct: 55,  color: "bg-amber-400"   },
  { name: "Silver Loyalty Scheme",   members: "4 members · ₹500 avg",     value: "₹7K",    pct: 100, color: "bg-emerald-400" },
];

const STATUS_STYLES = {
  "In Stock":  "bg-emerald-50 text-emerald-600",
  "Low Stock": "bg-amber-50 text-amber-600",
  "Out":       "bg-red-50 text-red-500",
};

const maxBar = Math.max(...MONTHLY_DATA.map((d) => d.value));

// ── Component ─────────────────────────────────────────────────────────────────
export default function ReportsAnalyticsPage() {
  const [chartFilter, setChartFilter] = useState("Gold");
  const [chartPeriod, setChartPeriod] = useState("Monthly");

  return (
    <div className="min-h-screen px-4 py-5 font-sans bg-[#F8F6F1]">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">

        {/* Page Header */}
        <div className="mb-1">
          <h1 className="text-xl font-extrabold text-stone-800">Reports & Analytics</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">Revenue, stock, and performance overview</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F5E6C8] flex items-center justify-center shrink-0">
                  <img src={s.icon} alt={s.label} className="w-4 h-4 object-contain" />
                </div>
                <p className="text-[9px] font-extrabold tracking-widest text-stone-400 uppercase leading-tight">
                  {s.label}
                </p>
              </div>
              <p className="text-[28px] font-bold text-[#1E1B39] leading-none">{s.value}</p>
              <div className={`flex items-center gap-1 ${s.positive ? "text-emerald-500" : "text-red-400"}`}>
                {s.positive ? <UpIcon /> : <DownIcon />}
                <span className="text-[10px] font-semibold">{s.change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Middle Row — Chart + Branch Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">

          {/* Monthly Revenue Trend */}
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-extrabold text-stone-800">Monthly Revenue Trend</h2>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1 px-3 py-1.5 border border-[#D6B36D] rounded-lg text-[10px] font-bold text-[#C58E18] hover:bg-amber-50">
                  {chartFilter} <ChevronDown />
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 border border-[#E7E0D3] rounded-lg text-[10px] font-bold text-stone-500 hover:bg-stone-50">
                  {chartPeriod} <ChevronDown />
                </button>
              </div>
            </div>

            {/* Y-axis labels + bars */}
            <div className="flex gap-1 items-end h-48 mt-2 relative">
              {/* Y labels */}
              <div className="flex flex-col justify-between h-full pr-2 text-right">
                {["₹16cr", "₹10cr", "₹5cr", "₹0L"].map((l) => (
                  <span key={l} className="text-[9px] text-stone-300 font-medium">{l}</span>
                ))}
              </div>
              {/* Bars */}
              <div className="flex-1 flex items-end gap-1.5 h-full">
                {MONTHLY_DATA.map((d) => {
                  const heightPct = (d.value / maxBar) * 100;
                  const isHighlight = d.month === "Dec" || d.month === "Apr";
                  return (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1 justify-end h-full group relative">
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        <div className="bg-[#1E1B39] text-white text-[9px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                          {d.label}
                        </div>
                      </div>
                      <div
                        className={`w-full rounded-t-lg transition-all ${isHighlight ? "bg-[#C99A2E]" : "bg-[#E8D9B0]"}`}
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[8px] text-stone-400 font-medium mt-1">{d.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Branch Performance */}
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <h2 className="text-[13px] font-extrabold text-stone-800 mb-0.5">Branch Performance</h2>
            <p className="text-[10px] text-stone-400 mb-4">Revenue this month</p>
            <div className="flex flex-col gap-3.5">
              {BRANCH_PERFORMANCE.map((b) => (
                <div key={b.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#2C2C2C]">{b.name}</span>
                    <span className="text-[11px] font-bold text-[#C58E18]">{b.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100">
                    <div
                      className="h-1.5 rounded-full bg-[#C99A2E]"
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row — Sales by Category + Scheme Collection */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">

          {/* Sales by Category */}
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFEAE0]">
              <h2 className="text-[13px] font-extrabold text-stone-800">Sales by Category</h2>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-3 py-1.5 border border-[#D6B36D] rounded-lg text-[10px] font-bold text-[#C58E18] hover:bg-amber-50">
                  11 May 2026 <ChevronDown />
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-200 text-stone-600 text-[10px] font-extrabold rounded-lg hover:bg-amber-50 shadow-sm">
                  <img src={FilterIcon} alt="Filter" className="w-3 h-3" />
                  Filter
                </button>
              </div>
            </div>
            <table className="w-full">
              <thead className="bg-[#FBFAF7]">
                <tr className="border-b border-[#ECE7DD]">
                  {["CATEGORY", "ITEMS", "WEIGHT (G)", "REVENUE", "STATUS"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[9px] font-bold tracking-[1.5px] text-[#B7AE9B]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((c) => (
                  <tr key={c.name} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-[10px]">●</div>
                        <span className="text-[11px] font-bold text-[#242424]">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#656565]">{c.items}</td>
                    <td className="px-4 py-3 text-[11px] text-[#656565]">{c.weight}</td>
                    <td className="px-4 py-3 text-[12px] font-semibold text-[#C58E18]">{c.revenue}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-semibold ${STATUS_STYLES[c.status]}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Scheme Collection */}
          <div className="bg-white rounded-3xl border border-[#E9E3D7] shadow-sm p-5">
            <h2 className="text-[13px] font-extrabold text-stone-800 mb-0.5">Scheme Collection</h2>
            <p className="text-[10px] text-stone-400 mb-4">Monthly instalments received</p>
            <div className="flex flex-col gap-5">
              {SCHEMES.map((s) => (
                <div key={s.name}>
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="text-[12px] font-bold text-[#242424]">{s.name}</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">{s.members}</p>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#C58E18]">{s.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 mt-2">
                    <div
                      className={`h-1.5 rounded-full ${s.color}`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-stone-400 mt-1 text-right">{s.pct}% collected</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}