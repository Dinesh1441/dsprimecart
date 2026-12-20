import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  Save,
  Tag,
  UploadCloud,
  X,
  Layers,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import toast from "react-hot-toast";
import MultiSelect from "../components/ui/MultiSelect";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function Subcategory() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  /* ── form state ──────────────────────────────────────── */
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryIds, setCategoryIds] = useState([]); // array of strings
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [initial, setInitial] = useState(null);

  // Categories list (for the multi-select)
  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(true);

  /* ── options for MultiSelect (memoized) ─────────────── */
  const categoryOptions = useMemo(
    () =>
      categories.map((c) => ({
        value: String(c._id),
        label: c.name,
      })),
    [categories]
  );

  /* ── fetch categories list once ──────────────────────── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setCatsLoading(true);
        const res = await axios.get(`${BACKEND_URL}/api/categories`, {
          params: { page: 1, limit: 500, sortBy: "name", sortDir: "asc" },
          withCredentials: true,
        });
        if (cancelled) return;
        if (res.data.success) setCategories(res.data.data || []);
        else toast.error(res.data.message || "Failed to load categories");
      } catch (err) {
        if (cancelled) return;
        toast.error(err.response?.data?.message || "Failed to load categories");
      } finally {
        if (!cancelled) setCatsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [BACKEND_URL]);

  /* ── fetch subcategory (edit) ────────────────────────── */
  useEffect(() => {
    let cancelled = false;
    if (!id) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/subcategories/${id}`, {
          withCredentials: true,
        });
        if (cancelled) return;
        if (res.data.success) setInitial(res.data.data);
        else {
          toast.error(res.data.message || "Failed to fetch");
          setInitial(null);
        }
      } catch (err) {
        if (cancelled) return;
        toast.error(
          err.response?.data?.message || "Failed to fetch subcategory"
        );
        setInitial(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, BACKEND_URL]);

  /* ── hydrate form ────────────────────────────────────── */
  useEffect(() => {
    if (!initial) return;
    setName(initial.name ?? "");
    setSlug(initial.slug ?? "");
    setDescription(initial.description ?? "");
    // categories may be populated objects OR raw ids
    setCategoryIds(
      (initial.categories || []).map((c) =>
        typeof c === "object" ? String(c._id) : String(c)
      )
    );
    setImage(
      initial.image
        ? initial.image.startsWith("http")
          ? initial.image
          : `${BACKEND_URL}${initial.image}`
        : ""
    );
  }, [initial, BACKEND_URL]);

  /* ── redirect if not found ───────────────────────────── */
  useEffect(() => {
    if (isEdit && !loading && initial == null) {
      navigate("/subcategories", { replace: true });
    }
  }, [isEdit, loading, initial, navigate]);

  /* ── validation ──────────────────────────────────────── */
  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Name is required.";
    if (!slug.trim()) e.slug = "Slug is required.";
    if (!description.trim()) e.description = "Description is required.";
    if (!categoryIds.length) e.categories = "Select at least one category.";
    if (!isEdit && !imageFile && !image) e.image = "Image is required.";
    return e;
  }

  /* ── image drop ──────────────────────────────────────── */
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

  /* ── auto-slug ───────────────────────────────────────── */
  function handleNameChange(v) {
    setName(v);
    setSlug(slugify(v));
  }

  /* ── submit ──────────────────────────────────────────── */
  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      document
        .querySelector("[data-error='true']")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("slug", slug.trim().toLowerCase());
      fd.append("description", description.trim());
      // Controller parses both `categories[]` (repeated) and `categories` (comma string)
      categoryIds.forEach((cid) => fd.append("categories[]", cid));
      if (imageFile) fd.append("files", imageFile); // ⚠️ must match uploadMedia field name

      const res = isEdit
        ? await axios.put(`${BACKEND_URL}/api/subcategories/${id}`, fd, {
            withCredentials: true,
          })
        : await axios.post(`${BACKEND_URL}/api/subcategories`, fd, {
            withCredentials: true,
          });

      toast.success(res.data.message || "Subcategory saved successfully.");
      navigate("/subcategories");
    } catch (err) {
      console.error("Save subcategory error:", err);
      toast.error(err.response?.data?.message || "Failed to save subcategory");
    } finally {
      setSaving(false);
    }
  }

  /* ── loading guard ───────────────────────────────────── */
  if (isEdit && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
          <p className="text-sm text-gray-500">Loading subcategory...</p>
        </div>
      </div>
    );
  }
  if (isEdit && !initial) return null;

  /* ── render ──────────────────────────────────────────── */
  return (
    <div className="min-h-full">
      {/* Sticky header */}
      <div className="z-10 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link
              to="/subcategories"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              aria-label="Back to subcategories"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {isEdit ? "Edit subcategory" : "Add subcategory"}
              </h1>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? "Update subcategory details."
                  : "Create a new subcategory."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/subcategories")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="subcategory-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Saving..."
                : isEdit
                ? "Save changes"
                : "Create subcategory"}
            </button>
          </div>
        </div>
      </div>

      <form
        id="subcategory-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-6xl px-3 pb-28"
      >
        {/* Basic info */}
        <Section
          icon={Tag}
          title="Basic information"
          description="Subcategory name, slug and description."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Name" error={errors.name} required>
              <input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Smartphones"
                className="input"
              />
            </Field>
            <Field
              label="Slug"
              error={errors.slug}
              required
              hint="Used in the URL. Must be unique."
            >
              <input
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="smartphones"
                className="input"
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field
              label="Description"
              error={errors.description}
              required
              hint="Short summary shown on subcategory pages."
            >
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Write a short description for this subcategory…"
                className="input resize-y"
              />
            </Field>
          </div>
        </Section>

        {/* Categories — MultiSelect */}
        <Section
          icon={Layers}
          title="Categories"
          description="Select one or more parent categories."
        >
          {!catsLoading && categories.length === 0 ? (
            <p className="text-sm text-gray-500">
              No categories found.{" "}
              <Link to="/categories/new" className="text-gray-900 underline">
                Create one first
              </Link>
              .
            </p>
          ) : (
            <Field label="Categories" error={errors.categories} required>
              <MultiSelect
                options={categoryOptions}
                value={categoryIds}
                onChange={setCategoryIds}
                placeholder={
                  catsLoading ? "Loading categories…" : "Select categories…"
                }
                disabled={catsLoading}
                nothingFoundMessage="No categories found"
              />
            </Field>
          )}
        </Section>

        {/* Image */}
        <Section
          icon={ImageIcon}
          title="Subcategory image"
          description="Upload a thumbnail for this subcategory."
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {image ? (
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border">
                <img
                  src={image}
                  alt="Subcategory"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImage("");
                    setImageFile(null);
                  }}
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
              <p className="text-sm font-medium text-gray-700">
                Drop an image or click to upload
              </p>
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
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Subcategory summary
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium text-gray-800">
                {name || "Not entered"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Slug</dt>
              <dd className="font-mono text-xs text-gray-700">
                /{slug || "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Categories</dt>
              <dd className="max-w-[60%] truncate text-right font-medium text-gray-800">
                {categoryIds.length
                  ? categories
                      .filter((c) => categoryIds.includes(String(c._id)))
                      .map((c) => c.name)
                      .join(", ")
                  : "None"}
              </dd>
            </div>
            <div className="flex justify-between border-t pt-3">
              <dt className="text-gray-500">Image</dt>
              <dd
                className={`font-medium ${
                  image ? "text-emerald-600" : "text-red-600"
                }`}
              >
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
            <Link
              to="/subcategories"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h3 className="text-sm font-semibold">
                {isEdit ? "Edit subcategory" : "New subcategory"}
              </h3>
              <p className="text-xs text-gray-500">
                {isEdit ? "Update subcategory details." : "Create subcategory."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/subcategories")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="subcategory-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Saving..."
                : isEdit
                ? "Save changes"
                : "Create subcategory"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── helpers ──────────────────────────────────────────── */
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