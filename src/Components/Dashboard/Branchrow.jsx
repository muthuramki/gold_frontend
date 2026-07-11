const BRANCHES = [
  { initials: "AN", color: "bg-yellow-700",   name: "Anna Nagar", sub: "Chennai North",   customers: 1284, thisMonth: "₹14.2L", today: "12", amount: "₹84,200",   status: "Active" },
  { initials: "TN", color: "bg-emerald-600",  name: "T. Nagar",   sub: "Chennai Central", customers: 2108, thisMonth: "₹18.7L", today: "19", amount: "₹1,12,400", status: "Active" },
  { initials: "OM", color: "bg-violet-600",   name: "OMR Branch", sub: "IT Corridor",     customers: 876,  thisMonth: "₹8.4L",  today: "8",  amount: "₹42,600",  status: "Active" },
  { initials: "PO", color: "bg-sky-600",      name: "Porur",      sub: "West Chennai",    customers: 642,  thisMonth: "₹6.1L",  today: "6",  amount: "₹28,900",  status: "Active" },
  { initials: "MB", color: "bg-rose-500",     name: "Madurai",    sub: "New launch",      customers: 188,  thisMonth: "₹2.8L",  today: "3",  amount: "₹16,000",  status: "Active" },
  { initials: "CB", color: "bg-slate-500",    name: "Coimbatore", sub: "New launch",      customers: 94,   thisMonth: "₹1.2L",  today: "1",  amount: "₹8,400",   status: "Active" },
];

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-500",
  New:    "bg-blue-50 text-blue-500",
  Slow:   "bg-orange-50 text-amber-500",
};

// ── Sub-component ────────────────────────────────────────────────────────────
function BranchItem({ initials, color, name, sub, customers, thisMonth, today, amount, status, isLast }) {
  return (
    <tr className={`hover:bg-amber-50 transition-colors ${!isLast ? "border-b border-dashed border-amber-100" : ""}`}>
      <td className="py-4 px-6">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-xs font-extrabold shrink-0`}>
            {initials}
          </div>
          <div>
            <p className="text-xs font-extrabold text-stone-800">{name}</p>
            <p className="text-xs font-medium text-stone-400 mt-0.5">{sub}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-6 text-xs text-stone-700 font-extrabold">
        {customers.toLocaleString()}
      </td>
      <td className="py-4 px-6 text-xs text-yellow-600 font-extrabold">
        {thisMonth}
      </td>
      <td className="py-4 px-6 text-xs text-emerald-500 font-extrabold">
        {amount}
      </td>
      <td className="py-4 px-6">
        <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${STATUS_STYLES[status] ?? STATUS_STYLES.Active}`}>
          {status}
        </span>
      </td>
    </tr>
  );
}

// ── Export: renders full branch table ────────────────────────────────────────
export default function BranchRow() {
  return (
    <div className="bg-white rounded-2xl border border-amber-100 overflow-hidden shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Branch Overview</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Performance & gold rate across all locations</p>
        </div>
        <button className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors">
          View All
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto pb-2">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-amber-100">
              {["BRANCH", "CUSTOMERS", "THIS MONTH", "TODAY", "STATUS"].map((h) => (
                <th key={h} className="text-left text-xs uppercase tracking-widest text-stone-400 font-extrabold px-6 py-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BRANCHES.map((branch, index) => (
              <BranchItem
                key={branch.name}
                {...branch}
                isLast={index === BRANCHES.length - 1}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}