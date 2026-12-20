import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { createShop, getShop, updateShop } from "../../services/shops";
import { apiError } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader } from "../../Components/common/ui";

const EMPTY = {
  name: "", legal_name: "", gst_number: "", phone: "", email: "", address: "", city: "", subscription_plan: "",
  admin_first_name: "", admin_last_name: "", admin_email: "", admin_phone: "", admin_password: "",
  create_head_branch: true, head_branch_name: "Head Office", head_branch_code: "HO001",
};

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PHONE_RE = /^[6-9][0-9]{9}$/;

function validate(form, isEdit) {
  if (form.name.trim().length < 2) return "Enter the shop name";
  if (form.gst_number && !GSTIN_RE.test(form.gst_number.trim().toUpperCase())) return "GSTIN looks invalid (15 characters, e.g. 33ABCDE1234F1Z5)";
  if (form.phone && !PHONE_RE.test(form.phone.trim())) return "Shop phone must be a 10-digit mobile number";
  if (!form.admin_first_name.trim()) return "Enter the shop admin's first name";
  if (!/^\S+@\S+\.\S+$/.test(form.admin_email.trim())) return "Enter a valid admin email";
  if (!PHONE_RE.test(form.admin_phone.trim())) return "Admin phone must be a 10-digit mobile number";
  if (!isEdit && form.admin_password.length < 8) return "Admin password must be at least 8 characters";
  if (isEdit && form.admin_password && form.admin_password.length < 8) return "New password must be at least 8 characters";
  return "";
}

export default function ShopForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return undefined;
    let alive = true;
    getShop(id)
      .then((s) => {
        if (!alive || !s) return;
        setForm({
          ...EMPTY,
          name: s.name || "", legal_name: s.legal_name || "", gst_number: s.gst_number || "", phone: s.phone || "",
          email: s.email || "", address: s.address || "", city: s.city || "", subscription_plan: s.subscription_plan || "",
          admin_first_name: s.admin?.first_name || "", admin_last_name: s.admin?.last_name || "",
          admin_email: s.admin?.email || "", admin_phone: s.admin?.phone || "",
        });
      })
      .catch((err) => alive && setError(apiError(err, "Unable to load shop")))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id, isEdit]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const problem = validate(form, isEdit);
    if (problem) { setError(problem); return; }
    setSaving(true);
    setError("");
    const shop = {
      name: form.name.trim(),
      legal_name: form.legal_name.trim() || null,
      gst_number: form.gst_number.trim().toUpperCase() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      subscription_plan: form.subscription_plan.trim() || null,
    };
    const admin = {
      first_name: form.admin_first_name.trim(),
      last_name: form.admin_last_name.trim() || null,
      email: form.admin_email.trim().toLowerCase(),
      phone: form.admin_phone.trim(),
    };
    try {
      if (isEdit) {
        if (form.admin_password) admin.password = form.admin_password;
        await updateShop(id, { ...shop, admin });
        navigate(`/shops/${id}`);
      } else {
        const created = await createShop({
          ...shop,
          admin: { ...admin, password: form.admin_password },
          create_head_branch: form.create_head_branch,
          head_branch_name: form.head_branch_name.trim() || "Head Office",
          head_branch_code: form.head_branch_code.trim() || "HO001",
        });
        navigate(`/shops/${created.shop_id}`);
      }
    } catch (err) {
      setError(apiError(err, "Unable to save shop"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading text="Loading shop..." />;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 max-w-4xl">
      <PageHeader
        title={isEdit ? "Edit shop" : "Add shop"}
        subtitle={isEdit ? "Update shop details and the shop admin's login" : "Creates the shop, its shop-admin login and (optionally) a head branch"}
        actions={<Button variant="outline" onClick={() => navigate(isEdit ? `/shops/${id}` : "/shops")}><ArrowLeft size={14} /> Back</Button>}
      />
      <ErrorBox message={error} />

      <Card title="Shop details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Shop name *"><input className={INPUT} value={form.name} onChange={set("name")} placeholder="e.g. Sri Lakshmi Jewellers" required /></Field>
          <Field label="Legal / registered name"><input className={INPUT} value={form.legal_name} onChange={set("legal_name")} placeholder="As on GST certificate" /></Field>
          <Field label="GSTIN"><input className={`${INPUT} uppercase`} value={form.gst_number} onChange={set("gst_number")} maxLength={15} placeholder="33ABCDE1234F1Z5" /></Field>
          <Field label="Shop phone"><input className={INPUT} value={form.phone} onChange={set("phone")} maxLength={10} placeholder="10-digit mobile" /></Field>
          <Field label="Shop email"><input className={INPUT} type="email" value={form.email} onChange={set("email")} /></Field>
          <Field label="City"><input className={INPUT} value={form.city} onChange={set("city")} /></Field>
          <Field label="Address (printed on invoices)" className="md:col-span-2">
            <textarea className={`${INPUT} h-20 py-2`} value={form.address} onChange={set("address")} />
          </Field>
          <Field label="Subscription plan"><input className={INPUT} value={form.subscription_plan} onChange={set("subscription_plan")} placeholder="e.g. Standard" /></Field>
        </div>
      </Card>

      <Card title="Shop admin login">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="First name *"><input className={INPUT} value={form.admin_first_name} onChange={set("admin_first_name")} required /></Field>
          <Field label="Last name"><input className={INPUT} value={form.admin_last_name} onChange={set("admin_last_name")} /></Field>
          <Field label="Login email *"><input className={INPUT} type="email" value={form.admin_email} onChange={set("admin_email")} required /></Field>
          <Field label="Mobile *"><input className={INPUT} value={form.admin_phone} onChange={set("admin_phone")} maxLength={10} required /></Field>
          <Field label={isEdit ? "New password (leave blank to keep)" : "Password *"}>
            <input className={INPUT} type="password" autoComplete="new-password" value={form.admin_password} onChange={set("admin_password")} minLength={isEdit ? undefined : 8} required={!isEdit} />
          </Field>
        </div>
      </Card>

      {!isEdit && (
        <Card title="Head branch">
          <label className="flex items-center gap-2 text-[12px] text-stone-600 mb-3">
            <input type="checkbox" checked={form.create_head_branch} onChange={set("create_head_branch")} />
            Create a head branch now (customers and stock need at least one branch)
          </label>
          {form.create_head_branch && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Branch name"><input className={INPUT} value={form.head_branch_name} onChange={set("head_branch_name")} /></Field>
              <Field label="Branch code"><input className={INPUT} value={form.head_branch_code} onChange={set("head_branch_code")} /></Field>
            </div>
          )}
        </Card>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(isEdit ? `/shops/${id}` : "/shops")}>Cancel</Button>
        <Button type="submit" disabled={saving}><Save size={14} /> {saving ? "Saving..." : isEdit ? "Save changes" : "Create shop"}</Button>
      </div>
    </form>
  );
}
