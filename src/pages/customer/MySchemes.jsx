import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMySchemes, getOpenSchemes, joinScheme } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatDate, formatGrams, formatINR, formatNumber, titleCase } from "../../utils/format";
import { TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, Modal, PageHeader, StatCard, StatusBadge, Table } from "../../Components/common/ui";

const TABS = [
  { key: "mine", label: "My schemes" },
  { key: "browse", label: "Join a scheme" },
];

function MySchemeTable({ data, loading, error, reload }) {
  const navigate = useNavigate();
  const items = data?.items || [];
  return (
    <Card bodyClassName="p-0">
      {loading && !data ? (
        <Loading />
      ) : error ? (
        <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
      ) : items.length === 0 ? (
        <Empty text="You have not joined a scheme yet. Open 'Join a scheme' to start saving." />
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
  );
}

function BrowseSchemes({ onJoined }) {
  const { data: schemes, loading, error, reload } = useLoad(() => getOpenSchemes(), []);
  const [confirming, setConfirming] = useState(null);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  const join = async () => {
    try {
      setJoining(true);
      setJoinError("");
      const res = await joinScheme(confirming.scheme_id);
      setConfirming(null);
      onJoined(res?.data?.enrollment_id);
    } catch (err) {
      setJoinError(apiError(err, "Could not join the scheme"));
    } finally {
      setJoining(false);
    }
  };

  if (loading && !schemes) return <Loading text="Loading schemes..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!schemes?.length) return <Card><Empty text="Your shop has no open savings schemes right now" /></Card>;

  return (
    <>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {schemes.map((s) => (
          <Card key={s.scheme_id} bodyClassName="p-5 flex flex-col gap-3">
            <div className="flex justify-between gap-2">
              <div>
                <p className="text-[15px] font-black text-stone-800">{s.name}</p>
                <p className="text-[11px] text-stone-500">{titleCase(s.scheme_type)} · {titleCase(s.installment_type)}</p>
              </div>
              {s.already_joined && <StatusBadge status="active" label="Joined" />}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              <div><p className="text-[10px] uppercase text-stone-400">Installment</p><p className="font-bold">{formatINR(s.monthly_amount)}</p></div>
              <div><p className="text-[10px] uppercase text-stone-400">Duration</p><p className="font-bold">{s.duration_months} months</p></div>
              <div><p className="text-[10px] uppercase text-stone-400">You pay</p><p className="font-bold">{formatINR(s.total_payable)}</p></div>
              <div><p className="text-[10px] uppercase text-stone-400">Maturity value</p><p className="font-bold text-emerald-700">{formatINR(s.maturity_value)}</p></div>
            </div>
            {(s.bonus_months > 0 || s.maturity_bonus > 0) && (
              <p className="text-[11px] text-emerald-700">
                Bonus: {[s.bonus_months > 0 ? `${s.bonus_months} month${s.bonus_months > 1 ? "s" : ""} free` : "", s.maturity_bonus > 0 ? `${formatINR(s.maturity_bonus)} on maturity` : ""].filter(Boolean).join(" + ")}
              </p>
            )}
            {s.terms && <p className="text-[11px] text-stone-500 line-clamp-3">{s.terms}</p>}
            <Button onClick={() => { setJoinError(""); setConfirming(s); }} disabled={s.already_joined} className="mt-auto">
              {s.already_joined ? "Already joined" : "Join scheme"}
            </Button>
          </Card>
        ))}
      </div>
      <Modal open={Boolean(confirming)} title={`Join ${confirming?.name || "scheme"}`} onClose={() => setConfirming(null)}>
        {confirming && (
          <div className="flex flex-col gap-3 text-[12px] text-stone-600">
            <p>
              You will pay <strong>{formatINR(confirming.monthly_amount)}</strong> every {confirming.installment_type === "monthly" ? "month" : titleCase(confirming.installment_type).toLowerCase()} for {confirming.duration_months} months.
              Maturity value: <strong>{formatINR(confirming.maturity_value)}</strong>.
            </p>
            {confirming.terms && <p className="whitespace-pre-line text-[11px] bg-[#FBFAF7] border border-[#F2EDE4] rounded-xl p-3">{confirming.terms}</p>}
            <p>After joining, pay your first installment at the branch or by UPI from the scheme page.</p>
            <ErrorBox message={joinError} />
            <div className="flex gap-2">
              <Button onClick={join} disabled={joining}>{joining ? "Joining..." : "Confirm & join"}</Button>
              <Button variant="outline" onClick={() => setConfirming(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export default function MySchemes() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("mine");
  const mine = useLoad(() => getMySchemes(), []);
  const summary = mine.data?.summary || {};

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="Savings schemes" subtitle="Your gold savings plans, passbooks and open schemes to join" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard label="Active" value={formatNumber(summary.active)} tone="blue" />
        <StatCard label="Total saved" value={formatINR(summary.total_saved)} />
        <StatCard label="Gold accumulated" value={formatGrams(summary.total_gold_grams)} tone="green" />
      </div>
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${tab === t.key ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "mine" ? (
        <MySchemeTable {...mine} />
      ) : (
        <BrowseSchemes
          onJoined={(enrollmentId) => {
            mine.reload();
            if (enrollmentId) navigate(`/customer/schemes/${enrollmentId}`);
            else setTab("mine");
          }}
        />
      )}
    </div>
  );
}
