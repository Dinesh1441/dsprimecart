"use client"

import { useEffect, useState } from "react"
import {
  Loader2,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  Check,
} from "lucide-react"
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "@/lib/profile-api"

const EMPTY = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  label: "Home",
  isDefault: false,
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editing, setEditing] = useState(null) // null | "new" | addressId
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await getAddresses()
      setAddresses(res.addresses ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openNew() {
    setForm(EMPTY)
    setEditing("new")
  }

  function openEdit(addr) {
    setForm({ ...EMPTY, ...addr })
    setEditing(addr._id)
  }

  function cancel() {
    setEditing(null)
    setForm(EMPTY)
  }

  async function save(e) {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      if (editing === "new") {
        const res = await addAddress(form)
        setAddresses((prev) => [...prev, res.address])
      } else {
        const res = await updateAddress(editing, form)
        setAddresses((prev) =>
          prev.map((a) => (a._id === editing ? res.address : a))
        )
      }
      cancel()
      // Default flags may have shifted → reload
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    if (!confirm("Delete this address?")) return
    setError("")
    try {
      await deleteAddress(id)
      setAddresses((prev) => prev.filter((a) => a._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Addresses</h1>
        {editing === null && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1 rounded-md bg-black px-3 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" /> Add address
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : addresses.length === 0 && editing === null ? (
        <div className="rounded-xl border bg-white p-10 text-center shadow-sm">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">
            You haven't added any addresses yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className="rounded-xl border bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">
                    {addr.fullName}
                    {addr.isDefault && (
                      <span className="ml-2 rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-medium uppercase text-green-700">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}
                    <br />
                    {addr.city}, {addr.state} - {addr.pincode}
                    <br />
                    {addr.country}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{addr.phone}</p>
                  <p className="mt-1 text-xs uppercase text-slate-400">
                    {addr.label}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(addr)}
                    aria-label="Edit"
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => remove(addr._id)}
                    aria-label="Delete"
                    className="rounded p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor */}
      {editing !== null && (
        <form
          onSubmit={save}
          className="space-y-3 rounded-xl border bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              {editing === "new" ? "New address" : "Edit address"}
            </h2>
            <button
              type="button"
              onClick={cancel}
              aria-label="Close"
              className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Full name *"
              value={form.fullName}
              onChange={(v) => setForm({ ...form, fullName: v })}
            />
            <Field
              label="Phone *"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
            />
            <Field
              label="Line 1 *"
              value={form.line1}
              onChange={(v) => setForm({ ...form, line1: v })}
              className="sm:col-span-2"
            />
            <Field
              label="Line 2"
              value={form.line2}
              onChange={(v) => setForm({ ...form, line2: v })}
              className="sm:col-span-2"
            />
            <Field
              label="City *"
              value={form.city}
              onChange={(v) => setForm({ ...form, city: v })}
            />
            <Field
              label="State *"
              value={form.state}
              onChange={(v) => setForm({ ...form, state: v })}
            />
            <Field
              label="Pincode *"
              value={form.pincode}
              onChange={(v) => setForm({ ...form, pincode: v })}
            />
            <Field
              label="Country"
              value={form.country}
              onChange={(v) => setForm({ ...form, country: v })}
            />
            <Field
              label="Label"
              value={form.label}
              onChange={(v) => setForm({ ...form, label: v })}
            />
            <label className="flex items-center gap-2 self-end text-sm">
              <input
                type="checkbox"
                checked={!!form.isDefault}
                onChange={(e) =>
                  setForm({ ...form, isDefault: e.target.checked })
                }
              />
              Set as default
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Save
            </button>
            <button
              type="button"
              onClick={cancel}
              className="rounded-md border px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function Field({ label, value, onChange, className = "" }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </span>
      <input
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-red-400"
      />
    </label>
  )
}