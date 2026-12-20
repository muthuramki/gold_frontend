import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  calculateProductPrice,
  createProduct,
  getProduct,
  updateProduct,
  uploadProductImage,
} from "../../services/products";
import { useDebounced } from "../../hooks/useLoad";
import { apiError, assetUrl, formatINR } from "../../utils/format";
import BranchSelect from "../common/BranchSelect";

const METAL_OPTIONS = ["Gold 24K", "Gold 22K", "Gold 18K", "Gold 14K", "Silver"];
const CATEGORY_OPTIONS = ["necklace", "ring", "earring", "bangle", "bracelet", "chain", "pendant", "coin", "bar", "other"];
const PURITY_TO_METAL = { "24k": "Gold 24K", "22k": "Gold 22K", "18k": "Gold 18K", "14k": "Gold 14K", 925: "Silver", 999: "Silver" };

const EMPTY_FORM = {
  productName: "",
  skuCode: "",
  category: "",
  metalType: "",
  weight: "",
  makingChargePercent: "",
  wastagePercent: "",
  huid: "",
  barcode: "",
  stockQuantity: "",
  branchId: null,
  description: "",
  designType: "",
  gender: "Women",
  featuredProduct: true,
  availableForScheme: true,
};

const EMPTY_PRICE = { metal_value: 0, wastage_amount: 0, making_charge_amount: 0, gst_amount: 0, final_price: 0, rate_per_gram: 0 };

function formFromProduct(p) {
  return {
    ...EMPTY_FORM,
    productName: p.product_name || "",
    skuCode: p.sku_code || "",
    category: p.category || "",
    metalType: PURITY_TO_METAL[String(p.purity || "").toLowerCase()] || "",
    weight: p.weight ? String(p.weight) : "",
    makingChargePercent: p.making_charge_percent != null ? String(p.making_charge_percent) : "",
    wastagePercent: p.wastage_percent != null ? String(p.wastage_percent) : "",
    huid: p.huid || "",
    barcode: p.barcode || "",
    description: p.description || "",
  };
}

export default function AddProductPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [existingImage, setExistingImage] = useState("");
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [price, setPrice] = useState(EMPTY_PRICE);
  const [priceError, setPriceError] = useState("");
  const [error, setError] = useState("");
  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef();
  const maxImages = isEdit ? 1 : 5;

  useEffect(() => {
    if (!isEdit) return undefined;
    let alive = true;
    getProduct(id)
      .then((p) => {
        if (!alive || !p) return;
        setForm(formFromProduct(p));
        setExistingImage(p.image_url || "");
      })
      .catch((err) => alive && setError(apiError(err, "Unable to load product")))
      .finally(() => alive && setLoadingProduct(false));
    return () => {
      alive = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };
  const handleToggle = (name) => setForm((prev) => ({ ...prev, [name]: !prev[name] }));

  const addFiles = (fileList) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/")).slice(0, maxImages - images.length);
    setImages((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, maxImages));
    setImageFiles((prev) => [...prev, ...files].slice(0, maxImages));
  };
  const removeImage = (i) => {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
    setImageFiles((prev) => prev.filter((_, idx) => idx !== i));
  };

  // Live price preview at today's rate (debounced).
  const rawPricing = useMemo(
    () => ({ metalType: form.metalType, weight: form.weight, making: form.makingChargePercent, wastage: form.wastagePercent, branchId: form.branchId }),
    [form.metalType, form.weight, form.makingChargePercent, form.wastagePercent, form.branchId],
  );
  const pricingInput = useDebounced(rawPricing, 400);
  useEffect(() => {
    if (!(Number(pricingInput.weight) > 0) || !pricingInput.metalType) return undefined;
    let alive = true;
    calculateProductPrice({
      metal_type: pricingInput.metalType,
      weight: Number(pricingInput.weight),
      making_charge_percent: Number(pricingInput.making || 0),
      wastage_percent: Number(pricingInput.wastage || 0),
      gst_percent: 3,
      branch_id: pricingInput.branchId || undefined,
    })
      .then((res) => {
        if (!alive) return;
        setPrice({ ...EMPTY_PRICE, ...res });
        setPriceError("");
      })
      .catch((err) => alive && setPriceError(apiError(err, "Unable to calculate price")));
    return () => {
      alive = false;
    };
  }, [pricingInput]);

  const validate = () => {
    if (form.productName.trim().length < 2) return "Product name is required";
    if (!form.category) return "Select a category";
    if (!form.metalType) return "Select a metal";
    if (!(Number(form.weight) > 0)) return "Enter the weight in grams";
    if (form.huid && !/^[A-Za-z0-9]{6}$/.test(form.huid.trim())) return "HUID must be 6 letters/digits";
    if (!isEdit && Number(form.stockQuantity) > 0 && !form.branchId) return "Select the branch that receives the stock";
    return "";
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    try {
      setSaving(true);
      setError("");
      const common = {
        product_name: form.productName.trim(),
        sku_code: form.skuCode.trim() || null,
        category: form.category,
        metal_type: form.metalType,
        weight: Number(form.weight),
        making_charge_percent: Number(form.makingChargePercent || 0),
        wastage_percent: Number(form.wastagePercent || 0),
        huid: form.huid.trim().toUpperCase() || null,
        description: form.description || null,
      };
      if (isEdit) {
        let imageUrl;
        if (imageFiles[0]) imageUrl = (await uploadProductImage(imageFiles[0], id)).image_url;
        await updateProduct(id, { ...common, barcode: form.barcode.trim() || null, ...(imageUrl ? { image_url: imageUrl } : {}) });
        navigate(`/products/${id}`);
      } else {
        const uploaded = await Promise.all(imageFiles.map((file) => uploadProductImage(file)));
        const created = await createProduct({
          ...common,
          gst_percent: 3,
          stock_quantity: Number(form.stockQuantity || 0),
          assign_to_branch: form.branchId || null,
          design_type: form.designType || null,
          gender: form.gender,
          is_featured: form.featuredProduct,
          available_for_scheme: form.availableForScheme,
          image_urls: uploaded.map((u) => u.image_url).filter(Boolean),
        });
        navigate(created?.product_id ? `/products/${created.product_id}` : "/products");
      }
    } catch (err) {
      setError(apiError(err, "Unable to save product"));
    } finally {
      setSaving(false);
    }
  };

  if (loadingProduct) return <div className="px-4 py-10 text-sm text-stone-500">Loading product...</div>;

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <form onSubmit={handleSave} className="max-w-5xl mx-auto flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">{isEdit ? "Edit Product" : "Add New Product"}</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              {isEdit ? "Update the jewellery item; the price follows today's rate" : "Fill in the details to add a new jewellery item"}
            </p>
            {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate(-1)} className="px-5 py-2 bg-white border border-stone-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-stone-50 transition-colors shadow-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-60 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm">
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Save Product"}
            </button>
          </div>
        </div>

        <div className="grid xl:grid-cols-[1fr_280px] gap-5 items-start">
          <div className="flex flex-col gap-4">
            <Section title="Basic Information">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Product Name">
                  <input name="productName" value={form.productName} onChange={handleChange} placeholder="e.g. Kundan Bridal Necklace" className="field-input" />
                </Field>
                <Field label="SKU Code">
                  <input name="skuCode" value={form.skuCode} onChange={handleChange} placeholder="e.g. SKU-284 (auto if blank)" className="field-input" />
                </Field>
                <Field label="Category">
                  <select name="category" value={form.category} onChange={handleChange} className="field-input capitalize">
                    <option value="">Select category</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Metal / Purity">
                  <select name="metalType" value={form.metalType} onChange={handleChange} className="field-input">
                    <option value="">Select metal</option>
                    {METAL_OPTIONS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Net Weight (grams)">
                  <input name="weight" type="number" min="0" step="0.001" value={form.weight} onChange={handleChange} placeholder="0.000" className="field-input" />
                </Field>
                <Field label="HUID (BIS hallmark)">
                  <input name="huid" value={form.huid} onChange={handleChange} maxLength={6} placeholder="6-character HUID" className="field-input uppercase" />
                </Field>
                <Field label="Wastage / VA (%)">
                  <input name="wastagePercent" type="number" min="0" step="0.01" value={form.wastagePercent} onChange={handleChange} placeholder="e.g. 8" className="field-input" />
                </Field>
                <Field label="Making Charge (% — or ₹ flat if 100+)">
                  <input name="makingChargePercent" type="number" min="0" step="0.01" value={form.makingChargePercent} onChange={handleChange} placeholder="e.g. 12" className="field-input" />
                </Field>
                {isEdit && (
                  <Field label="Barcode">
                    <input name="barcode" value={form.barcode} onChange={handleChange} placeholder="Barcode / tag no." className="field-input" />
                  </Field>
                )}
              </div>
            </Section>

            <Section title="Price at today's rate">
              {priceError && <p className="text-[11px] text-red-600">{priceError}</p>}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <ReadOnly label={`Metal Value${Number(price.rate_per_gram) ? ` (@ ${formatINR(price.rate_per_gram)}/g)` : ""}`} value={price.metal_value} />
                <ReadOnly label="Wastage / VA" value={price.wastage_amount} />
                <ReadOnly label="Making Charge" value={price.making_charge_amount} />
                <ReadOnly label="CGST 1.5%" value={price.cgst_amount ?? Number(price.gst_amount || 0) / 2} />
                <ReadOnly label="SGST 1.5%" value={price.sgst_amount ?? Number(price.gst_amount || 0) / 2} />
                <ReadOnly label="Final Price" value={price.final_price} highlight />
              </div>
            </Section>

            <Section title={isEdit ? "Description" : "Availability"}>
              {!isEdit && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Opening Stock Quantity">
                    <input name="stockQuantity" type="number" min="0" value={form.stockQuantity} onChange={handleChange} placeholder="e.g. 1" className="field-input" />
                  </Field>
                  <Field label="Stock at Branch">
                    <BranchSelect value={form.branchId} onChange={(v) => setForm((prev) => ({ ...prev, branchId: v }))} allowEmpty emptyLabel="Select branch" />
                  </Field>
                </div>
              )}
              <Field label="Description" className={isEdit ? "" : "mt-4"}>
                <textarea name="description" value={form.description} onChange={handleChange} placeholder="Product details, occasion, features..." rows={4} className="field-input resize-none" />
              </Field>
            </Section>
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-4">
              <h2 className="text-[13px] font-bold text-stone-700 mb-3">
                Product Images <span className="text-stone-400 font-medium">(Max {maxImages})</span>
              </h2>
              {isEdit && existingImage && images.length === 0 && (
                <img src={assetUrl(existingImage)} alt="Current" className="w-full h-40 object-cover rounded-xl mb-3 border border-[#EDE8DF]" />
              )}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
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
                  Drag & drop or <span className="text-[#C8942E] font-semibold underline">browse</span>
                </p>
                <p className="text-[10px] text-stone-400 mt-1">PNG, JPG · big photos are resized automatically</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple={!isEdit}
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              {images.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {images.map((src, i) => (
                    <div key={src} className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#EDE8DF]">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(i);
                        }}
                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!isEdit && (
              <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-4 flex flex-col gap-4">
                <h2 className="text-[13px] font-bold text-stone-700">Additional Details</h2>
                <Field label="Design Type">
                  <select name="designType" value={form.designType} onChange={handleChange} className="field-input">
                    <option value="">Select design</option>
                    <option>Traditional</option>
                    <option>Modern</option>
                    <option>Antique</option>
                    <option>Fusion</option>
                  </select>
                </Field>
                <Field label="Gender">
                  <select name="gender" value={form.gender} onChange={handleChange} className="field-input">
                    <option>Women</option>
                    <option>Men</option>
                    <option>Unisex</option>
                    <option>Kids</option>
                  </select>
                </Field>
                <ToggleRow title="Featured Product" hint="Show on homepage" value={form.featuredProduct} onToggle={() => handleToggle("featuredProduct")} />
                <ToggleRow title="Available for Scheme" hint="Include in saving plans" value={form.availableForScheme} onToggle={() => handleToggle("availableForScheme")} />
              </div>
            )}
          </div>
        </div>
      </form>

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
        .field-input:focus { border-color: #C8942E; }
        textarea.field-input { min-height: unset; }
      `}</style>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-5 flex flex-col gap-4">
      <h2 className="text-[13px] font-bold text-stone-700 border-b border-[#F2EDE4] pb-2">{title}</h2>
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

function ReadOnly({ label, value, highlight }) {
  return (
    <Field label={label}>
      <div className={`field-input flex items-center ${highlight ? "bg-[#FFF8EC] text-[#C8942E] font-semibold border-[#F0D9A0]" : "bg-[#FAFAFA] text-[#6F6F6F]"}`}>
        {formatINR(value)}
      </div>
    </Field>
  );
}

function ToggleRow({ title, hint, value, onToggle }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[12px] font-semibold text-stone-700">{title}</p>
        <p className="text-[10px] text-stone-400 mt-0.5">{hint}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${value ? "bg-[#C8942E]" : "bg-gray-200"}`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${value ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}
