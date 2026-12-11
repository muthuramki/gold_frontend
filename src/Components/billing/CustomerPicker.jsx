import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { getCustomers } from "../../services/customers";
import { useDebounced } from "../../hooks/useLoad";
import { apiError } from "../../utils/format";
import { INPUT } from "../common/styles";

/** Search existing customers and pick one. `value` is {customer_id, customer_name, phone} or null. */
export default function CustomerPicker({ value, onChange, disabled = false }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const debounced = useDebounced(query.trim(), 300);

  useEffect(() => {
    if (!debounced) return undefined;
    let alive = true;
    getCustomers({ search: debounced, page: 1, page_size: 8 })
      .then((res) => {
        if (!alive) return;
        setResults(res?.customers || []);
        setError("");
      })
      .catch((err) => alive && setError(apiError(err)));
    return () => {
      alive = false;
    };
  }, [debounced]);

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F0D9A0] bg-[#FFF8EC] px-3 py-2">
        <div>
          <p className="text-[12px] font-bold text-stone-800">{value.customer_name}</p>
          <p className="text-[11px] text-stone-500">{[value.phone, value.customer_code].filter(Boolean).join(" · ")}</p>
        </div>
        {!disabled && (
          <button type="button" onClick={() => onChange(null)} className="text-stone-400 hover:text-red-500" title="Change customer">
            <X size={16} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={query}
          disabled={disabled}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search customer by name / phone / code"
          className={`${INPUT} pl-8`}
        />
      </div>
      {open && query.trim() && (
        <div className="absolute z-20 mt-1 w-full rounded-xl border border-[#EDE8DF] bg-white shadow-lg max-h-64 overflow-y-auto">
          {error && <p className="px-3 py-2 text-xs text-red-600">{error}</p>}
          {!error && results.length === 0 && <p className="px-3 py-2 text-xs text-stone-400">No customers found</p>}
          {results.map((c) => (
            <button
              type="button"
              key={c.customer_id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(c);
                setQuery("");
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 hover:bg-amber-50 border-b border-[#F5F1EA] last:border-0"
            >
              <p className="text-[12px] font-semibold text-stone-800">{c.customer_name}</p>
              <p className="text-[11px] text-stone-500">{[c.phone, c.customer_code, c.branch_name].filter(Boolean).join(" · ")}</p>
            </button>
          ))}
        </div>
      )}
      <Link to="/customers/add" target="_blank" className="mt-1 inline-block text-[11px] font-semibold text-[#C8942E] hover:underline">
        + Add new customer
      </Link>
    </div>
  );
}
