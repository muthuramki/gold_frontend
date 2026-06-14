import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const EMPTY_FORM = {
  productName: "",
  skuCode: "",
  category: "",
  metalType: "",
  weight: "",
  makingChargePercent: "",
  metalValue: "",
  makingChargeAuto: "",
  gst: "",
  finalPrice: "",
  stockQuantity: "",
  branch: "All Branches",
  description: "",
  designType: "",
  gender: "Women",
  featuredProduct: true,
  availableForScheme: true,
};

export default function AddProductPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const fileInputRef = useRef();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleToggle = (name) => {
    setForm((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleImageDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).slice(0, 5 - images.length);
    const urls = files.map((f) => URL.createObjectURL(f));
    setImages((prev) => [...prev, ...urls].slice(0, 5));
  };

  const handleImageInput = (e) => {
    const files = Array.from(e.target.files).slice(0, 5 - images.length);
    const urls = files.map((f) => URL.createObjectURL(f));
    setImages((prev) => [...prev, ...urls].slice(0, 5));
  };

  const removeImage = (i) =>
    setImages((prev) => prev.filter((_, idx) => idx !== i));

  const handleSave = (e) => {
    e.preventDefault();
    console.log("Save product", form, images);
  };

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-5xl mx-auto flex flex-col gap-5">

        {/* ── Header ── */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Add New Product</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              Fill in the details to add a new jewellery item
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2 bg-white border border-stone-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-stone-50 transition-colors shadow-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            >
              Save Product
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="grid xl:grid-cols-[1fr_280px] gap-5 items-start">

          {/* ── LEFT ── */}
          <div className="flex flex-col gap-4">

            {/* Basic Information */}
            <Section title="Basic Information">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Product Name">
                  <input name="productName" value={form.productName} onChange={handleChange}
                    placeholder="e.g. Kundan Bridal Necklace"
                    className="field-input" />
                </Field>
                <Field label="SKU Code">
                  <input name="skuCode" value={form.skuCode} onChange={handleChange}
                    placeholder="e.g. SKU-284"
                    className="field-input" />
                </Field>
                <Field label="Category">
                  <select name="category" value={form.category} onChange={handleChange}
                    className="field-input">
                    <option value="">Select category</option>
                    <option>Necklace</option>
                    <option>Ring</option>
                    <option>Earring</option>
                    <option>Bangle</option>
                    <option>Bracelet</option>
                  </select>
                </Field>
                <Field label="Metal Type">
                  <select name="metalType" value={form.metalType} onChange={handleChange}
                    className="field-input">
                    <option value="">Select metal</option>
                    <option>Gold 22K</option>
                    <option>Gold 18K</option>
                    <option>Silver</option>
                    <option>Platinum</option>
                  </select>
                </Field>
                <Field label="Weight (grams)">
                  <input name="weight" value={form.weight} onChange={handleChange}
                    placeholder="0.00g"
                    className="field-input" />
                </Field>
                <Field label="Making Charge (%)">
                  <input name="makingChargePercent" value={form.makingChargePercent} onChange={handleChange}
                    placeholder="e.g. 12"
                    className="field-input" />
                </Field>
              </div>
            </Section>

            {/* Pricing */}
            <Section title="Pricing">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Metal Value (auto)">
                  <div className="field-input bg-[#FAFAFA] text-[#B0B0B0] flex items-center">
                    ₹ 0.00
                  </div>
                </Field>
                <Field label="Making Charge (auto)">
                  <div className="field-input bg-[#FAFAFA] text-[#B0B0B0] flex items-center">
                    ₹ 0.00
                  </div>
                </Field>
                <Field label="GST (3%)">
                  <div className="field-input bg-[#FAFAFA] text-[#B0B0B0] flex items-center">
                    ₹ 0.00
                  </div>
                </Field>
                <Field label="Final Price">
                  <div className="field-input bg-[#FFF8EC] text-[#C8942E] font-semibold flex items-center border-[#F0D9A0]">
                    ₹ 0.00
                  </div>
                </Field>
              </div>
            </Section>

            {/* Availability */}
            <Section title="Availability">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Stock Quantity">
                  <input name="stockQuantity" value={form.stockQuantity} onChange={handleChange}
                    placeholder="e.g. 10"
                    className="field-input" />
                </Field>
                <Field label="Assign to Branch">
                  <select name="branch" value={form.branch} onChange={handleChange}
                    className="field-input">
                    <option>All Branches</option>
                    <option>Anna Nagar Branch</option>
                    <option>T. Nagar Branch</option>
                    <option>Velachery Branch</option>
                    <option>Tambaram Branch</option>
                  </select>
                </Field>
              </div>
              <Field label="Description" className="mt-4">
                <textarea name="description" value={form.description} onChange={handleChange}
                  placeholder="Product details, occasion, features..."
                  rows={4}
                  className="field-input resize-none" />
              </Field>
            </Section>
          </div>

          {/* ── RIGHT ── */}
          <div className="flex flex-col gap-4">

            {/* Product Images */}
            <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-4">
              <h2 className="text-[13px] font-bold text-stone-700 mb-3">
                Product Images <span className="text-stone-400 font-medium">(Max 5)</span>
              </h2>

              {/* Drag & Drop zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleImageDrop}
                onClick={() => fileInputRef.current.click()}
                className="border-2 border-dashed border-[#DDD5C5] rounded-xl flex flex-col items-center justify-center py-8 px-4 cursor-pointer hover:bg-amber-50 hover:border-amber-300 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#F5E6C8] flex items-center justify-center mb-2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C8942E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <p className="text-xs text-stone-500">
                  Drag & drop or{" "}
                  <span className="text-[#C8942E] font-semibold underline">browse</span>
                </p>
                <p className="text-[10px] text-stone-400 mt-1">PNG, JPG up to 5MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageInput}
              />

              {/* Preview thumbnails */}
              {images.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {images.map((src, i) => (
                    <div key={i} className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#EDE8DF]">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Details */}
            <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-4 flex flex-col gap-4">
              <h2 className="text-[13px] font-bold text-stone-700">Additional Details</h2>

              <Field label="Design Type">
                <select name="designType" value={form.designType} onChange={handleChange}
                  className="field-input">
                  <option value="">Select design</option>
                  <option>Traditional</option>
                  <option>Modern</option>
                  <option>Antique</option>
                  <option>Fusion</option>
                </select>
              </Field>

              <Field label="Gender">
                <select name="gender" value={form.gender} onChange={handleChange}
                  className="field-input">
                  <option>Women</option>
                  <option>Men</option>
                  <option>Unisex</option>
                  <option>Kids</option>
                </select>
              </Field>

              {/* Featured Product toggle */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-stone-700">Featured Product</p>
                  <p className="text-[10px] text-stone-400 mt-0.5">Show on homepage</p>
                </div>
                <Toggle
                  value={form.featuredProduct}
                  onToggle={() => handleToggle("featuredProduct")}
                />
              </div>

              {/* Available for Scheme toggle */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-stone-700">Available for Scheme</p>
                  <p className="text-[10px] text-stone-400 mt-0.5">Include in saving plans</p>
                </div>
                <Toggle
                  value={form.availableForScheme}
                  onToggle={() => handleToggle("availableForScheme")}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tailwind field-input utility via style tag */}
      <style>{`
        .field-input {
          width: 100%;
          min-height: 38px;
          border: 1px solid #ECECEC;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 12px;
          color: #2D2D2D;
          background: #fff;
          outline: none;
          transition: border-color 0.15s;
        }
        .field-input:focus {
          border-color: #C8942E;
        }
        textarea.field-input {
          min-height: unset;
        }
      `}</style>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-5 flex flex-col gap-4">
      <h2 className="text-[13px] font-bold text-stone-700 border-b border-[#F2EDE4] pb-2">
        {title}
      </h2>
      {children}
    </div>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-[11px] font-semibold text-[#6F6F6F]">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ value, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
        value ? "bg-[#C8942E]" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
          value ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}