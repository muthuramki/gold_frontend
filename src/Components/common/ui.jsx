// Small shared UI primitives in the app's gold/cream style.
import { Loader2, X } from "lucide-react";
import { titleCase } from "../../utils/format";

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-stone-800">{title}</h1>
        {subtitle && <p className="text-xs font-medium text-stone-400 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className = "", bodyClassName = "p-5" }) {
  return (
    <div className={`bg-white rounded-2xl border border-[#EDE8DF] shadow-sm ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-[#F2EDE4]">
          {title && <h2 className="text-[13px] font-bold text-stone-700">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "gold" }) {
  const tones = {
    gold: "bg-[#fff8e8] border-[#f5d683] text-[#6b3f00]",
    grey: "bg-[#f8f8f6] border-[#ddd8cf] text-[#4f4b43]",
    red: "bg-[#fdf4f4] border-[#efc3c3] text-[#7a3030]",
    green: "bg-[#effaf4] border-[#b8d9c2] text-[#1c5f3b]",
    blue: "bg-[#ebf5ff] border-[#bfd6f8] text-[#204373]",
  };
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${tones[tone] || tones.gold}`}>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold opacity-75">{label}</p>
      <p className="mt-2 text-2xl font-black tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-[11px] opacity-75">{hint}</p>}
    </div>
  );
}

const BADGE_TONES = {
  paid: "bg-emerald-50 text-emerald-700",
  success: "bg-emerald-50 text-emerald-700",
  completed: "bg-emerald-50 text-emerald-700",
  active: "bg-blue-50 text-blue-700",
  confirmed: "bg-blue-50 text-blue-700",
  ready: "bg-indigo-50 text-indigo-700",
  placed: "bg-amber-50 text-amber-700",
  pending: "bg-amber-50 text-amber-700",
  partially_paid: "bg-orange-50 text-orange-700",
  overdue: "bg-red-50 text-red-700",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-stone-100 text-stone-500",
};

export function StatusBadge({ status, label }) {
  const key = String(status || "").toLowerCase();
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${BADGE_TONES[key] || "bg-stone-100 text-stone-600"}`}>
      {label || titleCase(key || "-")}
    </span>
  );
}

export function Loading({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-2 px-5 py-10 text-sm text-stone-500 justify-center">
      <Loader2 size={16} className="animate-spin text-[#C8942E]" /> {text}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-xs font-bold underline">Retry</button>
      )}
    </div>
  );
}

export function Empty({ text = "Nothing to show yet" }) {
  return <div className="px-5 py-10 text-center text-sm text-stone-400">{text}</div>;
}

export function Field({ label, children, className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[11px] font-semibold text-[#6F6F6F]">{label}</span>
      {children}
    </label>
  );
}

export function Button({ variant = "primary", className = "", children, ...props }) {
  const styles = {
    primary: "bg-yellow-600 hover:bg-yellow-700 text-white",
    outline: "bg-white border border-amber-200 text-stone-700 hover:bg-amber-50",
    danger: "bg-white border border-red-200 text-red-600 hover:bg-red-50",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white",
  };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Modal({ open, title, onClose, children, width = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-xl w-full ${width} max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2EDE4]">
          <h3 className="text-sm font-bold text-stone-800">{title}</h3>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Pager({ page, pageSize, total, onPage }) {
  const totalPages = Math.max(1, Math.ceil(Number(total || 0) / Number(pageSize || 1)));
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-[#EFEAE0]">
      <p className="text-[10px] text-[#A5A5A5]">{total} records</p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">‹</button>
        <span className="px-2 text-[11px] font-bold text-[#808080]">{page} / {totalPages}</span>
        <button type="button" onClick={() => onPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">›</button>
      </div>
    </div>
  );
}

export function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-[#FBFAF7]">
          <tr className="border-b border-[#ECE7DD]">
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B] uppercase whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[12px] text-[#444]">{children}</tbody>
      </table>
    </div>
  );
}
