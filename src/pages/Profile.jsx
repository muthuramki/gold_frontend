// My profile for SUPER_ADMIN / SHOP_ADMIN / BRANCH_ADMIN / STAFF.
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, KeyRound, UserRound } from "lucide-react";
import { changePassword, getStaffProfile, updateStaffProfile } from "../services/staffPortal";
import { setUser } from "../store/slices/authSlice";
import { useLoad } from "../hooks/useLoad";
import { apiError, formatDate, formatDateTime, titleCase } from "../utils/format";
import { INPUT } from "../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader, StatusBadge } from "../Components/common/ui";

const PASSWORD_RULES = [
  { label: "8 to 64 characters", test: (v) => v.length >= 8 && v.length <= 64 },
  { label: "Upper and lower case letters", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "At least one number", test: (v) => /\d/.test(v) },
  { label: 'A special character like ! @ # $ % & *', test: (v) => /[!@#$%^&*(),.?":{}|<>]/.test(v) },
  { label: "No spaces", test: (v) => v.length > 0 && !/\s/.test(v) },
];

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-stone-400 text-[10px] uppercase tracking-wider">{label}</dt>
      <dd className="font-semibold text-[12px] text-stone-800 mt-0.5">{children || "-"}</dd>
    </div>
  );
}

function ProfileForm({ profile, onSaved }) {
  const dispatch = useDispatch();
  const authUser = useSelector((s) => s.auth.user);
  const [form, setForm] = useState({ first_name: profile.first_name || "", last_name: profile.last_name || "", phone: profile.phone || "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const set = (key) => (e) => {
    setSaved(false);
    setError("");
    const value = key === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value;
    setForm({ ...form, [key]: value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.first_name.trim()) return setError("First name is required");
    if (form.phone && !/^\d{10}$/.test(form.phone)) return setError("Enter a valid 10 digit mobile number");
    try {
      setSaving(true);
      const updated = await updateStaffProfile({ first_name: form.first_name.trim(), last_name: form.last_name.trim() || null, phone: form.phone || null });
      // keep the header / cached user in sync
      const nextUser = { ...authUser, first_name: updated.first_name, last_name: updated.last_name, phone: updated.phone };
      dispatch(setUser(nextUser));
      localStorage.setItem("user", JSON.stringify(nextUser));
      setSaved(true);
      onSaved(updated);
    } catch (err) {
      setError(apiError(err, "Unable to update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
      <Field label="First name *"><input className={INPUT} value={form.first_name} onChange={set("first_name")} maxLength={100} /></Field>
      <Field label="Last name"><input className={INPUT} value={form.last_name} onChange={set("last_name")} maxLength={100} /></Field>
      <Field label="Mobile number"><input className={INPUT} inputMode="numeric" value={form.phone} onChange={set("phone")} placeholder="10 digit mobile" /></Field>
      <Field label="Email (login id)"><input className={INPUT} value={profile.email || ""} disabled /></Field>
      <div className="md:col-span-2 flex flex-col gap-2">
        <ErrorBox message={error} />
        {saved && <p className="text-[12px] text-emerald-700">Profile updated.</p>}
        <div><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button></div>
      </div>
    </form>
  );
}

function ChangePasswordForm({ userId }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const passed = PASSWORD_RULES.map((r) => r.test(form.next));
  const set = (key) => (e) => {
    setDone(false);
    setError("");
    setForm({ ...form, [key]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.current) return setError("Enter your current password");
    if (!passed.every(Boolean)) return setError("The new password does not meet all the rules below");
    if (form.next !== form.confirm) return setError("New passwords do not match");
    if (form.next === form.current) return setError("New password must be different from the current password");
    try {
      setSaving(true);
      await changePassword(userId, { current_password: form.current, new_password: form.next });
      setForm({ current: "", next: "", confirm: "" });
      setDone(true);
    } catch (err) {
      setError(apiError(err, "Unable to change password"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <Field label="Current password"><input type="password" autoComplete="current-password" className={INPUT} value={form.current} onChange={set("current")} /></Field>
      <Field label="New password"><input type="password" autoComplete="new-password" className={INPUT} value={form.next} onChange={set("next")} /></Field>
      <Field label="Confirm new password"><input type="password" autoComplete="new-password" className={INPUT} value={form.confirm} onChange={set("confirm")} /></Field>
      <ul className="flex flex-col gap-1">
        {PASSWORD_RULES.map((r, i) => (
          <li key={r.label} className={`flex items-center gap-1.5 text-[11px] ${passed[i] ? "text-emerald-700" : "text-stone-400"}`}>
            <Check size={12} className={passed[i] ? "opacity-100" : "opacity-30"} /> {r.label}
          </li>
        ))}
      </ul>
      <ErrorBox message={error} />
      {done && <p className="text-[12px] text-emerald-700">Password changed. Use the new password next time you sign in.</p>}
      <div><Button type="submit" disabled={saving}>{saving ? "Updating..." : "Change password"}</Button></div>
    </form>
  );
}

export default function Profile() {
  const { data: profile, loading, error, reload, setData } = useLoad(() => getStaffProfile(), []);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My profile" subtitle="Your account details, role and password" />
      {loading && !profile ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : profile ? (
        <div className="grid xl:grid-cols-[1fr_360px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <Card title={<span className="flex items-center gap-2"><UserRound size={14} /> Personal details</span>}>
              <ProfileForm key={profile.user_id} profile={profile} onSaved={(p) => setData(p)} />
            </Card>
            <Card title={<span className="flex items-center gap-2"><KeyRound size={14} /> Change password</span>}>
              <ChangePasswordForm userId={profile.user_id} />
            </Card>
          </div>
          <Card title="Account">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#d4a017] to-[#8b6914] flex items-center justify-center text-white font-bold">
                {[profile.first_name?.charAt(0), profile.last_name?.charAt(0)].filter(Boolean).join("").toUpperCase() || "U"}
              </div>
              <div>
                <p className="text-sm font-bold text-stone-800">{profile.full_name || profile.email}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(profile.roles || []).map((r) => <StatusBadge key={r} status="active" label={titleCase(r.toLowerCase())} />)}
                </div>
              </div>
            </div>
            <dl className="flex flex-col gap-3">
              <Detail label="Email">{profile.email}</Detail>
              <Detail label="Mobile">{profile.phone}</Detail>
              {profile.designation && <Detail label="Designation">{profile.designation}</Detail>}
              <Detail label="Shop">
                {profile.shop ? `${profile.shop.name}${profile.shop.address ? `, ${profile.shop.address}` : ""}` : profile.roles?.includes("SUPER_ADMIN") ? "All shops (platform admin)" : "-"}
              </Detail>
              {profile.shop?.gst_number && <Detail label="Shop GSTIN">{profile.shop.gst_number}</Detail>}
              <Detail label="Branch">
                {profile.branch ? `${profile.branch.name}${profile.branch.address ? `, ${profile.branch.address}` : ""}` : profile.shop ? "All branches of the shop" : "-"}
              </Detail>
              {profile.branch?.phone && <Detail label="Branch phone">{profile.branch.phone}</Detail>}
              <Detail label="Member since">{formatDate(profile.member_since)}</Detail>
              {profile.last_login_at && <Detail label="Last login">{formatDateTime(profile.last_login_at)}</Detail>}
            </dl>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
