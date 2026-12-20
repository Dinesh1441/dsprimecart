import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Save, Package, Tag, Image as ImageIcon, Layers,
  AlertCircle, UploadCloud, X, Globe, Star, FileText,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import MultiSelect from "../components/ui/MultiSelect";
import RayEditorUi from "../components/ui/RayEditor";
import axios from "axios";
import toast from "react-hot-toast";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function slugify(v) {
  return v.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}
const imgUrl = (p) => (!p ? "" : p.startsWith("http") ? p : `${BACKEND_URL}${p}`);

export default function ManageProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  // Refs for RayEditor (capture content on submit)
  const shortdesRef = useRef(null);
  const longdesRef = useRef(null);

  // ── form state ─────────────────────────────────────
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [stock, setStock] = useState("0");
  const [mrp, setMrp] = useState("");
  const [price, setPrice] = useState("");
  const [hasVariant, setHasVariant] = useState(false);

  const [categoryIds, setCategoryIds] = useState([]);
  const [subcategoryIds, setSubcategoryIds] = useState([]);
  const [linkProductIds, setLinkProductIds] = useState([]);

  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [removedGallery, setRemovedGallery] = useState([]);

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaTags, setMetaTags] = useState("");
  const [amazonLink, setAmazonLink] = useState("");
  const [flipkartLink, setFlipkartLink] = useState("");
  const [meeshoLink, setMeeshoLink] = useState("");

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [lookupsLoading, setLookupsLoading] = useState(true);

  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  // ── lookups ────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLookupsLoading(true);
        const [catRes, subRes, prodRes] = await Promise.all([
          axios.get(`${BACKEND_URL}/api/categories`, { params: { page: 1, limit: 500, sortBy: "name", sortDir: "asc" }, withCredentials: true }),
          axios.get(`${BACKEND_URL}/api/subcategories`, { params: { page: 1, limit: 500, sortBy: "name", sortDir: "asc" }, withCredentials: true }),
          axios.get(`${BACKEND_URL}/api/products`, { params: { page: 1, limit: 500 }, withCredentials: true }),
        ]);
        if (cancelled) return;
        setCategories(catRes.data.success ? catRes.data.data : []);
        setSubcategories(subRes.data.success ? subRes.data.data : []);
        setAllProducts(prodRes.data.success ? prodRes.data.data : []);
      } catch (err) {
        if (cancelled) return;
        toast.error(err.response?.data?.message || "Failed to load lookups");
      } finally {
        if (!cancelled) setLookupsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ── fetch product (edit) ───────────────────────────
  useEffect(() => {
    let cancelled = false;
    if (!id) { setLoading(false); return; }
    (async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/products/${id}`, { withCredentials: true });
        if (cancelled) return;
        if (res.data.success) setInitial(res.data.data);
        else { toast.error("Product not found"); setInitial(null); }
      } catch (err) {
        if (cancelled) return;
        toast.error(err.response?.data?.message || "Failed to load product");
        setInitial(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // ── hydrate ────────────────────────────────────────
  useEffect(() => {
    if (!initial) return;
    setName(initial.name ?? "");
    setSlug(initial.slug ?? "");
    setStock(String(initial.stock ?? 0));
    setMrp(initial.mrp != null ? String(initial.mrp) : "");
    setPrice(initial.price != null ? String(initial.price) : "");
    setHasVariant(Boolean(initial.hasVariant));

    setCategoryIds((initial.categoryIds || []).map((c) => String(c._id ?? c)));
    setSubcategoryIds((initial.subcategoryIds || []).map((s) => String(s._id ?? s)));
    setLinkProductIds((initial.linkProductIds || []).map((p) => String(p._id ?? p)));

    setImagePreview(imgUrl(initial.image));
    setGalleryPreviews((initial.multiImage || []).map(imgUrl));

    setMetaTitle(initial.metaTitle ?? "");
    setMetaDescription(initial.metaDescription ?? "");
    setMetaTags(initial.metaTags ?? "");
    setAmazonLink(initial.amazonLink ?? "");
    setFlipkartLink(initial.flipkartLink ?? "");
    setMeeshoLink(initial.meeshoLink ?? "");

    // 🔑 Hydrate RayEditor with existing HTML
    // A small delay ensures the editor refs are mounted
    setTimeout(() => {
      shortdesRef.current?.setContent(initial.shortdes ?? "");
      longdesRef.current?.setContent(initial.longdes ?? "");
    }, 100);
  }, [initial]);

  useEffect(() => {
    if (isEdit && !loading && initial == null) navigate("/products", { replace: true });
  }, [isEdit, loading, initial, navigate]);

  // ── options ────────────────────────────────────────
  const categoryOptions = useMemo(() => categories.map((c) => ({ value: String(c._id), label: c.name })), [categories]);

  const availableSubcategories = useMemo(() => {
    const catSet = new Set(categoryIds);
    return subcategories.filter((s) => (s.categories || []).some((c) => catSet.has(String(c._id ?? c))));
  }, [subcategories, categoryIds]);

  const subcategoryOptions = useMemo(() => availableSubcategories.map((s) => ({ value: String(s._id), label: s.name })), [availableSubcategories]);

  useEffect(() => {
    setSubcategoryIds((prev) => prev.filter((sid) => availableSubcategories.some((s) => String(s._id) === sid)));
  }, [availableSubcategories]);

  const productOptions = useMemo(
    () => allProducts.filter((p) => String(p._id) !== String(id)).map((p) => ({ value: String(p._id), label: p.name })),
    [allProducts, id]
  );

  // ── dropzones ──────────────────────────────────────
  const coverDrop = useDropzone({
    accept: { "image/*": [] },
    multiple: false,
    onDrop: (files) => {
      const f = files[0];
      if (!f) return;
      setImageFile(f);
      const r = new FileReader();
      r.onload = (e) => setImagePreview(e.target.result);
      r.readAsDataURL(f);
    },
  });

  const galleryDrop = useDropzone({
    accept: { "image/*": [] },
    multiple: true,
    onDrop: (files) => {
      const newFiles = [...files];
      setGalleryFiles((prev) => [...prev, ...newFiles]);
      newFiles.forEach((f) => {
        const r = new FileReader();
        r.onload = (e) => setGalleryPreviews((prev) => [...prev, e.target.result]);
        r.readAsDataURL(f);
      });
    },
  });

  const removeGalleryAt = (index) => {
    const preview = galleryPreviews[index];
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));

    if (preview && preview.startsWith(BACKEND_URL)) {
      const filename = preview.replace(`${BACKEND_URL}/uploads/products/`, "").split("/").pop();
      if (filename) setRemovedGallery((prev) => [...prev, filename]);
    } else {
      const existingCount = initial?.multiImage?.length ?? 0;
      const fileIdx = index - existingCount;
      if (fileIdx >= 0) {
        setGalleryFiles((prev) => prev.filter((_, i) => i !== fileIdx));
      }
    }
  };

  // ── validate ───────────────────────────────────────
  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Name is required.";
    if (!slug.trim()) e.slug = "Slug is required.";
    if (!price || Number(price) <= 0) e.price = "Price must be greater than 0.";
    if (mrp && Number(mrp) < Number(price)) e.mrp = "MRP cannot be less than price.";
    if (stock === "" || Number(stock) < 0) e.stock = "Stock must be 0 or more.";
    if (!categoryIds.length) e.categoryIds = "Select at least one category.";
    if (!isEdit && !imageFile && !imagePreview) e.image = "Main image is required.";
    return e;
  }

  function handleNameChange(v) {
    setName(v);
    if (!isEdit || !slug) setSlug(slugify(v));
  }

  // ── submit ─────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();

    // 🔑 Get the latest HTML from the editor refs at submit time
    const shortHtml = shortdesRef.current?.getContent() || "";
    const longHtml = longdesRef.current?.getContent() || "";

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("slug", slug.trim().toLowerCase());
      fd.append("shortdes", shortHtml);   // use content from ref
      fd.append("longdes", longHtml);     // use content from ref
      fd.append("stock", String(Number(stock) || 0));
      if (mrp !== "") fd.append("mrp", String(Number(mrp)));
      fd.append("price", String(Number(price)));
      fd.append("hasVariant", String(hasVariant));

      categoryIds.forEach((c) => fd.append("categoryIds[]", c));
      subcategoryIds.forEach((s) => fd.append("subcategoryIds[]", s));
      linkProductIds.forEach((p) => fd.append("linkProductIds[]", p));

      fd.append("metaTitle", metaTitle);
      fd.append("metaDescription", metaDescription);
      fd.append("metaTags", metaTags);
      fd.append("amazonLink", amazonLink);
      fd.append("flipkartLink", flipkartLink);
      fd.append("meeshoLink", meeshoLink);

      if (imageFile) fd.append("files", imageFile);
      else if (isEdit && !imagePreview && initial?.image) fd.append("removeImage", "true");

      galleryFiles.forEach((f) => fd.append("files", f));

      if (removedGallery.length) {
        fd.append("removeGallery", removedGallery.join(","));
      }

      const res = isEdit
        ? await axios.put(`${BACKEND_URL}/api/products/${id}`, fd, { withCredentials: true })
        : await axios.post(`${BACKEND_URL}/api/products`, fd, { withCredentials: true });

      toast.success(res.data.message || "Product saved.");
      navigate("/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  if (isEdit && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
          <p className="text-sm text-gray-500">Loading product...</p>
        </div>
      </div>
    );
  }
  if (isEdit && !initial) return null;

  // ── render ─────────────────────────────────────────
  return (
    <div className="min-h-full bg-gray-50">
      <div className="z-10 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link to="/products" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Back">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{isEdit ? "Edit product" : "Add product"}</h1>
              <p className="text-xs text-gray-500">{isEdit ? "Update product details." : "Create a new product."}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => navigate("/products")} className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" form="product-form" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50">
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
            </button>
          </div>
        </div>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="mx-auto max-w-6xl px-3 pb-28">
        <Section icon={Package} title="Basic info" description="Product name and details.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Name" error={errors.name} required>
              <input value={name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Wireless Headphones" className="input" />
            </Field>
            <Field label="Slug" error={errors.slug} required hint="Used in the URL.">
              <input value={slug} onChange={(e) => setSlug(slugify(e.target.value))} placeholder="wireless-headphones" className="input" />
            </Field>
          </div>
        </Section>

        <Section icon={Layers} title="Organization" description="Categories and subcategories.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Categories" error={errors.categoryIds} required>
              <MultiSelect options={categoryOptions} value={categoryIds} onChange={setCategoryIds} placeholder="Select categories…" disabled={lookupsLoading} />
            </Field>
            <Field label="Subcategories" hint={availableSubcategories.length === 0 ? "Select a category first." : undefined}>
              <MultiSelect options={subcategoryOptions} value={subcategoryIds} onChange={setSubcategoryIds} placeholder="Search & select subcategories…" disabled={availableSubcategories.length === 0} nothingFoundMessage="No subcategories found" />
            </Field>
          </div>
        </Section>

        <Section icon={Package} title="Linked products" description="Related items to show.">
          <Field label="Select products">
            <MultiSelect options={productOptions} value={linkProductIds} onChange={setLinkProductIds} placeholder="Search & select products…" nothingFoundMessage="No products found" />
          </Field>
        </Section>

        <Section icon={FileText} title="Descriptions" description="Short and long descriptions.">
          <div className="space-y-4">
            <Field label="Short description">
              <RayEditorUi ref={shortdesRef} placeholder="Premium ANC headphones" />
            </Field>
            <Field label="Long description">
              <RayEditorUi ref={longdesRef} placeholder="Write a detailed product description…" />
            </Field>
          </div>
        </Section>

        <Section icon={ImageIcon} title="Media" description="Main image and gallery.">
          <Field label="Main image" error={errors.image}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {imagePreview ? (
                <div className="relative aspect-square w-40 overflow-hidden rounded-lg border">
                  <img src={imagePreview} alt="Main" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => { setImagePreview(""); setImageFile(null); }} className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white"><X className="h-3.5 w-3.5" /></button>
                </div>
              ) : (
                <div {...coverDrop.getRootProps()} className={`flex aspect-square w-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center ${coverDrop.isDragActive ? "border-gray-900 bg-gray-50" : "border-gray-300"}`}>
                  <input {...coverDrop.getInputProps()} />
                  <UploadCloud className="mb-2 h-7 w-7 text-gray-400" />
                  <p className="text-xs font-medium">Drop or click</p>
                </div>
              )}
              {imagePreview && (
                <div {...coverDrop.getRootProps()} className="cursor-pointer rounded-lg border px-4 py-2 text-xs">
                  <input {...coverDrop.getInputProps()} />
                  Replace
                </div>
              )}
            </div>
          </Field>

          <div className="mt-5">
            <Field label="Gallery images" hint="Drag & drop multiple.">
              <div {...galleryDrop.getRootProps()} className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center ${galleryDrop.isDragActive ? "border-gray-900 bg-gray-50" : "border-gray-300"}`}>
                <input {...galleryDrop.getInputProps()} />
                <UploadCloud className="mb-2 h-8 w-8 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">Drop images or click</p>
              </div>
              {galleryPreviews.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {galleryPreviews.map((src, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border">
                      <img src={src} alt={`Gallery ${i + 1}`} className="h-full w-full object-cover" />
                      <button type="button" onClick={() => removeGalleryAt(i)} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              )}
            </Field>
          </div>
        </Section>

        <Section icon={Tag} title="Pricing & stock" description="Price, MRP, inventory.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Price" error={errors.price} required>
              <CurrencyInput value={price} onChange={setPrice} placeholder="0.00" />
            </Field>
            <Field label="MRP" error={errors.mrp}>
              <CurrencyInput value={mrp} onChange={setMrp} placeholder="0.00" />
            </Field>
            <Field label="Stock" error={errors.stock} required>
              <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="input" />
            </Field>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <input id="hasVariant" type="checkbox" checked={hasVariant} onChange={(e) => setHasVariant(e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
            <label htmlFor="hasVariant" className="text-sm text-gray-700">This product has variants</label>
          </div>
        </Section>

        <Section icon={Globe} title="Marketplace links" description="Where else this is listed.">
          <div className="space-y-4">
            <Field label="Amazon link">
              <input value={amazonLink} onChange={(e) => setAmazonLink(e.target.value)} placeholder="https://amazon.in/…" className="input" />
            </Field>
            <Field label="Flipkart link">
              <input value={flipkartLink} onChange={(e) => setFlipkartLink(e.target.value)} placeholder="https://flipkart.com/…" className="input" />
            </Field>
            <Field label="Meesho link">
              <input value={meeshoLink} onChange={(e) => setMeeshoLink(e.target.value)} placeholder="https://meesho.com/…" className="input" />
            </Field>
          </div>
        </Section>

        <Section icon={Star} title="SEO" description="Search engine metadata.">
          <div className="space-y-4">
            <Field label="Meta title" hint="50–60 characters.">
              <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} maxLength={60} className="input" />
            </Field>
            <Field label="Meta description" hint="150–160 characters.">
              <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} maxLength={160} rows={3} className="input resize-y" />
            </Field>
            <Field label="Meta tags" hint="Comma-separated keywords.">
              <input value={metaTags} onChange={(e) => setMetaTags(e.target.value)} className="input" />
            </Field>
          </div>
        </Section>
      </form>

      <div className="sticky bottom-0 z-10 rounded-lg border-2 border-black bg-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link to="/products" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
            <div>
              <h3 className="text-sm font-semibold">{isEdit ? "Edit product" : "New product"}</h3>
              <p className="text-xs text-gray-500">{isEdit ? "Update details." : "Create product."}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => navigate("/products")} className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" form="product-form" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50">
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="border-b bg-white py-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700"><Icon className="h-4 w-4" /></div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {description && <p className="text-xs text-gray-500">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ label, error, required, hint, children }) {
  return (
    <div data-error={Boolean(error)}>
      <label className="mb-1.5 flex items-center gap-1 text-sm font-medium text-gray-700">
        {label}{required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-600"><AlertCircle className="h-3 w-3" /> {error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}

function CurrencyInput({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">₹</span>
      <input type="number" step="0.01" min="0" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-7" />
    </div>
  );
}