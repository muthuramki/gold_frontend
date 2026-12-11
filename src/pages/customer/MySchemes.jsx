import { useNavigate } from "react-router-dom";
import { getMySchemes } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { formatDate, formatGrams, formatINR, formatNumber } from "../../utils/format";
import { TD } from "../../Components/common/styles";
import { Card, Empty, ErrorBox, Loading, PageHeader, StatCard, StatusBadge, Table } from "../../Components/common/ui";

export default function MySchemes() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(() => getMySchemes(), []);
  const items = data?.items || [];
  const summary = data?.summary || {};

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My schemes" subtitle="Your gold savings plans and passbooks" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard label="Active" value={formatNumber(summary.active)} tone="blue" />
        <StatCard label="Total saved" value={formatINR(summary.total_saved)} />
        <StatCard label="Gold accumulated" value={formatGrams(summary.total_gold_grams)} tone="green" />
      </div>
      <Card bodyClassName="p-0">
        {loading && !data ? (
          <Loading />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="You have not joined a scheme yet. Visit your branch to enroll." />
        ) : (
          <Table headers={["Scheme", "Monthly", "Paid", "Gold", "Next due", "Maturity", "Status"]}>
            {items.map((e) => (
              <tr key={e.enrollment_id} onClick={() => navigate(`/customer/schemes/${e.enrollment_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{e.scheme_name}</p>
                  <p className="text-[10px] text-stone-400">{e.enrollment_number}</p>
                </td>
                <td className={TD}>{formatINR(e.monthly_amount)}</td>
                <td className={TD}>
                  <p>{formatINR(e.total_paid_amount)}</p>
                  <p className="text-[10px] text-stone-400">{e.installments_paid}/{e.installments_total} inst.</p>
                </td>
                <td className={TD}>{formatGrams(e.total_gold_grams)}</td>
                <td className={TD}>{formatDate(e.next_due_date)}</td>
                <td className={TD}>{formatDate(e.maturity_date)}</td>
                <td className={TD}><StatusBadge status={e.is_overdue ? "overdue" : e.status} label={e.is_overdue ? "Overdue" : undefined} /></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
