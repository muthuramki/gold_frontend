import { MapPin, Phone } from "lucide-react";
import { getCustomerBranches } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { Card, Empty, ErrorBox, Loading, PageHeader, StatusBadge } from "../../Components/common/ui";

function mapsUrl(b) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([b.name, b.address, b.city].filter(Boolean).join(", "))}`;
}

export default function Stores() {
  const { data: branches, loading, error, reload } = useLoad(() => getCustomerBranches(), []);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="Store locations" subtitle="Visit any of our branches to buy, pick up bookings or pay scheme installments" />
      {loading && !branches ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (branches || []).length === 0 ? (
        <Card><Empty text="No branches listed yet" /></Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {branches.map((b) => (
            <Card key={b.branch_id} bodyClassName="p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-bold text-stone-800">{b.name}</p>
                {b.is_primary && <StatusBadge status="active" label="Your branch" />}
              </div>
              {(b.address || b.city) && (
                <p className="text-[12px] text-stone-600 flex gap-1.5"><MapPin size={13} className="shrink-0 mt-0.5 text-[#C8942E]" />{[b.address, b.city].filter(Boolean).join(", ")}</p>
              )}
              {b.phone && (
                <a href={`tel:${b.phone}`} className="text-[12px] text-stone-600 flex gap-1.5 hover:text-[#C8942E]"><Phone size={13} className="shrink-0 mt-0.5 text-[#C8942E]" />{b.phone}</a>
              )}
              <a href={mapsUrl(b)} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-[#C8942E] hover:underline mt-1">Get directions →</a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
