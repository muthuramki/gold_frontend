import TodaySaleIcon from "../../assets/Icon/toller_money.svg";
import MonthlyRevenueIcon from "../../assets/Icon/Monetization.svg";
import CustomerIcon from "../../assets/Icon/Customer_brown.svg";
import StaffIcon from "../../assets/Icon/staff.svg";
import SchemeIcon from "../../assets/Icon/Scheme.svg";
import PlusIcon from "../../assets/Icon/plus.svg";
import EditIcon from "../../assets/Icon/edit.svg";
import HomeIcon from "../../assets/Icon/HomeWhite.svg";

// ── Inline SVG (no asset equivalent) ─────────────────────────────────────────
const UpIcon = () => (
  <svg
    width="9"
    height="9"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

// ── Data ──────────────────────────────────────────────────────────────────────
const STATS = [
  {
    label: "TODAY'S SALES",
    value: "₹84.2K",
    change: "+12.4% vs yesterday",
    icon: TodaySaleIcon,
    positive: true,
  },
  {
    label: "MONTHLY REVENUE",
    value: "₹14.2L",
    change: "+8.1% vs last month",
    icon: MonthlyRevenueIcon,
    positive: true,
  },
  {
    label: "CUSTOMERS",
    value: "1,284",
    change: "+34 vs last month",
    icon: CustomerIcon,
    positive: true,
  },
  {
    label: "STAFF COUNT",
    value: "24",
    change: "+4 vs last month",
    icon: StaffIcon,
    positive: true,
  },
  {
    label: "ACTIVE SCHEMES",
    value: "3",
    change: "+142 vs yesterday",
    icon: SchemeIcon,
    positive: true,
  },
];

const STOCK = [
  {
    category: "22KT Gold Necklace",
    items: 48,
    weight: "1,240g",
    value: "₹1,17Cr",
    status: "In Stock",
  },
  {
    category: "Bangles Set",
    items: 62,
    weight: "820g",
    value: "₹77.5L",
    status: "In Stock",
  },
  {
    category: "Diamond Rings",
    items: 24,
    weight: "180g",
    value: "₹28.4L",
    status: "Low Stock",
  },
  {
    category: "Earrings",
    items: 85,
    weight: "340g",
    value: "₹32.1L",
    status: "In Stock",
  },
  {
    category: "Silver Items",
    items: 120,
    weight: "2,400g",
    value: "₹21.6L",
    status: "In Stock",
  },
];

const STAFF = [
  {
    initials: "MK",
    name: "Murugan K.",
    role: "Branch Manager",
    status: "Active",
  },
  {
    initials: "PR",
    name: "Priya R.",
    role: "Sales Executive",
    status: "Active",
  },
  {
    initials: "SK",
    name: "Senthil K.",
    role: "Goldsmith",
    status: "Active",
  },
  {
    initials: "AL",
    name: "Anitha L.",
    role: "Cashier",
    status: "On Leave",
  },
];

const SCHEMES = [
  { name: "Gold Savings Plan", enrolled: "58 enrolled", status: "Active" },
  { name: "Diamond Festival", enrolled: "12 enrolled", status: "Ending" },
  { name: "Bride's Collection", enrolled: "31 enrolled", status: "Active" },
];

const STOCK_STATUS_STYLES = {
  "In Stock": "bg-emerald-50 text-emerald-600",
  "Low Stock": "bg-orange-50 text-orange-500",
  Out: "bg-red-50 text-red-500",
};

const STAFF_STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-600",
  "On Leave": "bg-orange-50 text-orange-500",
  Inactive: "bg-gray-100 text-gray-500",
};

const SCHEME_STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-600",
  Ending: "bg-red-50 text-red-500",
  New: "bg-blue-50 text-blue-500",
};

// ── Page ──────────────────────────────────────────────────────────────────────
export default function BranchDetailPage() {
  return (
    <div className="min-h-screen px-6 py-8 font-sans">
      <div className="max-w-281.5 mx-auto flex flex-col gap-6">
        {/* Branch Hero Card — w:1126 h:138 radius:14px padding:24px 28px */}
        <div className="bg-[#C9963A] rounded-[14px] min-h-34.5 px-7 py-6 text-white relative overflow-hidden flex items-center justify-between">
          {/* decorative rings */}
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -right-2 -bottom-12 w-36 h-36 rounded-full bg-white/5 pointer-events-none" />

          {/* Left */}
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <img
                src={HomeIcon}
                alt="Branch"
                className="w-5 h-5 object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">Anna Nagar Branch</h1>
              <p className="text-xs font-medium text-white/80 mt-0.5">
                No. 45, Anna Nagar 2nd Main Road, Chennai – 600040
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-full">
                  Active
                </span>
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-full">
                  Est. 2018
                </span>
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-full">
                  044-2345-6789
                </span>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 relative z-10 shrink-0">
            <button className="flex items-center gap-1.5 px-3 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-extrabold rounded-xl transition-colors border border-white/30">
              <img
                src={EditIcon}
                alt="Edit"
                className="w-3.5 h-3.5 brightness-[10]"
              />
              Edit Branch
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 bg-white text-yellow-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors">
              <img src={PlusIcon} alt="Add" className="w-3.5 h-3.5" />
              Add Staff
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-amber-100 px-4 py-4 shadow-sm flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-[#F5E6C8] flex items-center justify-center">
                  <img
                    src={s.icon}
                    alt={s.label}
                    className="w-5 h-5 object-contain"
                  />
                </div>
                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase leading-tight">
                  {s.label}
                </p>
              </div>

              <p className="text-xl font-extrabold text-stone-800 leading-none">
                {s.value}
              </p>
              <div className="flex items-center gap-1 text-emerald-500">
                <span className="text-[10px] font-semibold">{s.change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stock Details */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-sm font-extrabold text-stone-800">
                  Stock Details
                </h2>
                <p className="text-xs font-medium text-stone-400 mt-0.5">
                  Current inventory by category
                </p>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors">
                <img src={PlusIcon} alt="Add" className="w-3 h-3" />
                Add Stock
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-amber-100">
                    {["CATEGORY", "ITEMS", "WEIGHT (G)", "VALUE", "STATUS"].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left text-[10px] font-extrabold tracking-widest text-stone-400 uppercase pb-3 pr-4"
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {STOCK.map((row, i) => (
                    <tr
                      key={i}
                      className={`hover:bg-amber-50 transition-colors ${i !== STOCK.length - 1 ? "border-b border-dashed border-amber-100" : ""}`}
                    >
                      <td className="py-3.5 pr-4 text-sm font-extrabold text-stone-800">
                        {row.category}
                      </td>
                      <td className="py-3.5 pr-4 text-sm font-medium text-stone-600">
                        {row.items}
                      </td>
                      <td className="py-3.5 pr-4 text-sm font-medium text-stone-600">
                        {row.weight}
                      </td>
                      <td className="py-3.5 pr-4 text-sm font-extrabold text-yellow-600">
                        {row.value}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${STOCK_STATUS_STYLES[row.status]}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
            {/* Branch Staff */}
            <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
              <h2 className="text-sm font-extrabold text-stone-800 mb-4">
                Branch Staff
              </h2>
              <div className="flex flex-col gap-3">
                {STAFF.map((s, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F5EBD6] flex items-center justify-center shrink-0">
                        <span className="text-[#A67C1C] text-sm font-bold">
                          {s.initials}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-stone-800 leading-none">
                          {s.name}
                        </p>
                        <p className="text-xs font-medium text-stone-400 mt-0.5">
                          {s.role}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${STAFF_STATUS_STYLES[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Schemes */}
            <div className="bg-white rounded-2xl border border-amber-100 p-5 shadow-sm">
              <h2 className="text-sm font-extrabold text-stone-800 mb-4">
                Active Schemes
              </h2>
              <div className="flex flex-col gap-3">
                {SCHEMES.map((s, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold text-stone-800 leading-none">
                        {s.name}
                      </p>
                      <p className="text-xs font-medium text-stone-400 mt-0.5">
                        {s.enrolled}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${SCHEME_STATUS_STYLES[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
