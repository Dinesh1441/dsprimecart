import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Save,
  User,
  Mail,
  Phone,
  Shield,
  Image as ImageIcon,
  UploadCloud,
  X,
  Eye,
  EyeOff,
  AlertCircle,
  UserCheck,
} from "lucide-react"
import { useDropzone } from "react-dropzone"
import axios from "axios"
import toast from "react-hot-toast"

export default function ManageUsers() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const userRoles = [
    { label: "Super Admin", value: "super_admin" },
    { label: "Admin", value: "admin" },
    { label: "Salesperson", value: "sales_person" },
  ]

  // ---------------------------------------------------------------
  // Form state
  // ---------------------------------------------------------------
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [profileImage, setProfileImage] = useState("")
  const [imageFile, setImageFile] = useState(null)
  const [role, setRole] = useState("sales_person")
  const [status, setStatus] = useState("active")

  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Loading / fetch state
  const [loading, setLoading] = useState(isEdit)
  const [initial, setInitial] = useState(null)

  // ---------------------------------------------------------------
  // Fetch user (edit mode only)
  // ---------------------------------------------------------------
  useEffect(() => {
    let cancelled = false

    async function fetchUser() {
      if (!id) {
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        const res = await axios.get(`${BACKEND_URL}/api/users/${id}`)

        if (cancelled) return

        if (res.data.success) {
          console.log(res.data)
          setInitial(res.data.data)
        } else {
          toast.error(res?.data?.message || "Failed to fetch user.")
          setInitial(null)
        }
      } catch (error) {
        if (cancelled) return
        console.error("Fetch user error:", error)
        toast.error(
          error.response?.data?.message || "Failed to fetch user."
        )
        setInitial(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchUser()

    return () => {
      cancelled = true
    }
  }, [id, BACKEND_URL])

  // ---------------------------------------------------------------
  // Populate form once data arrives
  // ---------------------------------------------------------------
  useEffect(() => {
    if (!initial) return

    setName(initial.name ?? "")
    setEmail(initial.email ?? "")
    setPhone(initial.phone ?? "")
    setProfileImage(`${BACKEND_URL}${initial.image}` ?? "")
    setRole(initial.role ?? "sales_person")
    setStatus(initial.status ?? "active")
    // Note: password intentionally left blank
  }, [initial])

  // ---------------------------------------------------------------
  // Redirect if edit mode and user not found (AFTER loading finishes)
  // ---------------------------------------------------------------
  useEffect(() => {
    if (isEdit && !loading && initial == null) {
      navigate("/users", { replace: true })
    }
  }, [isEdit, loading, initial, navigate])

  // ---------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------
  function validate() {
    const e = {}

    if (!name.trim()) e.name = "Name is required."

    if (!email.trim()) {
      e.email = "Email is required."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.email = "Enter a valid email address."
    }

    if (!isEdit && !password.trim()) {
      e.password = "Password is required."
    }

    if (password && password.length < 8) {
      e.password = "Password must be at least 8 characters."
    }

    return e
  }

  // ---------------------------------------------------------------
  // Image handling
  // ---------------------------------------------------------------
  function handleImage(acceptedFiles) {
    const file = acceptedFiles[0]
    if (!file) return

    setImageFile(file)

    const reader = new FileReader()
    reader.onload = (e) => {
      setProfileImage(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleImage,
    accept: { "image/*": [] },
    multiple: false,
  })

  // ---------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------
  async function handleSubmit(e) {
    e.preventDefault()

    const validationErrors = validate()
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      document
        .querySelector("[data-error='true']")
        ?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }

    setSaving(true)

    try {
      const formData = new FormData()

      formData.append("name", name.trim())
      formData.append("email", email.trim())
      formData.append("phone", phone.trim())
      formData.append("role", role)
      formData.append("status", status)

      if (password) {
        formData.append("password", password)
      }

      if (imageFile) {
        formData.append("files", imageFile)
      }

      let response

      if (isEdit) {
        response = await axios.put(
          `${BACKEND_URL}/api/users/${id}`,
          formData
        )
      } else {
        response = await axios.post(
          `${BACKEND_URL}/api/users`,
          formData
        )
      }

      toast.success(
        response.data.message || "User saved successfully."
      )

      navigate("/users")
    } catch (error) {
      console.error("Save user error:", error)
      toast.error(
        error.response?.data?.message || "Failed to save user."
      )
    } finally {
      setSaving(false)
    }
  }

  // ---------------------------------------------------------------
  // Loading guard
  // ---------------------------------------------------------------
  if (isEdit && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
          <p className="text-sm text-gray-500">Loading user...</p>
        </div>
      </div>
    )
  }

  if (isEdit && !initial) return null

  // ---------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------
  return (
    <div className="min-h-full">
      {/* Sticky Header */}
      <div className="z-10 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link
              to="/users"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              aria-label="Back to users"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {isEdit ? "Edit user" : "Add user"}
              </h1>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? "Update user account details."
                  : "Create a new system user."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/users")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="user-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Saving..."
                : isEdit
                ? "Save changes"
                : "Create user"}
            </button>
          </div>
        </div>
      </div>

      <form
        id="user-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-6xl px-3 pb-28"
      >
        {/* Basic Information */}
        <Section
          icon={User}
          title="Basic information"
          description="User name and contact information."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Full name" error={errors.name} required>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="input"
              />
            </Field>

            <Field
              label="Email address"
              error={errors.email}
              required
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="input"
              />
            </Field>

            <Field
              label="Phone number"
              hint="Optional contact number."
            >
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
                className="input"
              />
            </Field>

            <Field
              label="Password"
              error={errors.password}
              required={!isEdit}
              hint={
                isEdit
                  ? "Leave blank to keep the existing password."
                  : "Minimum 8 characters."
              }
            >
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isEdit ? "Enter new password" : "Enter password"
                  }
                  className="input pr-11"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </Field>
          </div>
        </Section>

        {/* Profile Image */}
        <Section
          icon={ImageIcon}
          title="Profile image"
          description="Upload a profile picture for this user."
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {profileImage ? (
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border">
                <img
                  src={profileImage}
                  alt="User profile"
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    setProfileImage("")
                    setImageFile(null)
                  }}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1.5 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border bg-gray-50 text-gray-400">
                <User className="h-12 w-12" />
              </div>
            )}

            <div
              {...getRootProps()}
              className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragActive
                  ? "border-gray-900 bg-gray-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input {...getInputProps()} />

              <UploadCloud className="mb-2 h-8 w-8 text-gray-400" />

              <p className="text-sm font-medium text-gray-700">
                Drop an image or click to upload
              </p>

              <p className="text-xs text-gray-400">
                PNG, JPG, WEBP
              </p>
            </div>
          </div>
        </Section>

        {/* Role & Permissions */}
        <Section
          icon={Shield}
          title="Role & permissions"
          description="Assign the appropriate access level."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="User role" required>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="input"
              >
                {userRoles.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Account status" required>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="input"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
        </Section>

        {/* Summary */}
        <div className="rounded-xl border bg-white p-5 mt-2">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Account summary
          </h3>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium text-gray-800">
                {name || "Not entered"}
              </dd>
            </div>

            <div className="flex justify-between">
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium text-gray-800">
                {email || "Not entered"}
              </dd>
            </div>

            <div className="flex justify-between">
              <dt className="text-gray-500">Role</dt>
              <dd className="font-medium">{role}</dd>
            </div>

            <div className="flex justify-between border-t pt-3">
              <dt className="text-gray-500">Status</dt>
              <dd
                className={`font-medium ${
                  status === "Active"
                    ? "text-emerald-600"
                    : "text-red-600"
                }`}
              >
                {status}
              </dd>
            </div>
          </dl>
        </div>
      </form>

      {/* Sticky Bottom Save Bar */}
      <div className="sticky bottom-0 z-10 border-2 rounded-lg border-black bg-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <Link
              to="/users"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            <div>
              <h3 className="text-sm font-semibold">
                {isEdit ? "Edit user" : "New user"}
              </h3>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? "Update account details."
                  : "Create user account."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/users")}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="user-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Saving..."
                : isEdit
                ? "Save changes"
                : "Create user"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* Helper components */

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="border-b bg-white py-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
          <Icon className="h-4 w-4" />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900">
            {title}
          </h2>

          {description && (
            <p className="text-xs text-gray-500">{description}</p>
          )}
        </div>
      </div>

      {children}
    </section>
  )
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
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  )
}