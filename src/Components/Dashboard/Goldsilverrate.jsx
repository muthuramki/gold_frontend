import { useEffect, useState } from "react"

import { getCurrentRates } from "../../services/rates"

// ── Export: renders gold + silver rate cards ─────────────────────────────────
export default function GoldSilverRate() {
  const [rates, setRates] = useState({ gold: {}, silver: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadRates = async () => {
    try {
      setLoading(true)
      setError("")
      const data = await getCurrentRates()
      setRates(data)
    } catch {
      setError("Unable to load rates")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRates()
  }, [])

  const rateCards = [
    {
      label: "GOLD RATE (24KT)",
      price: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(rates?.gold?.rate_per_gram || 0)),
      unit: "/ gram",
      change: `${Number(rates?.gold?.change || 0) >= 0 ? "+" : ""}${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(rates?.gold?.change || 0))} vs yesterday`,
      bg: "bg-yellow-500",
    },
    {
      label: "SILVER RATE",
      price: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(rates?.silver?.rate_per_gram || 0)),
      unit: "/ gram",
      change: `${Number(rates?.silver?.change || 0) >= 0 ? "+" : ""}${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(rates?.silver?.change || 0))} vs yesterday`,
      bg: "bg-neutral-500",
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        <div className="h-30 rounded-2xl bg-amber-100 animate-pulse" />
        <div className="h-30 rounded-2xl bg-stone-200 animate-pulse" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between">
        <span>{error}</span>
        <button type="button" onClick={loadRates} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold">Retry</button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {rateCards.map((rate) => (
        <div key={rate.label} className={`${rate.bg} rounded-2xl px-5 py-5 text-white`}>
          <p className="text-xs font-semibold tracking-wide text-white/90 uppercase mb-2 whitespace-nowrap">
            {rate.label}
          </p>
          <div className="flex items-baseline gap-1 mb-2 whitespace-nowrap flex-nowrap">
            <span className="text-lg font-extrabold leading-none">{rate.price}</span>
            <span className="text-base font-extrabold leading-none">{rate.unit}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 opacity-90 whitespace-nowrap flex-nowrap">
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white mt-px shrink-0">
              <path d="M1 5L4 2L7 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xs font-medium tracking-wide">
              {rate.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}