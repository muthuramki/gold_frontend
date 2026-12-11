import { formatDate, formatDateTime, formatGrams, formatINR, titleCase } from "../../utils/format";
import { TD } from "../common/styles";
import { Card, Empty, StatCard, StatusBadge, Table } from "../common/ui";

/** Top summary of one enrollment. */
export function EnrollmentOverview({ e }) {
  const progress = e.installments_total ? Math.round((e.installments_paid / e.installments_total) * 100) : 0;
  return (
    <Card bodyClassName="p-5 flex flex-col gap-4">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <p className="text-[11px] text-stone-400">{e.enrollment_number}</p>
          <h2 className="text-lg font-black text-stone-800">{e.scheme_name}</h2>
          <p className="text-[12px] text-stone-500">{titleCase(e.scheme_type)} · {formatINR(e.monthly_amount)} / month</p>
        </div>
        <div className="text-right">
          <StatusBadge status={e.is_overdue ? "overdue" : e.status} label={e.is_overdue ? "Overdue" : undefined} />
          <p className="text-[11px] text-stone-500 mt-1">{formatDate(e.start_date)} → {formatDate(e.maturity_date)}</p>
          {e.next_due_date && <p className="text-[11px] text-stone-700 font-semibold">Next due {formatDate(e.next_due_date)}</p>}
        </div>
      </div>
      <div>
        <div className="flex justify-between text-[11px] text-stone-500 mb-1">
          <span>{e.installments_paid} of {e.installments_total} installments paid</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#F2EDE4] overflow-hidden">
          <div className="h-full bg-[#C8942E]" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Total paid" value={formatINR(e.total_paid_amount)} />
        <StatCard label="Gold accumulated" value={formatGrams(e.total_gold_grams)} tone="green" />
        <StatCard label="Monthly amount" value={formatINR(e.monthly_amount)} tone="grey" />
      </div>
    </Card>
  );
}

export function MaturityBlock({ maturity }) {
  if (!maturity) return null;
  return (
    <Card title="Maturity">
      <div className="flex flex-col gap-1.5 text-[12px]">
        <div className="flex justify-between"><span className="text-stone-500">Total paid</span><span>{formatINR(maturity.total_paid)}</span></div>
        <div className="flex justify-between"><span className="text-stone-500">Bonus</span><span>{formatINR(maturity.bonus)}</span></div>
        <div className="flex justify-between"><span className="text-stone-500">Gold grams</span><span>{formatGrams(maturity.gold_grams)}</span></div>
        <div className="flex justify-between font-bold text-stone-900 border-t border-[#F2EDE4] pt-1.5"><span>Maturity value</span><span>{formatINR(maturity.maturity_amount)}</span></div>
        <div className="mt-1">
          <StatusBadge status={maturity.is_matured ? "completed" : "pending"} label={maturity.is_matured ? "Matured — ready to redeem" : "Not matured yet"} />
        </div>
      </div>
    </Card>
  );
}

export function InstallmentSchedule({ installments = [] }) {
  return (
    <Card title="Installment schedule" bodyClassName="p-0">
      {installments.length === 0 ? (
        <Empty text="No schedule" />
      ) : (
        <Table headers={["#", "Due date", "Amount", "Status"]}>
          {installments.map((i) => (
            <tr key={i.installment_no} className="border-b border-[#F2EEE8] last:border-0">
              <td className={TD}>{i.installment_no}</td>
              <td className={TD}>{formatDate(i.due_date)}</td>
              <td className={TD}>{formatINR(i.amount)}</td>
              <td className={TD}>
                <StatusBadge status={i.status === "paid" ? "paid" : i.is_overdue ? "overdue" : "pending"} label={i.status === "paid" ? "Paid" : i.is_overdue ? "Overdue" : "Pending"} />
              </td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}

export function Passbook({ entries = [] }) {
  return (
    <Card title="Passbook" bodyClassName="p-0">
      {entries.length === 0 ? (
        <Empty text="No payments yet" />
      ) : (
        <Table headers={["Date", "Receipt", "Inst.", "Mode", "Amount", "Gold", "Balance", "Status"]}>
          {entries.map((p) => (
            <tr key={p.transaction_id} className="border-b border-[#F2EEE8] last:border-0">
              <td className={TD}>{formatDateTime(p.paid_on)}</td>
              <td className={TD}>
                <p>{p.receipt_number || "-"}</p>
                {p.reference && <p className="text-[10px] text-stone-400">Ref {p.reference}</p>}
              </td>
              <td className={TD}>{p.installment_no ?? "-"}</td>
              <td className={TD}>{titleCase(p.payment_mode)}</td>
              <td className={`${TD} font-semibold`}>{formatINR(p.amount)}</td>
              <td className={TD}>{Number(p.gold_grams) ? formatGrams(p.gold_grams) : "-"}</td>
              <td className={TD}>{Number(p.balance_grams) ? formatGrams(p.balance_grams) : "-"}</td>
              <td className={TD}><StatusBadge status={p.status} /></td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}
