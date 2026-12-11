import { useState } from "react";
import { getMyProfile, updateMyProfile } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { apiError } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader } from "../../Components/common/ui";

function ProfileForm({ profile, onSaved }) {
  const [form, setForm] = useState({
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    gender: profile.gender || "",
    dob: profile.dob || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const set = (key) => (e) => {
    setSaved(false);
    setForm({ ...form, [key]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.first_name.trim()) return setError("First name is required");
    try {
      setSaving(true);
      setError("");
      await updateMyProfile({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        gender: form.gender || undefined,
        dob: form.dob || undefined,
      });
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(apiError(err, "Unable to update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
      <Field label="First name"><input className={INPUT} value={form.first_name} onChange={set("first_name")} /></Field>
      <Field label="Last name"><input className={INPUT} value={form.last_name} onChange={set("last_name")} /></Field>
      <Field label="Gender">
        <select className={INPUT} value={form.gender} onChange={set("gender")}>
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="Date of birth"><input type="date" className={INPUT} value={form.dob} onChange={set("dob")} /></Field>
      <div className="md:col-span-2 flex flex-col gap-2">
        <ErrorBox message={error} />
        {saved && <p className="text-[12px] text-emerald-700">Profile updated.</p>}
        <div><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button></div>
      </div>
    </form>
  );
}

export default function MyProfile() {
  const { data: profile, loading, error, reload } = useLoad(() => getMyProfile(), []);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My profile" />
      {loading && !profile ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : profile ? (
        <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
          <Card title="Personal details">
            <ProfileForm profile={profile} onSaved={reload} />
          </Card>
          <Card title="Account">
            <dl className="text-[12px] flex flex-col gap-2">
              <div><dt className="text-stone-400 text-[10px] uppercase">Customer code</dt><dd className="font-semibold">{profile.customer_code || "-"}</dd></div>
              <div><dt className="text-stone-400 text-[10px] uppercase">Email</dt><dd className="font-semibold">{profile.email || "-"}</dd></div>
              <div><dt className="text-stone-400 text-[10px] uppercase">Phone</dt><dd className="font-semibold">{profile.phone || "-"}</dd></div>
              {profile.shop && <div><dt className="text-stone-400 text-[10px] uppercase">Shop</dt><dd className="font-semibold">{profile.shop.name}{profile.shop.address ? `, ${profile.shop.address}` : ""}</dd></div>}
              {profile.branch && <div><dt className="text-stone-400 text-[10px] uppercase">Home branch</dt><dd className="font-semibold">{profile.branch.name}{profile.branch.phone ? ` · ${profile.branch.phone}` : ""}</dd></div>}
            </dl>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
