import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { getMyOrder } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { Button, ErrorBox, Loading, PageHeader } from "../../Components/common/ui";
import InvoiceDocument from "../../Components/billing/InvoiceDocument";

export default function MyOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: invoice, loading, error, reload } = useLoad(() => getMyOrder(id), [id]);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <div className="print:hidden">
        <PageHeader
          title={invoice ? `Invoice ${invoice.invoice_number}` : "Invoice"}
          actions={
            <>
              <Button variant="outline" onClick={() => navigate("/customer/orders")}><ArrowLeft size={14} /> My purchases</Button>
              <Button onClick={() => window.print()} disabled={!invoice}><Printer size={14} /> Print</Button>
            </>
          }
        />
      </div>
      {loading && !invoice ? <Loading /> : error ? <ErrorBox message={error} onRetry={reload} /> : invoice ? <InvoiceDocument invoice={invoice} /> : null}
    </div>
  );
}
