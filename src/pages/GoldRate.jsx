import { useEffect, useMemo, useState } from "react";

import { createOffer, getOffers } from "../services/offers";
import { getCurrentRates, getRateHistory, updateRates } from "../services/rates";

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

export default function GoldRatePage() {
  const [rate24, setRate24] = useState("0");
  const [silver, setSilver] = useState("0");
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().slice(0, 10));
  const [history, setHistory] = useState([]);
  const [offers, setOffers] = useState([]);
  const [current, setCurrent] = useState({ gold: {}, silver: {} });
  const [loading, setLoading] = useState(true);
  const [savingRates, setSavingRates] = useState(false);
  const [addingOffer, setAddingOffer] = useState(false);
  const [error, setError] = useState("");

  const loadPage = async () => {
    try {
      setLoading(true);
      setError("");
      const [currentRates, historyRows, offerRows] = await Promise.all([
        getCurrentRates(),
        getRateHistory({ days: 7 }),
        getOffers({ status: "live", page: 1, page_size: 20 }),
      ]);

      setCurrent(currentRates || { gold: {}, silver: {} });
      setRate24(String(Number(currentRates?.gold?.rate_per_gram || 0)));
      setSilver(String(Number(currentRates?.silver?.rate_per_gram || 0)));
      setHistory(historyRows || []);
      setOffers(offerRows?.offers || []);
    } catch {
      setError("Unable to load gold rate and offers data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage();
  }, []);

  const formatCurrency = useMemo(
    () => (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value || 0)),
    [],
  );

  const handleUpdateRates = async () => {
    try {
      setSavingRates(true);
      setError("");
      await updateRates({
        gold_rate: Number(rate24),
        silver_rate: Number(silver),
      });
      await loadPage();
    } catch {
      setError("Failed to update rates");
    } finally {
      setSavingRates(false);
    }
  };

  const handleAddOffer = async () => {
    try {
      setAddingOffer(true);
      setError("");
      const today = new Date().toISOString().slice(0, 10);
      await createOffer({
        title: "New Seasonal Offer",
        description: "Configure this offer in backend settings",
        valid_from: today,
        valid_until: today,
        status: "draft",
      });
      await loadPage();
    } catch {
      setError("Failed to create offer");
    } finally {
      setAddingOffer(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div>
        <h1 className="text-xl font-extrabold text-stone-800">Gold Rate & Offers</h1>
        <p className="text-xs font-medium text-stone-400 mt-1">
          Set today's rates and manage promotional offers
        </p>
        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Set Today's Rate */}
        <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
          <h2 className="text-sm font-extrabold text-stone-800 mb-5">Set Today's Gold Rate</h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-yellow-600 rounded-xl p-4 text-white">
              <p className="text-xs font-extrabold tracking-widest opacity-85 mb-1">CURRENT 24KT RATE</p>
              <p className="text-2xl font-extrabold">{formatCurrency(current?.gold?.rate_per_gram || 0)}</p>
              <p className="text-xs font-medium mt-1">{Number(current?.gold?.change || 0) >= 0 ? "+" : ""}{formatCurrency(current?.gold?.change || 0)} VS YESTERDAY</p>
            </div>
            <div className="bg-neutral-600 rounded-xl p-4 text-white">
              <p className="text-xs font-extrabold tracking-widest opacity-85 mb-1">CURRENT SILVER RATE (₹ PER 10G)</p>
              <p className="text-2xl font-extrabold">{formatCurrency(current?.silver?.rate_per_gram || 0)}</p>
              <p className="text-xs font-medium mt-1">{Number(current?.silver?.change || 0) >= 0 ? "+" : ""}{formatCurrency(current?.silver?.change || 0)} vs yesterday</p>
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
              <button onClick={handleUpdateRates} disabled={savingRates || loading} className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 text-white text-sm font-extrabold rounded-lg px-4 py-2.5 cursor-pointer transition-colors">
                {savingRates ? "Updating..." : "Update Rates"}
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
            {loading && <div className="h-24 bg-amber-50 rounded animate-pulse" />}
            {!loading && history.length === 0 && <p className="text-sm text-stone-400">No rate history available</p>}
            {!loading && history.map((item, i) => (
              <div key={i} className="grid grid-cols-4 items-center">
                <p className="m-0 text-sm font-extrabold text-stone-800">{item.date}</p>
                <p className="m-0 text-sm font-extrabold text-yellow-600">{formatCurrency(item.rate_22kt)}</p>
                <p className="m-0 text-sm font-medium text-stone-400">{formatCurrency(item.rate_24kt)}</p>
                <p className={`m-0 text-xs font-extrabold ${Number(item.change || 0) >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                  {Number(item.change || 0) >= 0 ? "+" : ""}{formatCurrency(item.change)}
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
          <button onClick={handleAddOffer} disabled={addingOffer || loading} className="bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 text-white text-xs font-extrabold rounded-xl px-4 py-2 cursor-pointer transition-colors">
            {addingOffer ? "Adding..." : "+ Add Offer"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!loading && offers.length === 0 && <p className="text-sm text-stone-400">No offers found</p>}
          {offers.map((offer, i) => {
            return (
              <div key={i} className="border border-amber-100 rounded-2xl p-4 flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center bg-yellow-50 text-yellow-600">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-stone-800 m-0">{offer.title}</h3>
                    <p className="text-xs font-medium text-stone-400 mt-0.5">Until {offer.valid_until || "-"}</p>
                    <p className="text-xs font-medium mt-1.5 text-yellow-600">{offer.description || "-"}</p>
                  </div>
                </div>
                <span className="text-xs font-extrabold rounded-full px-2.5 py-1 shrink-0 bg-emerald-50 text-emerald-500">
                  {(offer.status || "draft").toUpperCase()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}