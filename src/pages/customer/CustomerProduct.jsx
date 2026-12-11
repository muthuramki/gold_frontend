import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getCatalogueProduct } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { assetUrl, formatGrams, formatINR, titleCase } from "../../utils/format";
import { Button, Card, ErrorBox, Loading, PageHeader } from "../../Components/common/ui";

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between text-[12px] py-0.5 ${strong ? "font-bold text-stone-900 border-t border-[#F2EDE4] pt-2 mt-1 text-[14px]" : "text-stone-600"}`}>
      <span>{label}</span>
      <span>{formatINR(value)}</span>
    </div>
  );
}

export default function CustomerProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error, reload } = useLoad(() => getCatalogueProduct(id), [id]);
  const b = p?.price_breakdown || {};

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title={p?.name || "Product"}
        subtitle={p ? `${titleCase(p.category)} · ${p.purity}${p.huid ? ` · HUID ${p.huid}` : ""}` : ""}
        actions={<Button variant="outline" onClick={() => navigate("/customer/products")}><ArrowLeft size={14} /> Catalogue</Button>}
      />
      {loading && !p ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : p ? (
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <Card bodyClassName="p-4">
            <div className="h-80 rounded-xl bg-[#F5ECD8] overflow-hidden flex items-center justify-center">
              {p.image_url ? <img src={assetUrl(p.image_url)} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-6xl">💍</span>}
            </div>
            {p.description && <p className="mt-3 text-[12px] text-stone-600">{p.description}</p>}
          </Card>
          <div className="flex flex-col gap-4">
            <Card title="Price breakdown (today)">
              <Row label={`Metal value (${formatGrams(b.weight_grams)} @ ${formatINR(b.rate_per_gram)}/g)`} value={b.metal_value} />
              <Row label={`Wastage / VA (${b.wastage_percent ?? 0}%)`} value={b.wastage_amount} />
              <Row label="Making charges" value={b.making_charge_amount} />
              <Row label="CGST 1.5%" value={b.cgst_amount} />
              <Row label="SGST 1.5%" value={b.sgst_amount} />
              <Row label="Total" value={b.total ?? p.price} strong />
            </Card>
            <Card title="Available at">
              {(p.available_at || []).length === 0 ? (
                <p className="text-[12px] text-stone-400">Currently not in stock at any branch. Please contact the shop to order.</p>
              ) : (
                p.available_at.map((a) => (
                  <div key={a.branch_id} className="flex justify-between text-[12px] py-1">
                    <span>{a.name}</span>
                    <span className="font-semibold text-emerald-700">{a.quantity} available</span>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
