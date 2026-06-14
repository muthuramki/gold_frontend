// import { useState, useRef } from "react";
// import useGoogleMaps from "../../utils/useGoogleMaps";
// import AddressAutocomplete from "./AddressAutocomplete";

// // ── Icons ─────────────────────────────────────────────────────────────────────
// const ChevronIcon = () => (
//   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//     <polyline points="6 9 12 15 18 9" />
//   </svg>
// );

// const LocationPinIcon = () => (
//   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//     <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
//     <circle cx="12" cy="10" r="3"/>
//   </svg>
// );

// const UploadIcon = () => (
//   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
//     <polyline points="16 16 12 12 8 16"/>
//     <line x1="12" y1="12" x2="12" y2="21"/>
//     <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
//   </svg>
// );

// // ── Shared field components ───────────────────────────────────────────────────
// const Label = ({ children }) => (
//   <label className="block text-[12px] font-medium text-stone-500 mb-1.5">{children}</label>
// );

// const Input = ({ placeholder, value, onChange, id }) => (
//   <input
//     id={id}
//     type="text"
//     placeholder={placeholder}
//     value={value}
//     onChange={onChange}
//     className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-[13px] text-stone-700 placeholder-stone-300 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition"
//   />
// );

// const SelectField = ({ value, onChange, options }) => (
//   <div className="relative">
//     <select
//       value={value}
//       onChange={onChange}
//       className="w-full appearance-none border border-stone-200 rounded-lg px-3 py-2.5 text-[13px] text-stone-700 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition pr-8"
//     >
//       {options.map((o) => (
//         <option key={o} value={o}>{o}</option>
//       ))}
//     </select>
//     <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
//       <ChevronIcon />
//     </span>
//   </div>
// );

// // ── Section Card wrapper ──────────────────────────────────────────────────────
// const Card = ({ title, children }) => (
//   <div className="bg-white rounded-2xl border border-stone-100 px-6 py-5 shadow-sm">
//     <h2 className="text-[13px] font-extrabold text-stone-800 mb-5">{title}</h2>
//     {children}
//   </div>
// );

// // ── Page ──────────────────────────────────────────────────────────────────────
// export default function AddNewBranch() {
//   const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

//   // Use the shared hook — no local script loader needed
//   useGoogleMaps(GOOGLE_MAPS_API_KEY);

//   const fileRef = useRef(null);
//   const [dragOver, setDragOver] = useState(false);
//   const [image, setImage]       = useState(null);

//   // Branch Details
//   const [branchName, setBranchName]   = useState("");
//   const [branchPhone, setBranchPhone] = useState("");
//   const [area, setArea]               = useState("Adyar");
//   const [city, setCity]               = useState("Chennai");
//   const [address, setAddress]         = useState("");
//   const [branchLat, setBranchLat]     = useState(null);
//   const [branchLng, setBranchLng]     = useState(null);

//   // Manager Info
//   const [managerName, setManagerName]       = useState("");
//   const [experience, setExperience]         = useState("");
//   const [managerPhone, setManagerPhone]     = useState("");
//   const [email, setEmail]                   = useState("");
//   const [managerAddress, setManagerAddress] = useState("");
//   const [managerLat, setManagerLat]         = useState(null);
//   const [managerLng, setManagerLng]         = useState(null);

//   const AREAS  = ["Adyar", "Anna Nagar", "T. Nagar", "Velachery", "Tambaram"];
//   const CITIES = ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy"];

//   const handleDrop = (e) => {
//     e.preventDefault();
//     setDragOver(false);
//     const file = e.dataTransfer.files[0];
//     if (file) setImage(URL.createObjectURL(file));
//   };

//   const handleBranchPlaceSelect = (place) => {
//     const loc = place.geometry?.location;
//     if (loc) {
//       setBranchLat(loc.lat());
//       setBranchLng(loc.lng());
//       place.address_components?.forEach((comp) => {
//         if (comp.types.includes("sublocality_level_1")) {
//           const matched = AREAS.find(
//             (a) => a.toLowerCase() === comp.long_name.toLowerCase()
//           );
//           if (matched) setArea(matched);
//         }
//         if (comp.types.includes("locality")) {
//           const matched = CITIES.find(
//             (c) => c.toLowerCase() === comp.long_name.toLowerCase()
//           );
//           if (matched) setCity(matched);
//         }
//       });
//     }
//   };

//   const handleManagerPlaceSelect = (place) => {
//     const loc = place.geometry?.location;
//     if (loc) {
//       setManagerLat(loc.lat());
//       setManagerLng(loc.lng());
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#F5F4F0] px-6 py-6 font-sans">
//       <div className="max-w-281.5 mx-auto flex flex-col gap-5">

//         {/* ── Header ───────────────────────────────────────────────────── */}
//         <div className="flex items-start justify-between">
//           <div>
//             <h1 className="text-[20px] font-extrabold text-stone-800 leading-tight">Add New Branch</h1>
//             <p className="text-[11px] text-stone-400 mt-0.5">Fill in the details to register the branch</p>
//           </div>
//           <div className="flex items-center gap-2.5">
//             <button className="px-5 py-2 border border-amber-400 text-amber-600 text-[12px] font-bold rounded-xl bg-white hover:bg-amber-50 transition-colors">
//               Cancel
//             </button>
//             <button className="px-5 py-2 bg-[#C9963A] hover:bg-amber-600 text-white text-[12px] font-bold rounded-xl transition-colors">
//               Register Branch
//             </button>
//           </div>
//         </div>

//         {/* ── Two-column body ──────────────────────────────────────────── */}
//         <div className="flex gap-5 items-start">

//           {/* ── inset-inline-start: forms ──────────────────────────────────────────── */}
//           <div className="flex-1 min-w-0 flex flex-col gap-4">

//             {/* Branch Details */}
//             <Card title="Branch Details">
//               <div className="grid grid-cols-2 gap-x-5 gap-y-4">
//                 <div>
//                   <Label>Branch Name</Label>
//                   <Input
//                     placeholder="e.g. Adyar Branch"
//                     value={branchName}
//                     onChange={(e) => setBranchName(e.target.value)}
//                   />
//                 </div>
//                 <div>
//                   <Label>Branch Phone</Label>
//                   <Input
//                     placeholder="e.g. +91 98765 43210"
//                     value={branchPhone}
//                     onChange={(e) => setBranchPhone(e.target.value)}
//                   />
//                 </div>
//                 <div>
//                   <Label>Area</Label>
//                   <SelectField
//                     value={area}
//                     onChange={(e) => setArea(e.target.value)}
//                     options={AREAS}
//                   />
//                 </div>
//                 <div>
//                   <Label>City</Label>
//                   <SelectField
//                     value={city}
//                     onChange={(e) => setCity(e.target.value)}
//                     options={CITIES}
//                   />
//                 </div>
//                 <div className="col-span-2">
//                   <Label>Full Address</Label>
//                   {/* ✅ Uses the imported AddressAutocomplete — no local redefinition */}
//                   <AddressAutocomplete
//                     id="branch-address"
//                     placeholder="Start typing street, landmark, area..."
//                     value={address}
//                     onChange={(e) => setAddress(e.target.value)}
//                     onPlaceSelect={handleBranchPlaceSelect}
//                   />
//                   {branchLat && branchLng && (
//                     <p className="text-[10px] text-stone-400 mt-1.5 flex items-center gap-1">
//                       <LocationPinIcon />
//                       {branchLat.toFixed(5)}, {branchLng.toFixed(5)}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </Card>

//             {/* Manager Info */}
//             <Card title="Manager Info">
//               <div className="grid grid-cols-2 gap-x-5 gap-y-4">
//                 <div>
//                   <Label>Manager Name</Label>
//                   <Input
//                     placeholder="Full name"
//                     value={managerName}
//                     onChange={(e) => setManagerName(e.target.value)}
//                   />
//                 </div>
//                 <div>
//                   <Label>Experience</Label>
//                   <Input
//                     placeholder="e.g. 5 years"
//                     value={experience}
//                     onChange={(e) => setExperience(e.target.value)}
//                   />
//                 </div>
//                 <div>
//                   <Label>Phone</Label>
//                   <Input
//                     placeholder="e.g. +91 98765 43210"
//                     value={managerPhone}
//                     onChange={(e) => setManagerPhone(e.target.value)}
//                   />
//                 </div>
//                 <div>
//                   <Label>Email (Optional)</Label>
//                   <Input
//                     placeholder="manager@example.com"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                   />
//                 </div>
//                 <div className="col-span-2">
//                   <Label>Full Address</Label>
//                   <AddressAutocomplete
//                     id="manager-address"
//                     placeholder="Start typing street, landmark, area..."
//                     value={managerAddress}
//                     onChange={(e) => setManagerAddress(e.target.value)}
//                     onPlaceSelect={handleManagerPlaceSelect}
//                   />
//                   {managerLat && managerLng && (
//                     <p className="text-[10px] text-stone-400 mt-1.5 flex items-center gap-1">
//                       <LocationPinIcon />
//                       {managerLat.toFixed(5)}, {managerLng.toFixed(5)}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </Card>

//           </div>

//           {/* ── inset-inline-end: Branch Images ──────────────────────────────────── */}
//           <div className="w-50 shrink-0">
//             <div className="bg-white rounded-2xl border border-stone-100 px-5 py-5 shadow-sm">
//               <h2 className="text-[13px] font-extrabold text-stone-800 mb-4">Branch Images</h2>

//               <div
//                 onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
//                 onDragLeave={() => setDragOver(false)}
//                 onDrop={handleDrop}
//                 onClick={() => fileRef.current?.click()}
//                 className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors py-10 px-3
//                   ${dragOver
//                     ? "border-amber-400 bg-amber-50"
//                     : "border-[#E8DFC8] bg-[#FDFAF4] hover:border-amber-300"
//                   }`}
//               >
//                 {image ? (
//                   <img src={image} alt="preview" className="w-full h-28 object-cover rounded-lg" />
//                 ) : (
//                   <>
//                     <UploadIcon />
//                     <p className="text-[11px] text-stone-500 text-center leading-snug mt-1">
//                       Drag &amp; drop or{" "}
//                       <span className="text-amber-600 font-semibold">browse</span>
//                     </p>
//                     <p className="text-[10px] text-stone-400 text-center">PNG, JPG up to 5MB</p>
//                   </>
//                 )}
//               </div>

//               <input
//                 ref={fileRef}
//                 type="file"
//                 accept="image/*"
//                 className="hidden"
//                 onChange={(e) => {
//                   const file = e.target.files[0];
//                   if (file) setImage(URL.createObjectURL(file));
//                 }}
//               />
//             </div>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }



// AddNewBranch.jsx
import { useState, useRef } from "react";
import useGoogleMaps from "../../utils/useGoogleMaps";
import AddressAutocomplete from "./AddressAutocomplete";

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
  // Google Maps no-op hook (kept for import compatibility)
  useGoogleMaps();

  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [image, setImage]       = useState(null);

  const [branchName, setBranchName]   = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [area, setArea]               = useState("Adyar");
  const [city, setCity]               = useState("Chennai");
  const [address, setAddress]         = useState("");
  const [branchLat, setBranchLat]     = useState(null);
  const [branchLng, setBranchLng]     = useState(null);

  const [managerName, setManagerName]       = useState("");
  const [experience, setExperience]         = useState("");
  const [managerPhone, setManagerPhone]     = useState("");
  const [email, setEmail]                   = useState("");
  const [managerAddress, setManagerAddress] = useState("");
  const [managerLat, setManagerLat]         = useState(null);
  const [managerLng, setManagerLng]         = useState(null);

  const AREAS  = ["Adyar", "Anna Nagar", "T. Nagar", "Velachery", "Tambaram"];
  const CITIES = ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy"];

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setImage(URL.createObjectURL(file));
  };

  const handleBranchPlaceSelect = (place) => {
    const loc = place.geometry?.location;
    if (loc) {
      setBranchLat(loc.lat());
      setBranchLng(loc.lng());
      place.address_components?.forEach((comp) => {
        if (comp.types.includes("sublocality_level_1")) {
          const matched = AREAS.find(
            (a) => a.toLowerCase() === comp.long_name.toLowerCase()
          );
          if (matched) setArea(matched);
        }
        if (comp.types.includes("locality")) {
          const matched = CITIES.find(
            (c) => c.toLowerCase() === comp.long_name.toLowerCase()
          );
          if (matched) setCity(matched);
        }
      });
    }
  };

  const handleManagerPlaceSelect = (place) => {
    const loc = place.geometry?.location;
    if (loc) {
      setManagerLat(loc.lat());
      setManagerLng(loc.lng());
    }
  };

  return (
    <div className="min-h-screen  font-sans">
      <div className="max-w-281.5 mx-auto flex flex-col gap-5">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[20px] font-extrabold text-stone-800 leading-tight">Add New Branch</h1>
            <p className="text-[11px] text-stone-400 mt-0.5">Fill in the details to register the branch</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button className="px-5 py-2 border border-amber-400 text-amber-600 text-[12px] font-bold rounded-xl bg-white hover:bg-amber-50 transition-colors">
              Cancel
            </button>
            <button className="px-5 py-2 bg-[#C9963A] hover:bg-amber-600 text-white text-[12px] font-bold rounded-xl transition-colors">
              Register Branch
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
                  <Label>Branch Phone</Label>
                  <Input placeholder="e.g. +91 98765 43210" value={branchPhone} onChange={(e) => setBranchPhone(e.target.value)} />
                </div>
                <div>
                  <Label>Area</Label>
                  <SelectField value={area} onChange={(e) => setArea(e.target.value)} options={AREAS} />
                </div>
                <div>
                  <Label>City</Label>
                  <SelectField value={city} onChange={(e) => setCity(e.target.value)} options={CITIES} />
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
                  {branchLat && branchLng && (
                    <p className="text-[10px] text-stone-400 mt-1.5 flex items-center gap-1">
                      <LocationPinIcon />
                      {branchLat.toFixed(5)}, {branchLng.toFixed(5)}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            <Card title="Manager Info">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                <div>
                  <Label>Manager Name</Label>
                  <Input placeholder="Full name" value={managerName} onChange={(e) => setManagerName(e.target.value)} />
                </div>
                <div>
                  <Label>Experience</Label>
                  <Input placeholder="e.g. 5 years" value={experience} onChange={(e) => setExperience(e.target.value)} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input placeholder="e.g. +91 98765 43210" value={managerPhone} onChange={(e) => setManagerPhone(e.target.value)} />
                </div>
                <div>
                  <Label>Email (Optional)</Label>
                  <Input placeholder="manager@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label>Full Address</Label>
                  <AddressAutocomplete
                    id="manager-address"
                    placeholder="Start typing street, landmark, area..."
                    value={managerAddress}
                    onChange={(e) => setManagerAddress(e.target.value)}
                    onPlaceSelect={handleManagerPlaceSelect}
                  />
                  {managerLat && managerLng && (
                    <p className="text-[10px] text-stone-400 mt-1.5 flex items-center gap-1">
                      <LocationPinIcon />
                      {managerLat.toFixed(5)}, {managerLng.toFixed(5)}
                    </p>
                  )}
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