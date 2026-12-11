// AddNewBranch.jsx
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useGoogleMaps from "../../utils/useGoogleMaps";
import AddressAutocomplete from "./AddressAutocomplete";
import { createBranch, getBranchById, updateBranch } from "../../services/branches";

const ChevronIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const LocationPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const UploadIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16"/>
    <line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
  </svg>
);

const Label = ({ children }) => (
  <label className="block text-[12px] font-medium text-stone-500 mb-1.5">{children}</label>
);

const Input = ({ placeholder, value, onChange, id }) => (
  <input
    id={id}
    type="text"
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className="w-full border border-stone-200 rounded-lg px-3 py-[10px] text-[13px] text-stone-700 placeholder-stone-300 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition"
  />
);

const SelectField = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={onChange}
      className="w-full appearance-none border border-stone-200 rounded-lg px-3 py-[10px] text-[13px] text-stone-700 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition pr-8"
    >
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
      <ChevronIcon />
    </span>
  </div>
);

const Card = ({ title, children }) => (
  <div className="bg-white rounded-2xl border border-stone-100 px-6 py-5 shadow-sm">
    <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">{title}</h2>
    {children}
  </div>
);

export default function AddNewBranch() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  // Google Maps no-op hook (kept for import compatibility)
  useGoogleMaps();

  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [image, setImage]       = useState(null);

  // --- Fields mapped to Branch model ---
  const [branchName, setBranchName]   = useState("");
  const [branchCode, setBranchCode]   = useState("");
  const [phone, setPhone]             = useState("");
  const [email, setEmail]             = useState("");

  const [address, setAddress]         = useState("");
  const [city, setCity]               = useState("Chennai");
  const [state, setState]             = useState("Tamil Nadu");
  const [latitude, setLatitude]       = useState(null);
  const [longitude, setLongitude]     = useState(null);

  const [isHeadBranch, setIsHeadBranch] = useState(false);
  const [status, setStatus]             = useState("ACTIVE");
  const [loading, setLoading]           = useState(isEditMode);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState("");

  const CITIES = ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy"];
  const STATES = ["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana"];
  const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "CLOSED"];

  useEffect(() => {
    let mounted = true;
    async function loadBranch() {
      if (!isEditMode || !id) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const branch = await getBranchById(id);
        if (!mounted || !branch) return;

        setBranchName(branch.branch_name ?? "");
        setBranchCode(branch.branch_code ?? "");
        setPhone(branch.phone ?? "");
        setEmail(branch.email ?? "");
        setAddress(branch.address ?? "");
        setCity(branch.city ?? CITIES[0]);
        setState(branch.state ?? STATES[0]);
        setLatitude(branch.latitude != null ? Number(branch.latitude) : null);
        setLongitude(branch.longitude != null ? Number(branch.longitude) : null);
        setIsHeadBranch(Boolean(branch.is_head_branch));
        setStatus(String(branch.status || "active").toUpperCase());
      } catch {
        if (mounted) setError("Unable to load branch details");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadBranch();
    return () => {
      mounted = false;
    };
  }, [id, isEditMode]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setImage(URL.createObjectURL(file));
  };

  const handleBranchPlaceSelect = (place) => {
    const loc = place.geometry?.location;
    if (loc) {
      setLatitude(loc.lat());
      setLongitude(loc.lng());
      place.address_components?.forEach((comp) => {
        if (comp.types.includes("locality")) {
          const matched = CITIES.find(
            (c) => c.toLowerCase() === comp.long_name.toLowerCase()
          );
          if (matched) setCity(matched);
        }
        if (comp.types.includes("administrative_area_level_1")) {
          const matched = STATES.find(
            (s) => s.toLowerCase() === comp.long_name.toLowerCase()
          );
          if (matched) setState(matched);
        }
      });
    }
  };

  const handleSubmit = async () => {
    const payload = {
      branch_name: branchName,
      branch_code: branchCode,
      phone,
      email,
      address,
      city,
      state,
      latitude,
      longitude,
      is_head_branch: isHeadBranch,
      status: status.toLowerCase(),
    };
    try {
      setSaving(true);
      setError("");
      if (isEditMode && id) {
        await updateBranch(id, payload);
        navigate("/branches", {
          state: {
            successMessage: "Branch updated successfully.",
            refreshAt: Date.now(),
          },
        });
        return;
      }

      await createBranch(payload);
      navigate("/branches", {
        state: {
          successMessage: "Branch created successfully.",
          refreshAt: Date.now(),
        },
      });
    } catch {
      setError(isEditMode ? "Unable to update branch" : "Unable to register branch");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="px-6 py-8 text-sm text-stone-500">Loading branch form...</div>;
  }

  return (
    <div className="min-h-screen  font-sans">
      <div className="max-w-281.5 mx-auto flex flex-col gap-5">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[20px] font-extrabold text-stone-800 leading-tight">
              {isEditMode ? "Edit Branch" : "Add New Branch"}
            </h1>
            <p className="text-[11px] text-stone-400 mt-0.5">
              {isEditMode ? "Update branch details" : "Fill in the details to register the branch"}
            </p>
            {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/branches")}
              className="px-5 py-2 border border-amber-400 text-amber-600 text-[12px] font-bold rounded-xl bg-white hover:bg-amber-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-5 py-2 bg-[#C9963A] hover:bg-amber-600 disabled:opacity-60 text-white text-[12px] font-bold rounded-xl transition-colors"
            >
              {saving ? (isEditMode ? "Updating..." : "Registering...") : (isEditMode ? "Update Branch" : "Register Branch")}
            </button>
          </div>
        </div>

        <div className="flex gap-5 items-start">

          <div className="flex-1 min-w-0 flex flex-col gap-4">

            <Card title="Branch Details">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                <div>
                  <Label>Branch Name</Label>
                  <Input placeholder="e.g. Adyar Branch" value={branchName} onChange={(e) => setBranchName(e.target.value)} />
                </div>
                <div>
                  <Label>Branch Code</Label>
                  <Input placeholder="e.g. ADY-01" value={branchCode} onChange={(e) => setBranchCode(e.target.value)} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input placeholder="e.g. +91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input placeholder="branch@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <Label>City</Label>
                  <SelectField value={city} onChange={(e) => setCity(e.target.value)} options={CITIES} />
                </div>
                <div>
                  <Label>State</Label>
                  <SelectField value={state} onChange={(e) => setState(e.target.value)} options={STATES} />
                </div>
                <div className="col-span-2">
                  <Label>Full Address</Label>
                  <AddressAutocomplete
                    id="branch-address"
                    placeholder="Start typing street, landmark, area..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    onPlaceSelect={handleBranchPlaceSelect}
                  />
                  {latitude && longitude && (
                    <p className="text-[10px] text-stone-400 mt-1.5 flex items-center gap-1">
                      <LocationPinIcon />
                      {latitude.toFixed(5)}, {longitude.toFixed(5)}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Status</Label>
                  <SelectField value={status} onChange={(e) => setStatus(e.target.value)} options={STATUS_OPTIONS} />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isHeadBranch}
                      onChange={(e) => setIsHeadBranch(e.target.checked)}
                      className="w-4 h-4 accent-[#C9963A] rounded"
                    />
                    <span className="text-[12px] font-medium text-stone-600">Mark as Head Branch</span>
                  </label>
                </div>
              </div>
            </Card>

          </div>

          <div className="w-[200px] shrink-0">
            <div className="bg-white rounded-2xl border border-stone-100 px-5 py-5 shadow-sm">
              <h2 className="text-[13px] font-extrabold text-stone-800 mb-4">Branch Images</h2>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors py-10 px-3
                  ${dragOver ? "border-amber-400 bg-amber-50" : "border-[#E8DFC8] bg-[#FDFAF4] hover:border-amber-300"}`}
              >
                {image ? (
                  <img src={image} alt="preview" className="w-full h-28 object-cover rounded-lg" />
                ) : (
                  <>
                    <UploadIcon />
                    <p className="text-[11px] text-stone-500 text-center leading-snug mt-1">
                      Drag &amp; drop or{" "}
                      <span className="text-amber-600 font-semibold">browse</span>
                    </p>
                    <p className="text-[10px] text-stone-400 text-center">PNG, JPG up to 5MB</p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) setImage(URL.createObjectURL(file));
                }}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}