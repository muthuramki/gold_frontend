// GST register, day book, old gold register and stock valuation (admins only), each with CSV export.
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Download, Printer } from "lucide-react";
import { getDayBook, getGstReport, getOldGoldReport, getStockValuation } from "../../services/reports";
import { getShops } from "../../services/shops";
import { useLoad } from "../../hooks/useLoad";
import { formatDateTime, formatINR, formatNumber, titleCase } from "../../utils/format";
import { formatWeight } from "../../utils/money";
import { ddmmyyyy, downloadCsv, isoMonthStart, isoToday } from "../../utils/csv";
import { hasAnyRole } from "../../utils/roleUtils";
import { isBranchLocked } from "../../utils/staffScope";
import BranchSelect from "../common/BranchSelect";
import { INPUT, TD } from "../common/styles";
import { Button, Card, Empty, ErrorBox, Loading, StatCard, Table } from "../common/ui";

function useScopeFilters() {
  const user = useSelector((state) => state.auth.user);
  const isSuperAdmin = hasAnyRole(user, ["SUPER_ADMIN"]);
  const locked = isBranchLocked(user);
  const [shops, setShops] = useState([]);
  const [shopId, setShopId] = useState("");
  const [branchId, setBranchId] = useState(null);
  useEffect(() => {
    if (isSuperAdmin) getShops({ page_size: 100 }).then((r) => setShops(r.items || [])).catch(() => setShops([]));
  }, [isSuperAdmin]);
  const controls = (
    <>
      {isSuperAdmin && (
        <select className={`${INPUT} w-48`} value={shopId} onChange={(e) => { setShopId(e.target.value); setBranchId(null); }}>
          <option value="">All shops</option>
          {shops.map((s) => <option key={s.shop_id} value={s.shop_id}>{s.name}</option>)}
        </select>
      )}
      {!locked && <BranchSelect value={branchId} onChange={setBranchId} allowEmpty emptyLabel="All branches" className="w-52" />}
    </>
  );
  return { params: { shop_id: shopId || undefined, branch_id: branchId || undefined }, controls, deps: [shopId, branchId], isSuperAdmin };
}

function DateRange({ from, to, setFrom, setTo }) {
  return (
    <>
      <label className="flex items-center gap-1 text-[11px] text-stone-500">From <input type="date" className={`${INPUT} w-40`} value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
      <label className="flex items-center gap-1 text-[11px] text-stone-500">To <input type="date" className={`${INPUT} w-40`} value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
    </>
  );
}

function Toolbar({ children, onCsv, disabled }) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#EFEAE0] print:hidden">
      {children}
      <div className="ml-auto flex gap-2">
        <Button variant="outline" onClick={() => window.print()} disabled={disabled}><Printer size={14} /> Print</Button>
        <Button variant="outline" onClick={onCsv} disabled={disabled}><Download size={14} /> CSV</Button>
      </div>
    </div>
  );
}

function Body({ loading, error, reload, empty, emptyText, children, hasData }) {
  if (loading && !hasData) return <Loading text="Preparing report..." />;
  if (error) return <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>;
  if (empty) return <Empty text={emptyText} />;
  return children;
}

const TOTAL_ROW = "bg-[#FBF7EE] font-bold text-stone-800";

export function GstReport() {
  const scope = useScopeFilters();
  const [from, setFrom] = useState(isoMonthStart());
  const [to, setTo] = useState(isoToday());
  const { data, loading, error, reload } = useLoad(() => getGstReport({ ...scope.params, date_from: from, date_to: to }), [from, to, ...scope.deps]);
  const items = data?.items || [];
  const t = data?.totals || {};

  const csv = () => downloadCsv(`gst-report-${from}-to-${to}`, [...items, { invoice_number: "TOTAL", ...t, date: "" }], [
    { key: "invoice_number", label: "Invoice No" },
    { key: "date", label: "Date", value: (r) => ddmmyyyy(r.date) },
    { key: "customer_name", label: "Customer" },
    { key: "branch_name", label: "Branch" },
    ...(scope.isSuperAdmin ? [{ key: "shop_name", label: "Shop" }, { key: "shop_gstin", label: "Shop GSTIN" }] : []),
    { key: "hsn_code", label: "HSN" },
    { key: "taxable_value", label: "Taxable value" },
    { key: "cgst_amount", label: "CGST @1.5%" },
    { key: "sgst_amount", label: "SGST @1.5%" },
    { key: "total_gst", label: "Total GST" },
    { key: "invoice_value", label: "Invoice value" },
    { key: "old_gold_value", label: "Old gold adj." },
    { key: "scheme_adjustment", label: "Scheme adj." },
    { key: "discount_amount", label: "Discount" },
    { key: "net_amount", label: "Net amount" },
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Invoices" value={formatNumber(t.invoice_count)} tone="grey" />
        <StatCard label="Taxable value" value={formatINR(t.taxable_value)} tone="gold" />
        <StatCard label="CGST" value={formatINR(t.cgst_amount)} tone="blue" />
        <StatCard label="SGST" value={formatINR(t.sgst_amount)} tone="blue" />
        <StatCard label="Total GST" value={formatINR(t.total_gst)} tone="green" />
      </div>
      <Card bodyClassName="p-0">
        <Toolbar onCsv={csv} disabled={!items.length}>
          <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
          {scope.controls}
        </Toolbar>
        <Body loading={loading} error={error} reload={reload} hasData={Boolean(data)} empty={!items.length} emptyText="No invoices in this period">
          <Table headers={["Invoice", "Date", "Customer", "Branch", "HSN", "Taxable", "CGST 1.5%", "SGST 1.5%", "GST", "Invoice value", "Net"]}>
            {items.map((r) => (
              <tr key={r.invoice_id} className="border-b border-[#F2EEE8]">
                <td className={`${TD} font-semibold text-[#C58E18] whitespace-nowrap`}>{r.invoice_number}</td>
                <td className={`${TD} whitespace-nowrap`}>{ddmmyyyy(r.date)}</td>
                <td className={TD}>{r.customer_name}</td>
                <td className={TD}>{r.branch_name}{scope.isSuperAdmin && <p className="text-[10px] text-stone-400">{r.shop_name}</p>}</td>
                <td className={TD}>{r.hsn_code}</td>
                <td className={TD}>{formatINR(r.taxable_value)}</td>
                <td className={TD}>{formatINR(r.cgst_amount)}</td>
                <td className={TD}>{formatINR(r.sgst_amount)}</td>
                <td className={TD}>{formatINR(r.total_gst)}</td>
                <td className={TD}>{formatINR(r.invoice_value)}</td>
                <td className={`${TD} font-semibold`}>{formatINR(r.net_amount)}</td>
              </tr>
            ))}
            <tr className={TOTAL_ROW}>
              <td className={TD} colSpan={5}>Total ({t.invoice_count} invoices)</td>
              <td className={TD}>{formatINR(t.taxable_value)}</td>
              <td className={TD}>{formatINR(t.cgst_amount)}</td>
              <td className={TD}>{formatINR(t.sgst_amount)}</td>
              <td className={TD}>{formatINR(t.total_gst)}</td>
              <td className={TD}>{formatINR(t.invoice_value)}</td>
              <td className={TD}>{formatINR(t.net_amount)}</td>
            </tr>
          </Table>
        </Body>
      </Card>
      {(data?.hsn_summary || []).length > 0 && (
        <Card title="HSN summary" bodyClassName="p-0">
          <Table headers={["HSN", "Description", "Rate", "Taxable value", "CGST", "SGST", "Total GST"]}>
            {data.hsn_summary.map((h) => (
              <tr key={h.hsn_code} className="border-b border-[#F2EEE8] last:border-0">
                <td className={`${TD} font-semibold`}>{h.hsn_code}</td>
                <td className={TD}>{h.description}</td>
                <td className={TD}>{h.gst_rate}%</td>
                <td className={TD}>{formatINR(h.taxable_value)}</td>
                <td className={TD}>{formatINR(h.cgst_amount)}</td>
                <td className={TD}>{formatINR(h.sgst_amount)}</td>
                <td className={`${TD} font-semibold`}>{formatINR(h.total_gst)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </div>
  );
}

export function DayBook() {
  const scope = useScopeFilters();
  const [day, setDay] = useState(isoToday());
  const { data, loading, error, reload } = useLoad(() => getDayBook({ ...scope.params, date: day }), [day, ...scope.deps]);
  const s = data?.summary || {};
  const modes = data?.by_mode || [];
  const entries = data?.entries || [];

  const csv = () => downloadCsv(`day-book-${day}`, entries, [
    { key: "time", label: "Time", value: (r) => formatDateTime(r.time) },
    { key: "type", label: "Type", value: (r) => (r.type === "invoice_payment" ? "Invoice receipt" : "Scheme installment") },
    { key: "reference", label: "Reference" },
    { key: "customer_name", label: "Customer" },
    { key: "branch_name", label: "Branch" },
    { key: "payment_mode", label: "Mode", value: (r) => titleCase(r.payment_mode) },
    { key: "reference_no", label: "Txn ref" },
    { key: "amount", label: "Amount" },
  ]);

  return (
    <div className="flex flex-col gap-4">
      <Card bodyClassName="p-0">
        <Toolbar onCsv={csv} disabled={!entries.length}>
          <label className="flex items-center gap-1 text-[11px] text-stone-500">Date <input type="date" className={`${INPUT} w-40`} value={day} max={isoToday()} onChange={(e) => setDay(e.target.value || isoToday())} /></label>
          {scope.controls}
        </Toolbar>
        <Body loading={loading} error={error} reload={reload} hasData={Boolean(data)} empty={false}>
          <div className="p-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="Total receipts" value={formatINR(s.receipts_total)} hint="Cash + UPI + card + bank" tone="green" />
              <StatCard label="Cash in hand" value={formatINR(s.cash_total)} tone="gold" />
              <StatCard label="Invoices raised" value={formatNumber(s.invoice_count)} hint={`Sales ${formatINR(s.sales_total)} · GST ${formatINR(s.gst_total)}`} tone="grey" />
              <StatCard label="Old gold taken in" value={formatWeight(s.old_gold_net_weight)} hint={`${s.old_gold_count || 0} items · ${formatINR(s.old_gold_value)}`} tone="blue" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="Invoice receipts" value={formatINR(s.invoice_receipts)} tone="grey" />
              <StatCard label="Scheme installments" value={formatINR(s.scheme_receipts)} tone="grey" />
              <StatCard label="Scheme redemptions (non-cash)" value={formatINR(s.scheme_redemption_total)} tone="grey" />
              <StatCard label="Balance due on today's bills" value={formatINR(s.balance_due_today)} tone={s.balance_due_today ? "red" : "grey"} />
            </div>
            <div>
              <h3 className="text-[12px] font-bold text-stone-700 mb-2">Collections by payment mode</h3>
              {modes.length === 0 ? (
                <Empty text={`No collections on ${ddmmyyyy(day)}`} />
              ) : (
                <Table headers={["Mode", "Invoices", "Scheme installments", "Total", "Entries"]}>
                  {modes.map((m) => (
                    <tr key={m.payment_mode} className="border-b border-[#F2EEE8]">
                      <td className={`${TD} font-semibold`}>{titleCase(m.payment_mode)}</td>
                      <td className={TD}>{formatINR(m.invoice_amount)}</td>
                      <td className={TD}>{formatINR(m.scheme_amount)}</td>
                      <td className={`${TD} font-semibold`}>{formatINR(m.total)}</td>
                      <td className={TD}>{m.count}</td>
                    </tr>
                  ))}
                  <tr className={TOTAL_ROW}>
                    <td className={TD}>Total</td>
                    <td className={TD}>{formatINR(s.invoice_receipts)}</td>
                    <td className={TD}>{formatINR(s.scheme_receipts)}</td>
                    <td className={TD}>{formatINR((s.invoice_receipts || 0) + (s.scheme_receipts || 0))}</td>
                    <td className={TD}>{modes.reduce((a, m) => a + m.count, 0)}</td>
                  </tr>
                </Table>
              )}
            </div>
            {entries.length > 0 && (
              <div>
                <h3 className="text-[12px] font-bold text-stone-700 mb-2">Entries</h3>
                <Table headers={["Time", "Type", "Reference", "Customer", "Branch", "Mode", "Amount"]}>
                  {entries.map((e, i) => (
                    <tr key={`${e.type}-${e.reference}-${i}`} className="border-b border-[#F2EEE8] last:border-0">
                      <td className={`${TD} whitespace-nowrap`}>{new Date(e.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className={TD}>{e.type === "invoice_payment" ? "Invoice receipt" : "Scheme installment"}</td>
                      <td className={`${TD} font-semibold text-[#C58E18]`}>{e.reference}</td>
                      <td className={TD}>{e.customer_name}</td>
                      <td className={TD}>{e.branch_name}</td>
                      <td className={TD}>{titleCase(e.payment_mode)}</td>
                      <td className={`${TD} font-semibold`}>{formatINR(e.amount)}</td>
                    </tr>
                  ))}
                </Table>
              </div>
            )}
          </div>
        </Body>
      </Card>
    </div>
  );
}

export function OldGoldReport() {
  const scope = useScopeFilters();
  const [from, setFrom] = useState(isoMonthStart());
  const [to, setTo] = useState(isoToday());
  const { data, loading, error, reload } = useLoad(() => getOldGoldReport({ ...scope.params, date_from: from, date_to: to }), [from, to, ...scope.deps]);
  const items = data?.items || [];
  const t = data?.totals || {};

  const csv = () => downloadCsv(`old-gold-${from}-to-${to}`, items, [
    { key: "date", label: "Date", value: (r) => ddmmyyyy(r.date) },
    { key: "invoice_number", label: "Invoice No" },
    { key: "customer_name", label: "Customer" },
    { key: "customer_phone", label: "Phone" },
    { key: "branch_name", label: "Branch" },
    { key: "description", label: "Description" },
    { key: "purity", label: "Purity" },
    { key: "gross_weight", label: "Gross wt (g)" },
    { key: "deduction_percent", label: "Deduction %" },
    { key: "net_weight", label: "Net wt (g)" },
    { key: "rate", label: "Rate per gram" },
    { key: "value", label: "Value" },
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Items taken in" value={formatNumber(t.count)} tone="grey" />
        <StatCard label="Gross weight" value={formatWeight(t.gross_weight)} tone="blue" />
        <StatCard label="Net weight" value={formatWeight(t.net_weight)} tone="gold" />
        <StatCard label="Value adjusted" value={formatINR(t.value)} tone="green" />
      </div>
      {(data?.by_purity || []).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.by_purity.map((p) => (
            <span key={p.purity} className="px-3 py-1.5 rounded-full bg-white border border-[#EDE8DF] text-[11px] text-stone-600">
              <b className="text-stone-800">{p.purity}</b> · net {formatWeight(p.net_weight)} · {formatINR(p.value)}
            </span>
          ))}
        </div>
      )}
      <Card bodyClassName="p-0">
        <Toolbar onCsv={csv} disabled={!items.length}>
          <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
          {scope.controls}
        </Toolbar>
        <Body loading={loading} error={error} reload={reload} hasData={Boolean(data)} empty={!items.length} emptyText="No old gold exchanged in this period">
          <Table headers={["Date", "Invoice", "Customer", "Branch", "Item", "Purity", "Gross wt", "Deduction", "Net wt", "Rate", "Value"]}>
            {items.map((r) => (
              <tr key={r.id} className="border-b border-[#F2EEE8]">
                <td className={`${TD} whitespace-nowrap`}>{ddmmyyyy(r.date)}</td>
                <td className={`${TD} font-semibold text-[#C58E18] whitespace-nowrap`}>{r.invoice_number}</td>
                <td className={TD}>{r.customer_name}</td>
                <td className={TD}>{r.branch_name}</td>
                <td className={TD}>{r.description || "-"}</td>
                <td className={TD}>{r.purity}</td>
                <td className={TD}>{formatWeight(r.gross_weight)}</td>
                <td className={TD}>{r.deduction_percent}%</td>
                <td className={TD}>{formatWeight(r.net_weight)}</td>
                <td className={TD}>{formatINR(r.rate)}</td>
                <td className={`${TD} font-semibold`}>{formatINR(r.value)}</td>
              </tr>
            ))}
            <tr className={TOTAL_ROW}>
              <td className={TD} colSpan={6}>Total ({t.count} items)</td>
              <td className={TD}>{formatWeight(t.gross_weight)}</td>
              <td className={TD} />
              <td className={TD}>{formatWeight(t.net_weight)}</td>
              <td className={TD} />
              <td className={TD}>{formatINR(t.value)}</td>
            </tr>
          </Table>
        </Body>
      </Card>
    </div>
  );
}

export function StockValuation() {
  const scope = useScopeFilters();
  const { data, loading, error, reload } = useLoad(() => getStockValuation(scope.params), scope.deps);
  const branches = data?.branches || [];
  const purities = data?.by_purity || [];
  const t = data?.totals || {};

  const csv = () => downloadCsv(`stock-valuation-${isoToday()}`, data?.items || [], [
    ...(scope.isSuperAdmin ? [{ key: "shop_name", label: "Shop" }] : []),
    { key: "branch_name", label: "Branch" },
    { key: "product_name", label: "Product" },
    { key: "sku", label: "SKU" },
    { key: "purity_label", label: "Purity" },
    { key: "quantity", label: "Qty" },
    { key: "total_weight", label: "Weight (g)" },
    { key: "rate_per_gram", label: "Rate per gram" },
    { key: "metal_value", label: "Metal value" },
    { key: "unit_price", label: "Price per piece" },
    { key: "stock_value", label: "Stock value (qty x live price)" },
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Stock value (live price)" value={formatINR(t.value)} tone="gold" />
        <StatCard label="Metal value" value={formatINR(t.metal_value)} tone="green" />
        <StatCard label="Pieces" value={formatNumber(t.quantity)} tone="grey" />
        <StatCard label="Weight" value={formatWeight(t.weight)} tone="blue" />
      </div>
      <Card bodyClassName="p-0">
        <Toolbar onCsv={csv} disabled={!branches.length}>
          {scope.controls}
          {data?.as_of && <span className="text-[11px] text-stone-400">Valued at today's rate · {formatDateTime(data.as_of)}</span>}
        </Toolbar>
        <Body loading={loading} error={error} reload={reload} hasData={Boolean(data)} empty={!branches.length} emptyText="No stock to value">
          <div className="p-5 flex flex-col gap-4">
            <div>
              <h3 className="text-[12px] font-bold text-stone-700 mb-2">By purity</h3>
              <Table headers={["Purity", "Rate / g", "Pieces", "Grams", "Value"]}>
                {purities.map((p) => (
                  <tr key={p.purity} className="border-b border-[#F2EEE8]">
                    <td className={`${TD} font-semibold`}>{p.purity}</td>
                    <td className={TD}>{p.rate_per_gram ? formatINR(p.rate_per_gram) : "-"}</td>
                    <td className={TD}>{formatNumber(p.quantity)}</td>
                    <td className={TD}>{formatWeight(p.grams)}</td>
                    <td className={`${TD} font-semibold`}>{formatINR(p.value)}</td>
                  </tr>
                ))}
              </Table>
            </div>
            <div>
              <h3 className="text-[12px] font-bold text-stone-700 mb-2">By branch</h3>
              <Table headers={[...(scope.isSuperAdmin ? ["Shop"] : []), "Branch", "Lines", "Pieces", "Grams by purity", "Total grams", "Metal value", "Stock value"]}>
                {branches.map((b) => (
                  <tr key={b.branch_id} className="border-b border-[#F2EEE8]">
                    {scope.isSuperAdmin && <td className={TD}>{b.shop_name}</td>}
                    <td className={`${TD} font-semibold`}>{b.branch_name}</td>
                    <td className={TD}>{b.items}</td>
                    <td className={TD}>{formatNumber(b.quantity)}</td>
                    <td className={`${TD} text-[11px]`}>{(b.by_purity || []).map((p) => `${p.purity}: ${formatWeight(p.grams)}`).join(" · ")}</td>
                    <td className={TD}>{formatWeight(b.weight)}</td>
                    <td className={TD}>{formatINR(b.metal_value)}</td>
                    <td className={`${TD} font-semibold text-[#C58E18]`}>{formatINR(b.value)}</td>
                  </tr>
                ))}
                <tr className={TOTAL_ROW}>
                  <td className={TD} colSpan={scope.isSuperAdmin ? 3 : 2}>Total</td>
                  <td className={TD}>{formatNumber(t.quantity)}</td>
                  <td className={TD} />
                  <td className={TD}>{formatWeight(t.weight)}</td>
                  <td className={TD}>{formatINR(t.metal_value)}</td>
                  <td className={TD}>{formatINR(t.value)}</td>
                </tr>
              </Table>
            </div>
          </div>
        </Body>
      </Card>
    </div>
  );
}
