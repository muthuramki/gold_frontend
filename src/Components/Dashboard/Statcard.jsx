import today_sales from "../../assets/Icon/toller_money.svg";
import monthly_revenue from "../../assets/Icon/revenue.svg";
import active_schemes from "../../assets/Icon/schema.svg";
import total_branches from "../../assets/Icon/total_branch.svg";
import total_staff from "../../assets/Icon/staff.svg";

const STATS = [
  {
    label: "TODAY'S SALES",
    currency: "₹",
    value: "2.84L",
    change: "+12.4%",
    changeLabel: "vs yesterday",
    icon: today_sales,
    positive: true,
  },
  {
    label: "MONTHLY REVENUE",
    currency: "₹",
    value: "48.2L",
    change: "+8.1%",
    changeLabel: "vs last month",
    icon: monthly_revenue,
    positive: true,
  },
  {
    label: "ACTIVE SCHEMES",
    value: "7",
    change: "+2 new",
    changeLabel: "this month",
    icon: active_schemes,
    positive: true,
  },
  {
    label: "TOTAL BRANCHES",
    value: "6",
    change: "+1 new",
    changeLabel: "opening soon",
    icon: total_branches,
    positive: true,
  },
  {
    label: "TOTAL STAFF",
    value: "9,450",
    change: "+2 new",
    changeLabel: "this month",
    icon: total_staff,
    positive: true,
  },
];

function StatItem({ label, currency, value, change, changeLabel, icon, positive }) {
  return (
    <div className="relative bg-white border border-amber-100 rounded-2xl h-28 overflow-hidden shadow-sm">

      {/* top right curve */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full" />

      {/* icon */}
      <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-amber-200 flex items-center justify-center z-10">
        <img
          src={icon}
          alt={label}
          className="w-5 h-5 object-contain opacity-80"
        />
      </div>

      <div className="h-full flex flex-col justify-between px-5 py-4 relative z-10">

        {/* label */}
        <p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">
          {label}
        </p>

        {/* value */}
        <h2 className="text-2xl font-extrabold text-stone-800 leading-none flex items-center gap-1 mt-1.5 mb-1.5">
          {currency && (
            <span className="text-sm text-yellow-600 font-bold translate-y-px">{currency}</span>
          )}
          {value}
        </h2>

        {/* footer */}
        <div className="flex items-center gap-1 mt-auto">
          {positive ? (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-emerald-500">
              <path d="M1 5L4 2L7 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-red-500">
              <path d="M1 1L4 4L7 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}

          <span className={`text-xs font-bold tracking-tight ${positive ? "text-emerald-500" : "text-red-500"}`}>
            {change}
          </span>

          <span className="text-stone-400 text-xs font-medium ml-0.5">
            {changeLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function StatCard() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
      {STATS.map((stat) => (
        <StatItem key={stat.label} {...stat} />
      ))}
    </div>
  );
}