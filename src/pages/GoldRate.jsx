import { useState } from "react";

const HISTORY = [
  { date: "Apr 27", rate22: "₹9,450", rate24: "₹10,250", change: "+₹120", isPositive: true },
  { date: "Apr 26", rate22: "₹9,330", rate24: "₹10,120", change: "-₹80",  isPositive: false },
  { date: "Apr 25", rate22: "₹9,410", rate24: "₹10,200", change: "+₹60",  isPositive: true },
  { date: "Apr 24", rate22: "₹9,350", rate24: "₹10,140", change: "+₹40",  isPositive: true },
  { date: "Apr 23", rate22: "₹9,310", rate24: "₹10,100", change: "-₹20",  isPositive: false },
];

const OFFERS = [
  {
    title: "Akshaya Tritiya Sale",
    subtitle: "Until May 10, 2026",
    desc: "5% off on all jewellery above ₹50,000",
    status: "Live",
    iconBg: "bg-yellow-50",
    iconColor: "text-yellow-600",
    statusBg: "bg-emerald-50",
    statusColor: "text-emerald-500",
    Icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    title: "Refer & Earn ₹500",
    subtitle: "Ongoing · No expiry",
    desc: "Refer a friend, get ₹500 credit",
    status: "Live",
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    statusBg: "bg-emerald-50",
    statusColor: "text-emerald-500",
    Icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
        <path d="M9 14l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Early Bird Offer",
    subtitle: "Ends May 31, 2026",
    desc: "Join scheme before May 31, get free engraving",
    status: "Draft",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    statusBg: "bg-gray-100",
    statusColor: "text-gray-500",
    Icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

export default function GoldRatePage() {
  const [rate24, setRate24] = useState("9,450");
  const [silver, setSilver] = useState("10,250");
  const [effectiveDate, setEffectiveDate] = useState("2026-04-27");

  return (
    <>
      {/* Header */}
      <div>
        <h1 className="text-xl font-extrabold text-stone-800">Gold Rate & Offers</h1>
        <p className="text-xs font-medium text-stone-400 mt-1">
          Set today's rates and manage promotional offers
        </p>
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Set Today's Rate */}
        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="text-sm font-extrabold text-stone-800 mb-5">Set Today's Gold Rate</h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-yellow-600 rounded-xl p-4 text-white">
              <p className="text-xs font-extrabold tracking-widest opacity-85 mb-1">CURRENT 24KT RATE</p>
              <p className="text-2xl font-extrabold">₹9,450</p>
              <p className="text-xs font-medium mt-1">+₹120 VS YESTERDAY</p>
            </div>
            <div className="bg-neutral-600 rounded-xl p-4 text-white">
              <p className="text-xs font-extrabold tracking-widest opacity-85 mb-1">CURRENT SILVER RATE (₹ PER 10G)</p>
              <p className="text-2xl font-extrabold">₹10,250</p>
              <p className="text-xs font-medium mt-1">+₹130 vs yesterday</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-2">24KT Rate (₹ per gram)</label>
              <input
                type="text"
                value={rate24}
                onChange={e => setRate24(e.target.value)}
                className="w-full text-sm font-semibold text-stone-800 border border-amber-200 rounded-lg px-3 py-2.5 outline-none focus:border-yellow-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-2">Silver Rate (₹ per 10g)</label>
              <input
                type="text"
                value={silver}
                onChange={e => setSilver(e.target.value)}
                className="w-full text-sm font-semibold text-stone-800 border border-amber-200 rounded-lg px-3 py-2.5 outline-none focus:border-yellow-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-2">Effective Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={e => setEffectiveDate(e.target.value)}
                  className="w-full text-sm font-semibold text-stone-800 border border-amber-200 rounded-lg px-3 py-2.5 outline-none appearance-none focus:border-yellow-500 transition-colors"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">
                  <CalendarIcon />
                </span>
              </div>
            </div>
            <div className="flex items-end">
              <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-extrabold rounded-lg px-4 py-2.5 cursor-pointer transition-colors">
                Update Rates
              </button>
            </div>
          </div>
        </div>

        {/* Rate History */}
        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="text-sm font-extrabold text-stone-800 mb-5">Rate History (Last 7 days)</h2>

          <div className="grid grid-cols-4 border-b border-amber-100 pb-3 mb-3">
            {["DATE", "22KT", "24KT", "CHANGE"].map(h => (
              <p key={h} className="m-0 text-xs font-extrabold text-stone-400">{h}</p>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            {HISTORY.map((item, i) => (
              <div key={i} className="grid grid-cols-4 items-center">
                <p className="m-0 text-sm font-extrabold text-stone-800">{item.date}</p>
                <p className="m-0 text-sm font-extrabold text-yellow-600">{item.rate22}</p>
                <p className="m-0 text-sm font-medium text-stone-400">{item.rate24}</p>
                <p className={`m-0 text-xs font-extrabold ${item.isPositive ? "text-emerald-500" : "text-red-500"}`}>
                  {item.change}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Offers Section */}
      <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-extrabold text-stone-800">Offer Advertisements</h2>
            <p className="text-xs font-medium text-stone-400 mt-1">Promotions visible to customers on app home screen</p>
          </div>
          <button className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl px-4 py-2 cursor-pointer transition-colors">
            + Add Offer
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OFFERS.map((offer, i) => {
            const Icon = offer.Icon;
            return (
              <div key={i} className="border border-amber-100 rounded-2xl p-4 flex items-start justify-between">
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${offer.iconBg} ${offer.iconColor}`}>
                    <Icon />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-stone-800 m-0">{offer.title}</h3>
                    <p className="text-xs font-medium text-stone-400 mt-0.5">{offer.subtitle}</p>
                    <p className={`text-xs font-medium mt-1.5 ${offer.iconColor}`}>{offer.desc}</p>
                  </div>
                </div>
                <span className={`text-xs font-extrabold rounded-full px-2.5 py-1 shrink-0 ${offer.statusBg} ${offer.statusColor}`}>
                  {offer.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}