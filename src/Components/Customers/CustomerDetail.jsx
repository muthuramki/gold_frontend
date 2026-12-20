import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Pencil } from "lucide-react"
import { getCustomerHistory } from "../../services/customers"
import { useLoad } from "../../hooks/useLoad"
import { formatDate, formatDateTime, formatGrams, formatINR, titleCase } from "../../utils/format"
import { TD } from "../common/styles"
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, StatCard, StatusBadge, Table } from "../common/ui"

function Info({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">{label}</p>
      <p className="text-[13px] font-semibold text-stone-800 mt-0.5 break-words">{value || "-"}</p>
    </div>
  )
}

const TABS = [
  { key: "invoices", label: "Purchases" },
  { key: "schemes", label: "Schemes" },
  { key: "bookings", label: "Bookings" },
]

export default function CustomerDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [tab, setTab] = useState("invoices")
  const { data, loading, error, reload } = useLoad(() => getCustomerHistory(id), [id])

  if (loading && !data) return <Loading text="Loading customer..." />
  if (error) return <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div>
  if (!data) return <Empty text="Customer not found" />

  const c = data.customer || {}
  const s = data.summary || {}
  const invoices = data.invoices || []
  const enrollments = data.enrollments || []
  const bookings = data.bookings || []
  const counts = { invoices: invoices.length, schemes: enrollments.length, bookings: bookings.length }
  const address = [c.address, c.city, c.state, c.pincode].filter(Boolean).join(", ")

  return (
    <div className="flex flex-col gap-4 px-1">
      <PageHeader
        title={c.name || "Customer"}
        subtitle={[c.customer_code, c.branch_name].filter(Boolean).join(" · ")}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/customers")}><ArrowLeft size={14} /> Customers</Button>
            <Button onClick={() => navigate(`/customers/${id}/edit`)}><Pencil size={14} /> Edit</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Total purchase" value={formatINR(s.total_purchase)} hint={`${s.invoice_count || 0} invoices`} tone="gold" />
        <StatCard label="Balance due" value={formatINR(s.balance_due)} tone={s.balance_due ? "red" : "grey"} />
        <StatCard label="Active schemes" value={s.active_schemes || 0} hint={`Paid ${formatINR(s.scheme_paid)}`} tone="blue" />
        <StatCard label="Scheme gold" value={formatGrams(s.scheme_gold_grams)} tone="green" />
        <StatCard label="Open bookings" value={s.open_bookings || 0} tone="grey" />
      </div>

      <Card title="Profile" actions={<StatusBadge status={c.status} />}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Info label="Phone" value={c.phone} />
          <Info label="Email" value={c.email} />
          <Info label="Gender" value={c.gender ? titleCase(c.gender) : null} />
          <Info label="Date of birth" value={c.dob ? formatDate(c.dob) : null} />
          <Info label="Primary branch" value={c.branch_name} />
          <Info label="Customer since" value={formatDate(c.joined_at)} />
          <Info label="Mobile app" value={c.has_app_login ? "Registered" : "Not registered"} />
          <div className="col-span-2 md:col-span-4"><Info label="Address" value={address} /></div>
        </div>
      </Card>

      <Card bodyClassName="p-0">
        <div className="flex gap-2 px-5 py-3 border-b border-[#EFEAE0]">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${tab === t.key ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
            >
              {t.label} ({counts[t.key]})
            </button>
          ))}
        </div>

        {tab === "invoices" && (invoices.length === 0 ? <Empty text="No purchases yet" /> : (
          <Table headers={["Invoice", "Date", "Branch", "Total", "Paid", "Balance", "Status"]}>
            {invoices.map((i) => (
              <tr key={i.invoice_id} onClick={() => navigate(`/billing/invoices/${i.invoice_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{i.invoice_number}</td>
                <td className={TD}>{formatDateTime(i.date)}</td>
                <td className={TD}>{i.branch_name}</td>
                <td className={`${TD} font-semibold`}>{formatINR(i.total_amount)}</td>
                <td className={TD}>{formatINR(i.paid_amount)}</td>
                <td className={`${TD} ${i.balance_amount > 0 ? "text-red-600 font-semibold" : ""}`}>{formatINR(i.balance_amount)}</td>
                <td className={TD}><StatusBadge status={i.payment_status} /></td>
              </tr>
            ))}
          </Table>
        ))}

        {tab === "schemes" && (enrollments.length === 0 ? <Empty text="Not enrolled in any scheme" /> : (
          <Table headers={["Enrolment", "Scheme", "Monthly", "Installments", "Paid", "Gold", "Next due", "Status"]}>
            {enrollments.map((e) => (
              <tr key={e.enrollment_id} onClick={() => navigate(`/enrollments/${e.enrollment_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{e.enrollment_number}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{e.scheme_name}</p>
                  <p className="text-[11px] text-stone-400">{titleCase(e.scheme_type)} · {e.branch_name}</p>
                </td>
                <td className={TD}>{formatINR(e.monthly_amount)}</td>
                <td className={TD}>{e.installments_paid} / {e.installments_total || "-"}</td>
                <td className={`${TD} font-semibold`}>{formatINR(e.total_paid_amount)}</td>
                <td className={TD}>{formatGrams(e.total_gold_grams)}</td>
                <td className={TD}>{e.next_due_date ? formatDate(e.next_due_date) : "-"}</td>
                <td className={TD}><StatusBadge status={e.status} /></td>
              </tr>
            ))}
          </Table>
        ))}

        {tab === "bookings" && (bookings.length === 0 ? <Empty text="No bookings from the app" /> : (
          <Table headers={["Booking", "Date", "Branch", "Items", "Estimated", "Status"]}>
            {bookings.map((b) => (
              <tr key={b.booking_id} className="border-b border-[#F2EEE8] last:border-0">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{b.booking_number}</td>
                <td className={TD}>{formatDateTime(b.date)}</td>
                <td className={TD}>{b.branch_name}</td>
                <td className={TD}>{b.item_count}</td>
                <td className={`${TD} font-semibold`}>{formatINR(b.estimated_total)}</td>
                <td className={TD}><StatusBadge status={b.status} /></td>
              </tr>
            ))}
          </Table>
        ))}
      </Card>
    </div>
  )
}
