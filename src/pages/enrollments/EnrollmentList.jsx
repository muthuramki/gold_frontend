import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Plus, Search } from "lucide-react";
import { getEnrollments } from "../../services/enrollments";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { formatDate, formatGrams, formatINR, formatNumber } from "../../utils/format";
import { isBranchLocked } from "../../utils/staffScope";
import { INPUT, TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Pager, StatCard, StatusBadge, Table } from "../../Components/common/ui";
import EnrollModal from "./EnrollModal";

const STATUSES = ["", "active", "completed", "cancelled"];
const PAGE_SIZE = 20;

export default function EnrollmentList() {
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [searchParams] = useSearchParams();
  // the dashboard links here with ?overdue=1
  const [overdue, setOverdue] = useState(searchParams.get("overdue") === "1");
  const [page, setPage] = useState(1);
  const [showEnroll, setShowEnroll] = useState(false);
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error, reload } = useLoad(
    () => getEnrollments({ search: debounced || undefined, status: status || undefined, overdue_only: overdue || undefined, page, page_size: PAGE_SIZE }),
    [debounced, status, overdue, page],
  );
  const items = data?.items || [];
  const summary = data?.summary || {};

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="Scheme enrollments"
        subtitle="Customer savings schemes, installments and passbooks"
        actions={<Button onClick={() => setShowEnroll(true)}><Plus size={14} /> Enroll customer</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Active" value={formatNumber(summary.active)} tone="blue" />
        <StatCard label="Overdue" value={formatNumber(summary.overdue)} tone="red" />
        <StatCard label="Collected" value={formatINR(summary.total_collected)} />
        <StatCard label="Gold saved" value={formatGrams(summary.total_gold_grams)} tone="green" />
      </div>

      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          <div className="flex flex-wrap items-center gap-2">
            {STATUSES.map((s) => (
              <button
                key={s || "all"}
                type="button"
                onClick={() => { setStatus(s); setPage(1); }}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full capitalize transition ${status === s ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
              >
                {s || "All"}
              </button>
            ))}
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600 ml-2">
              <input type="checkbox" checked={overdue} onChange={(e) => { setOverdue(e.target.checked); setPage(1); }} className="accent-[#C8942E]" />
              Overdue only
            </label>
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Enrollment no, customer, phone" className={`${INPUT} pl-8`} />
          </div>
        </div>

        {loading && !data ? (
          <Loading text="Loading enrollments..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No enrollments found" />
        ) : (
          <Table headers={["Enrollment", "Customer", "Scheme", "Monthly", "Paid", "Gold", "Next due", "Status"]}>
            {items.map((e) => (
              <tr key={e.enrollment_id} onClick={() => navigate(`/enrollments/${e.enrollment_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{e.enrollment_number}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{e.customer_name}</p>
                  <p className="text-[11px] text-stone-400">{e.customer_phone}</p>
                </td>
                <td className={TD}>{e.scheme_name}</td>
                <td className={TD}>{formatINR(e.monthly_amount)}</td>
                <td className={TD}>
                  <p>{formatINR(e.total_paid_amount)}</p>
                  <p className="text-[10px] text-stone-400">{e.installments_paid}/{e.installments_total} inst.</p>
                </td>
                <td className={TD}>{formatGrams(e.total_gold_grams)}</td>
                <td className={TD}>{formatDate(e.next_due_date)}</td>
                <td className={TD}><StatusBadge status={e.is_overdue ? "overdue" : e.status} label={e.is_overdue ? "Overdue" : undefined} /></td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>

      <EnrollModal
        open={showEnroll}
        showBranch={!isBranchLocked(user)}
        onClose={() => setShowEnroll(false)}
        onCreated={(e) => navigate(`/enrollments/${e.enrollment_id}`)}
      />
    </div>
  );
}
