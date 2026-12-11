import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getMyScheme } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { Button, Card, ErrorBox, Loading, PageHeader } from "../../Components/common/ui";
import { EnrollmentOverview, InstallmentSchedule, MaturityBlock, Passbook } from "../../Components/schemes/SchemeBlocks";

export default function MySchemeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: e, loading, error, reload } = useLoad(() => getMyScheme(id), [id]);
  const payTo = e?.pay_to;

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title={e?.scheme_name || "Scheme"}
        subtitle={e?.enrollment_number}
        actions={<Button variant="outline" onClick={() => navigate("/customer/schemes")}><ArrowLeft size={14} /> My schemes</Button>}
      />
      {loading && !e ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : e ? (
        <div className="grid xl:grid-cols-[1fr_320px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <EnrollmentOverview e={e} />
            <Passbook entries={e.passbook} />
            <InstallmentSchedule installments={e.installments} />
          </div>
          <div className="flex flex-col gap-4">
            <MaturityBlock maturity={e.maturity} />
            {payTo && (
              <Card title="Pay your installment">
                <p className="text-[12px] text-stone-600">
                  Pay at <strong>{typeof payTo.branch === "object" ? payTo.branch?.name : payTo.branch}</strong>
                  {payTo.shop ? ` (${typeof payTo.shop === "object" ? payTo.shop?.name : payTo.shop})` : ""}
                  {payTo.phone ? `, phone ${payTo.phone}` : ""}. UPI payments made from the mobile app appear here once the shop approves them.
                </p>
              </Card>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
