import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { getInvoices } from "../../services/billing";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { formatDateTime, formatINR } from "../../utils/format";
import { INPUT, TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Pager, StatusBadge, Table } from "../../Components/common/ui";

const STATUSES = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "pending", label: "Pending" },
];
const PAGE_SIZE = 20;

export default function InvoiceList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(urlSearch);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  // the header search box navigates here with ?search=
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    setSearch(urlSearch);
    setPage(1);
  }
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error, reload } = useLoad(
    () => getInvoices({ search: debounced || undefined, payment_status: status || undefined, page, page_size: PAGE_SIZE }),
    [debounced, status, page],
  );
  const items = data?.items || [];

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="Invoices"
        subtitle="GST tax invoices raised at the counter"
        actions={<Button onClick={() => navigate("/billing")}><Plus size={14} /> New bill</Button>}
      />
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => { setStatus(s.value); setPage(1); }}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${status === s.value ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Invoice no, customer, phone" className={`${INPUT} pl-8`} />
          </div>
        </div>
        {loading && !data ? (
          <Loading text="Loading invoices..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No invoices found" />
        ) : (
          <Table headers={["Invoice", "Date", "Customer", "Total", "GST", "Status"]}>
            {items.map((inv) => (
              <tr key={inv.invoice_id} onClick={() => navigate(`/billing/invoices/${inv.invoice_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{inv.invoice_number}</td>
                <td className={TD}>{formatDateTime(inv.date)}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{inv.customer_name || "-"}</p>
                  <p className="text-[11px] text-stone-400">{inv.customer_phone}</p>
                </td>
                <td className={`${TD} font-semibold`}>{formatINR(inv.total_amount)}</td>
                <td className={TD}>{formatINR(inv.gst_amount)}</td>
                <td className={TD}><StatusBadge status={inv.payment_status} /></td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>
    </div>
  );
}
