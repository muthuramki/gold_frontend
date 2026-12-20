import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Copy, ExternalLink, Mail, MessageCircle, MessageSquare, QrCode, RefreshCw, XCircle } from "lucide-react";
import { cancelPaymentLink, createPaymentLink, refreshPaymentLink, resendPaymentLink } from "../../services/billing";
import { apiError, formatDateTime, formatINR } from "../../utils/format";
import { INPUT } from "../common/styles";
import { Button, Card, ErrorBox, Field, StatusBadge } from "../common/ui";

const POLL_MS = 5000;
const STATUS_TONE = { paid: "paid", created: "pending", cancelled: "cancelled", expired: "cancelled" };
const STATUS_LABEL = { paid: "Paid", created: "Waiting", cancelled: "Cancelled", expired: "Expired" };

function whatsappUrl(phone, text) {
  const digits = String(phone || "").replace(/\D/g, "");
  const to = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/**
 * Collect (part of) an invoice balance through a Razorpay Payment Link:
 * QR on screen for the customer at the counter, or SMS / email / WhatsApp for a remote customer.
 * While a link is open the card asks the server every few seconds whether it has been paid.
 */
export default function RazorpayCollect({ invoice, onInvoice, autoAmount, onAutoDone }) {
  const links = invoice.payment_links || [];
  const active = links.find((l) => l.status === "created");
  const history = links.filter((l) => l !== active);
  const balance = Number(invoice.balance_amount || 0);
  const customer = invoice.customer || {};

  const [amount, setAmount] = useState(String(autoAmount || balance || ""));
  const [sendSms, setSendSms] = useState(true);
  const [sendEmail, setSendEmail] = useState(Boolean(customer.email));
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [justPaid, setJustPaid] = useState(null);
  const autoStarted = useRef(false);

  const applyRefresh = (res, link) => {
    if (res?.invoice) onInvoice(res.invoice);
    if (res?.link?.status === "paid") setJustPaid(res.link);
    else if (res?.link && res.link.status !== "created") setInfo(`Link ${res.link.status}.`);
    return res?.link || link;
  };

  async function generate(value) {
    const amt = Number(value);
    if (!(amt >= 1) || amt > balance) return setError(`Enter an amount between ₹1 and ${formatINR(balance)}`);
    setBusy("create");
    setError("");
    setInfo("");
    setJustPaid(null);
    try {
      const link = await createPaymentLink(invoice.invoice_id, { amount: amt, send_sms: sendSms, send_email: sendEmail });
      onInvoice({ ...invoice, payment_links: [link, ...links.filter((l) => l.id !== link.id).map((l) => (l.status === "created" ? { ...l, status: "cancelled" } : l))] });
      const sent = [sendSms && customer.phone && "SMS", sendEmail && customer.email && "email"].filter(Boolean);
      setInfo(sent.length ? `Link also sent to the customer by ${sent.join(" and ")}.` : "");
    } catch (err) {
      setError(apiError(err, "Could not create the payment link"));
    } finally {
      setBusy("");
    }
  }

  // POS chose "Razorpay QR / link" for part of the bill: open it straight away
  useEffect(() => {
    if (!autoAmount || autoStarted.current) return;
    autoStarted.current = true;
    if (!active) Promise.resolve().then(() => generate(autoAmount));
    onAutoDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAmount]);

  // poll while a link is open
  useEffect(() => {
    if (!active) return undefined;
    let alive = true;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const res = await refreshPaymentLink(invoice.invoice_id, active.id);
        if (alive) applyRefresh(res, active);
      } catch {
        // keep polling; a manual "Check status" shows errors
      }
    }, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, invoice.invoice_id]);

  async function act(kind, fn) {
    setBusy(kind);
    setError("");
    setInfo("");
    try {
      await fn();
    } catch (err) {
      setError(apiError(err, "Something went wrong"));
    } finally {
      setBusy("");
    }
  }

  const checkNow = () => act("refresh", async () => {
    const res = await refreshPaymentLink(invoice.invoice_id, active.id);
    const link = applyRefresh(res, active);
    if (link.status === "created") setInfo("Not paid yet. Waiting for the customer…");
  });
  const cancel = () => act("cancel", async () => {
    const link = await cancelPaymentLink(invoice.invoice_id, active.id);
    onInvoice({ ...invoice, payment_links: links.map((l) => (l.id === link.id ? link : l)) });
  });
  const resend = (medium) => act(medium, async () => {
    await resendPaymentLink(invoice.invoice_id, active.id, medium);
    setInfo(`Link sent again by ${medium === "sms" ? "SMS" : "email"}.`);
  });
  const copy = () => navigator.clipboard?.writeText(active.short_url).then(() => setInfo("Link copied."));

  const shareText = active
    ? `Hi ${customer.name || ""}, please pay ${formatINR(active.amount)} for invoice ${invoice.invoice_number}${invoice.shop?.name ? ` at ${invoice.shop.name}` : ""}: ${active.short_url}`
    : "";

  if (balance <= 0 && !active && !justPaid && history.length === 0) return null;

  return (
    <Card title={<span className="flex items-center gap-2"><QrCode size={14} /> Collect via Razorpay (QR / link)</span>} className="print:hidden">
      <div className="flex flex-col gap-3">
        {justPaid && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-[13px] text-emerald-800 flex gap-2 items-start">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>
              <strong>{formatINR(justPaid.amount)} received</strong>
              {justPaid.payment_method ? ` by ${justPaid.payment_method.toUpperCase()}` : ""}. The invoice is updated
              {balance > 0 ? `; balance ${formatINR(balance)}.` : " and fully paid."}
            </span>
          </div>
        )}

        {active ? (
          <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center">
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-white border-2 border-[#F0D9A0] rounded-2xl">
                <QRCodeSVG value={active.short_url} size={196} level="M" />
              </div>
              <p className="text-[11px] text-stone-500">Customer scans with any UPI app</p>
            </div>
            <div className="flex flex-col gap-3 min-w-0">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">Amount</p>
                <p className="text-2xl font-black text-[#C58E18]">{formatINR(active.amount)}</p>
              </div>
              <div className="flex items-center gap-2 text-[12px] text-amber-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> Waiting for payment… updates automatically
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <a href={active.short_url} target="_blank" rel="noreferrer" className="text-[12px] font-mono text-blue-700 truncate hover:underline flex items-center gap-1">
                  {active.short_url} <ExternalLink size={12} />
                </a>
                <button type="button" onClick={copy} className="p-1 text-stone-500 hover:text-[#C58E18]" aria-label="Copy link"><Copy size={14} /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {customer.phone && (
                  <a href={whatsappUrl(customer.phone, shareText)} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-extrabold rounded-xl bg-[#25D366] hover:bg-[#1eb457] text-white shadow-sm">
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                )}
                {customer.phone && <Button variant="outline" disabled={Boolean(busy)} onClick={() => resend("sms")}><MessageSquare size={14} /> {busy === "sms" ? "Sending..." : "SMS"}</Button>}
                {customer.email && <Button variant="outline" disabled={Boolean(busy)} onClick={() => resend("email")}><Mail size={14} /> {busy === "email" ? "Sending..." : "Email"}</Button>}
                <Button variant="outline" disabled={Boolean(busy)} onClick={checkNow}><RefreshCw size={14} className={busy === "refresh" ? "animate-spin" : ""} /> Check status</Button>
                <Button variant="danger" disabled={Boolean(busy)} onClick={cancel}><XCircle size={14} /> Cancel link</Button>
              </div>
              <p className="text-[10px] text-stone-400">Valid until {formatDateTime(active.expire_at)}. To collect a different amount, cancel this link first.</p>
            </div>
          </div>
        ) : balance > 0 ? (
          <div className="grid md:grid-cols-[1fr_auto] gap-3 items-end">
            <div className="grid sm:grid-cols-3 gap-3 items-end">
              <Field label="Amount (₹)">
                <input className={INPUT} type="number" min="1" step="0.01" max={balance} value={amount} onChange={(e) => setAmount(e.target.value)} />
              </Field>
              <label className="flex items-center gap-2 text-[12px] text-stone-600 h-9">
                <input type="checkbox" checked={sendSms} disabled={!customer.phone} onChange={(e) => setSendSms(e.target.checked)} />
                SMS {customer.phone ? `to ${customer.phone}` : "(no phone)"}
              </label>
              <label className="flex items-center gap-2 text-[12px] text-stone-600 h-9">
                <input type="checkbox" checked={sendEmail} disabled={!customer.email} onChange={(e) => setSendEmail(e.target.checked)} />
                Email {customer.email ? "" : "(no email)"}
              </label>
            </div>
            <Button onClick={() => generate(amount)} disabled={busy === "create"}><QrCode size={14} /> {busy === "create" ? "Creating..." : "Generate QR / link"}</Button>
            <p className="md:col-span-2 text-[11px] text-stone-400">
              Customer at the counter: show the QR. Customer elsewhere: the link goes by SMS / email, or share it on WhatsApp. The invoice updates by itself once paid.
            </p>
          </div>
        ) : null}

        {info && <p className="text-[12px] text-stone-600">{info}</p>}
        <ErrorBox message={error} />

        {history.length > 0 && (
          <div className="border-t border-[#F2EDE4] pt-2">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 mb-1">Previous links</p>
            {history.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-2 text-[12px] py-1">
                <span className="text-stone-600">{formatINR(l.amount)} · {formatDateTime(l.paid_at || l.created_at)}{l.payment_id ? ` · ${l.payment_id}` : ""}</span>
                <StatusBadge status={STATUS_TONE[l.status]} label={STATUS_LABEL[l.status] || l.status} />
              </div>
            ))}
            {history.filter((l) => l.remarks).map((l) => (
              <p key={`r${l.id}`} className="text-[11px] text-red-600">Needs review: {l.remarks.replace(/^NEEDS_REVIEW:\s*/, "")}</p>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
