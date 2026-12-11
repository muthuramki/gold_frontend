import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { adjustProductStock, getProduct } from "../../services/products";
import { getBranches } from "../../services/branches";
import { useLoad } from "../../hooks/useLoad";
import { apiError, assetUrl, formatGrams, formatINR, makingLabel, titleCase } from "../../utils/format";
import { INPUT, TD } from "../common/styles";
import { Button, Card, Empty, ErrorBox, Field, Loading, PageHeader, Table } from "../common/ui";

function StockForm({ productId, branchOptions, onDone }) {
  const [form, setForm] = useState({ branch_id: branchOptions[0]?.id ?? "", direction: "in", qty: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const qty = Math.abs(parseInt(form.qty, 10) || 0);
    if (!form.branch_id) return setError("Select a branch");
    if (!qty) return setError("Enter a quantity");
    try {
      setSaving(true);
      setError("");
      await adjustProductStock(productId, {
        branch_id: Number(form.branch_id),
        quantity_change: form.direction === "in" ? qty : -qty,
        notes: form.notes || null,
      });
      setForm((f) => ({ ...f, qty: "", notes: "" }));
      onDone();
    } catch (err) {
      setError(apiError(err, "Unable to adjust stock"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Adjust stock">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="Branch">
          <select className={INPUT} value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
            <option value="">Select branch</option>
            {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <select className={INPUT} value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value })}>
              <option value="in">Stock received (+)</option>
              <option value="out">Damage / correction (-)</option>
            </select>
          </Field>
          <Field label="Quantity">
            <input className={INPUT} type="number" min="1" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
          </Field>
        </div>
        <Field label="Notes">
          <input className={INPUT} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. received from workshop" />
        </Field>
        <ErrorBox message={error} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Update stock"}</Button>
      </form>
    </Card>
  );
}

function PriceRow({ label, value, strong }) {
  return (
    <div className={`flex justify-between text-[12px] ${strong ? "font-bold text-stone-900 border-t border-[#F2EDE4] pt-1.5" : "text-stone-600"}`}>
      <span>{label}</span>
      <span>{formatINR(value)}</span>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error, reload } = useLoad(() => getProduct(id), [id]);
  const [branches, setBranches] = useState([]);

  // Branch list for the stock form; branch-locked users fall back to the branches in the stock table.
  useEffect(() => {
    let alive = true;
    getBranches({ page: 1, page_size: 100 })
      .then((res) => alive && setBranches((res?.items || []).map((b) => ({ id: b.id, name: b.branch_name }))))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const branchOptions = useMemo(() => {
    const map = new Map(branches.map((b) => [b.id, b]));
    (p?.stock || []).forEach((s) => !map.has(s.branch_id) && map.set(s.branch_id, { id: s.branch_id, name: s.branch_name }));
    return [...map.values()];
  }, [branches, p]);

  const price = p?.price || {};
  const totalStock = (p?.stock || []).reduce((sum, s) => sum + Number(s.quantity || 0), 0);

  return (
    <div className="px-4 py-5 flex flex-col gap-4 max-w-6xl mx-auto w-full">
      <PageHeader
        title={p?.product_name || "Product"}
        subtitle={p ? `${p.sku_code || "-"} · ${titleCase(p.category)} · ${price.purity_label || ""}` : ""}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/products")}><ArrowLeft size={14} /> Products</Button>
            {p && <Button onClick={() => navigate(`/products/${id}/edit`)}><Pencil size={14} /> Edit</Button>}
          </>
        }
      />
      {loading && !p ? (
        <Loading text="Loading product..." />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : p ? (
        <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <Card bodyClassName="p-5 grid md:grid-cols-[220px_1fr] gap-5">
              <div className="h-52 rounded-xl bg-[#F5ECD8] overflow-hidden flex items-center justify-center">
                {p.image_url ? <img src={assetUrl(p.image_url)} alt={p.product_name} className="w-full h-full object-cover" /> : <span className="text-4xl">💍</span>}
              </div>
              <div className="grid grid-cols-2 gap-3 text-[12px] content-start">
                <Info label="Purity" value={price.purity_label} />
                <Info label="Net weight" value={formatGrams(p.weight)} />
                <Info label="Wastage / VA" value={`${Number(p.wastage_percent || 0)}%`} />
                <Info label="Making" value={makingLabel(p.making_charge_percent)} />
                <Info label="HUID" value={p.huid || "-"} />
                <Info label="Barcode" value={p.barcode || "-"} />
                <Info label="Total stock" value={totalStock} />
                <Info label="Today's rate" value={`${formatINR(price.rate_per_gram)}/g`} />
                {p.description && <p className="col-span-2 text-stone-600">{p.description}</p>}
              </div>
            </Card>
            <Card title="Stock by branch" bodyClassName="p-0">
              {(p.stock || []).length === 0 ? (
                <Empty text="No stock recorded at any branch" />
              ) : (
                <Table headers={["Branch", "Quantity"]}>
                  {p.stock.map((s) => (
                    <tr key={s.branch_id} className="border-b border-[#F2EEE8] last:border-0">
                      <td className={TD}>{s.branch_name}</td>
                      <td className={`${TD} font-semibold ${Number(s.quantity) > 0 ? "text-emerald-700" : "text-red-600"}`}>{s.quantity}</td>
                    </tr>
                  ))}
                </Table>
              )}
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Card title="Price at today's rate" bodyClassName="p-5 flex flex-col gap-1.5">
              <PriceRow label={`Metal (${formatGrams(price.weight_grams)} @ ${formatINR(price.rate_per_gram)})`} value={price.metal_value} />
              <PriceRow label={`Wastage / VA (${price.wastage_percent}%)`} value={price.wastage_amount} />
              <PriceRow label="Making charge" value={price.making_charge_amount} />
              <PriceRow label="CGST 1.5%" value={price.cgst_amount} />
              <PriceRow label="SGST 1.5%" value={price.sgst_amount} />
              <PriceRow label="Total" value={price.total} strong />
            </Card>
            <StockForm productId={p.product_id} branchOptions={branchOptions} onDone={reload} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-stone-400">{label}</p>
      <p className="font-semibold text-stone-800">{value ?? "-"}</p>
    </div>
  );
}
