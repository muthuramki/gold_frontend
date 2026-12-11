// Bills raised by the logged-in user (GET /billing/invoices?mine=true).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { getInvoices } from "../../services/billing";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { formatDateTime, formatINR, formatNumber } from "../../utils/format";
import { INPUT, TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Pager, StatCard, StatusBadge, Table } from "../../Components/common/ui";

const PAGE_SIZE = 20;

/** yyyy-mm-dd for <input type=date>, in local (IST) time. */
function isoDay(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function presetRange(key) {
  const today = new Date();
  if (key === "today") return [isoDay(today), isoDay(today)];
  if (key === "week") {
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    return [isoDay(start), isoDay(today)];
  }
  if (key === "month") return [isoDay(new Date(today.getFullYear(), today.getMonth(), 1)), isoDay(today)];
  return ["", ""];
}

const PRESETS = [
  { key: "today", label: "Today" },
  { key: "week", label: "Last 7 days" },
  { key: "month", label: "This month" },
  { key: "all", label: "All time" },
];

export default function MySales() {
  const navigate = useNavigate();
  const [preset, setPreset] = useState("month");
  const [[from, to], setRange] = useState(presetRange("month"));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search.trim(), 350);
  const invalidRange = from && to && from > to;

  const { data, loading, error, reload } = useLoad(
    () => (invalidRange
      ? Promise.resolve(null)
      : getInvoices({ mine: true, date_from: from || undefined, date_to: to || undefined, search: debounced || undefined, page, page_size: PAGE_SIZE })),
    [from, to, debounced, page, invalidRange],
  );
  const items = data?.items || [];
  const summary = data?.summary || {};

  const pick = (key) => {
    setPreset(key);
    setRange(presetRange(key));
    setPage(1);
  };
  const setDate = (which) => (e) => {
    setPreset("custom");
    setRange(which === "from" ? [e.target.value, to] : [from, e.target.value]);
    setPage(1);
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="My sales"
        subtitle="Invoices you raised at the counter"
        actions={<Button onClick={() => navigate("/billing")}><Plus size={14} /> New bill</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Bills" value={formatNumber(summary.count)} tone="blue" />
        <StatCard label="Sales value" value={formatINR(summary.total_amount)} />
        <StatCard label="Collected" value={formatINR(summary.paid_amount)} tone="green" />
        <StatCard label="Balance due" value={formatINR(summary.balance_amount)} tone={summary.balance_amount > 0 ? "red" : "grey"} />
      </div>

      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => pick(p.key)}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${preset === p.key ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
              >
                {p.label}
              </button>
            ))}
            <input type="date" value={from} max={to || undefined} onChange={setDate("from")} className={`${INPUT} w-36`} aria-label="From date" />
            <span className="text-[11px] text-stone-400">to</span>
            <input type="date" value={to} min={from || undefined} onChange={setDate("to")} className={`${INPUT} w-36`} aria-label="To date" />
          </div>
          <div className="relative w-full md:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Invoice no, customer, phone" className={`${INPUT} pl-8`} />
          </div>
        </div>
        {invalidRange ? (
          <div className="p-5"><ErrorBox message="The from date must be on or before the to date." /></div>
        ) : loading && !data ? (
          <Loading text="Loading your sales..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No bills by you in this period" />
        ) : (
          <Table headers={["Invoice", "Customer", "Date", "Amount", "Balance", "Status"]}>
            {items.map((i) => (
              <tr key={i.invoice_id} onClick={() => navigate(`/billing/invoices/${i.invoice_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{i.invoice_number}</td>
                <td className={TD}>
                  <p>{i.customer_name || "-"}</p>
                  <p className="text-[10px] text-stone-400">{i.customer_phone}</p>
                </td>
                <td className={TD}>{formatDateTime(i.date)}</td>
                <td className={`${TD} font-semibold`}>{formatINR(i.total_amount)}</td>
                <td className={TD}>{i.balance_amount > 0 ? formatINR(i.balance_amount) : "-"}</td>
                <td className={TD}><StatusBadge status={i.payment_status} /></td>
              </tr>
            ))}
          </Table>
        )}
        {!invalidRange && <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />}
      </Card>
    </div>
  );
}
