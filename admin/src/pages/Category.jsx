import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  Save,
  Tag,
  UploadCloud,
  X,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import toast from "react-hot-toast";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function Category() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  // ── form state ────────────────────────────────────────
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");        // preview URL/dataURL
  const [imageFile, setImageFile] = useState(null);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [initial, setInitial] = useState(null);

  // ── fetch (edit) ──────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    if (!id) { setLoading(false); return; }

    (async () => {
      try {
        const res = await axios.get(
          `${BACKEND_URL}/api/categories/${id}`,
          { withCredentials: true }
        );
        if (cancelled) return;
        if (res.data.success) setInitial(res.data.data);
        else { toast.error(res.data.message || "Failed to fetch"); setInitial(null); }
      } catch (err) {
        if (cancelled) return;
        toast.error(err.response?.data?.message || "Failed to fetch category");
        setInitial(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [id, BACKEND_URL]);

  // ── hydrate form ──────────────────────────────────────
  useEffect(() => {
    if (!initial) return;
    setName(initial.name ?? "");
    setSlug(initial.slug ?? "");
    setDescription(initial.description ?? "");
    setImage(
      initial.image
        ? initial.image.startsWith("http")
          ? initial.image
          : `${BACKEND_URL}${initial.image}`
        : ""
    );
  }, [initial, BACKEND_URL]);

  // ── redirect if edit target missing ──────────────────
  useEffect(() => {
    if (isEdit && !loading && initial == null) {
      navigate("/categories", { replace: true });
    }
  }, [isEdit, loading, initial, navigate]);

  // ── validation ────────────────────────────────────────
  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Name is required.";
    if (!slug.trim()) e.slug = "Slug is required.";
    if (!description.trim()) e.description = "Description is required.";
    if (!isEdit && !imageFile && !image) e.image = "Image is required.";
    return e;
  }

  // ── image drop ────────────────────────────────────────
  function handleImage(files) {
    const file = files[0];
    if (!file) return;
    setImageFile(file);
    const r = new FileReader();
    r.onload = (ev) => setImage(ev.target.result);
    r.readAsDataURL(file);
  }
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleImage,
    accept: { "image/*": [] },
    multiple: false,
  });

  // ── auto-slug ────────────────────────────────────────
  function handleNameChange(v) {
    setName(v);
    setSlug(slugify(v));
  }

  // ── submit ────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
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
      fd.append("description", description.trim());
      // 👇 must match uploadMedia's field name — see note above
      if (imageFile) fd.append("files", imageFile);

      const res = isEdit
        ? await axios.put(`${BACKEND_URL}/api/categories/${id}`, fd, { withCredentials: true })
        : await axios.post(`${BACKEND_URL}/api/categories`, fd, { withCredentials: true });

      toast.success(res.data.message || "Category saved successfully.");
      navigate("/categories");
    } catch (err) {
      console.error("Save category error:", err);
      toast.error(err.response?.data?.message || "Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  // ── loading guard ─────────────────────────────────────
  if (isEdit && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
          <p className="text-sm text-gray-500">Loading category...</p>
        </div>
      </div>
    );
  }
  if (isEdit && !initial) return null;

  // ── render ────────────────────────────────────────────
  return (
    <div className="min-h-full">
      {/* Sticky header */}
      <div className="z-10 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link
              to="/categories"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              aria-label="Back to categories"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {isEdit ? "Edit category" : "Add category"}
              </h1>
              <p className="text-xs text-gray-500">
                {isEdit ? "Update category details." : "Create a new product category."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/categories")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create category"}
            </button>
          </div>
        </div>
      </div>

      <form id="category-form" onSubmit={handleSubmit} className="mx-auto max-w-6xl px-3 pb-28">
        {/* Basic info */}
        <Section icon={Tag} title="Basic information" description="Category name, slug and description.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Name" error={errors.name} required>
              <input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Electronics"
                className="input"
              />
            </Field>
            <Field label="Slug" error={errors.slug} required hint="Used in the URL. Must be unique.">
              <input
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="electronics"
                className="input"
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="Description" error={errors.description} required hint="Short summary shown on category pages.">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Write a short description for this category…"
                className="input resize-y"
              />
            </Field>
          </div>
        </Section>

        {/* Image */}
        <Section icon={ImageIcon} title="Category image" description="Upload a thumbnail for this category.">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {image ? (
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border">
                <img src={image} alt="Category" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImage(""); setImageFile(null); }}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1.5 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border bg-gray-50 text-gray-400">
                <ImageIcon className="h-10 w-10" />
              </div>
            )}

            <div
              {...getRootProps()}
              className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragActive
                  ? "border-gray-900 bg-gray-50"
                  : errors.image
                  ? "border-red-400"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="mb-2 h-8 w-8 text-gray-400" />
              <p className="text-sm font-medium text-gray-700">Drop an image or click to upload</p>
              <p className="text-xs text-gray-400">PNG, JPG, WEBP</p>
            </div>
          </div>

          {errors.image && (
            <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="h-3 w-3" /> {errors.image}
            </p>
          )}
        </Section>

        {/* Summary */}
        <div className="rounded-xl border bg-white p-5 mt-2">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Category summary</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium text-gray-800">{name || "Not entered"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Slug</dt>
              <dd className="font-mono text-xs text-gray-700">/{slug || "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Description</dt>
              <dd className="max-w-[60%] truncate text-right font-medium text-gray-800">
                {description || "Not entered"}
              </dd>
            </div>
            <div className="flex justify-between border-t pt-3">
              <dt className="text-gray-500">Image</dt>
              <dd className={`font-medium ${image ? "text-emerald-600" : "text-red-600"}`}>
                {image ? "Uploaded" : "Missing"}
              </dd>
            </div>
          </dl>
        </div>
      </form>

      {/* Sticky footer */}
      <div className="sticky bottom-0 z-10 border-2 rounded-lg border-black bg-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link to="/categories" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h3 className="text-sm font-semibold">{isEdit ? "Edit category" : "New category"}</h3>
              <p className="text-xs text-gray-500">
                {isEdit ? "Update category details." : "Create product category."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/categories")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create category"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── helpers (same as ManageUsers) ───────────────────── */
function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="border-b bg-white py-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
          <Icon className="h-4 w-4" />
        </div>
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
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3 w-3" /> {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}