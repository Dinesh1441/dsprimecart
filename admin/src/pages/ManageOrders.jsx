import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Download, ChevronDown, Search, FileSpreadsheet, FileJson, FileText,
  Eye, X, Loader2, Truck, PackageCheck, PackageX, Clock,
} from "lucide-react";
import {
  DataGrid, DataGridThemeProvider, GridToolbar, useGridApiRef,
} from "@opencorestack/opengridx";
import axios from "axios";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "confirmed", label: "Confirmed", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "shipped", label: "Shipped", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { value: "delivered", label: "Delivered", color: "bg-green-50 text-green-700 border-green-200" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-50 text-red-700 border-red-200" },
];

const PAYMENT_STATUS = {
  pending: "text-amber-700 bg-amber-50 border-amber-200",
  paid: "text-green-700 bg-green-50 border-green-200",
  failed: "text-red-700 bg-red-50 border-red-200",
  refunded: "text-slate-700 bg-slate-50 border-slate-200",
};

export default function ManageOrders() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  /* ── state ─────────────────────────────────────────────── */
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");

  // View modal
  const [viewing, setViewing] = useState(null);
  // Status update in-flight
  const [updatingId, setUpdatingId] = useState(null);

  const apiRef = useGridApiRef();
  const requestIdRef = useRef(0);

  /* ── debounce search ───────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch, statusFilter, paymentFilter]);

  /* ── fetch one page ────────────────────────────────────── */
  const fetchOrders = useCallback(async () => {
    const myReq = ++requestIdRef.current;
    try {
      setLoading(true);

      const params = {
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize,
      };
      if (statusFilter) params.status = statusFilter;
      if (paymentFilter) params.paymentStatus = paymentFilter;

      const res = await axios.get(`${BACKEND_URL}/api/orders`, {
        params,
        withCredentials: true,
      });

      if (myReq !== requestIdRef.current) return;

      if (res.data.success) {
        setOrders(res.data.orders || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Unable to fetch orders");
      }
    } catch (err) {
      if (myReq !== requestIdRef.current) return;
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch orders");
    } finally {
      if (myReq === requestIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, statusFilter, paymentFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  /* ── helpers ───────────────────────────────────────────── */
  const formatDate = (v) => (v ? new Date(v).toLocaleString("en-GB") : "");

  const statusBadge = (status) => {
    const opt = STATUS_OPTIONS.find((s) => s.value === status);
    return (
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
          opt?.color || "bg-slate-50 text-slate-600 border-slate-200"
        }`}
      >
        {status}
      </span>
    );
  };

  const paymentBadge = (status) => (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
        PAYMENT_STATUS[status] || "bg-slate-50 text-slate-600 border-slate-200"
      }`}
    >
      {status}
    </span>
  );

  /* ── update status ─────────────────────────────────────── */
  const handleStatusChange = async (orderId, newStatus) => {
    const toastId = `order-status-${orderId}`;
    setUpdatingId(orderId);
    toast.loading("Updating status...", { id: toastId });
    try {
      const res = await axios.put(
        `${BACKEND_URL}/api/orders/${orderId}/status`,
        { status: newStatus },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(`Order marked as ${newStatus}`, { id: toastId });
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, status: newStatus } : o
          )
        );
        if (newStatus === "delivered") {
          toast.success(
            "Commission will be credited to the creator after 5 days.",
            { duration: 4000 }
          );
        }
      } else {
        toast.error(res.data.message || "Update failed", { id: toastId });
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update status",
        { id: toastId }
      );
    } finally {
      setUpdatingId(null);
    }
  };

  /* ── export data ───────────────────────────────────────── */
  const getExportData = (rows) =>
    rows.map((o) => ({
      "Order Number": o.orderNumber || "",
      Customer: o.user?.name || "",
      Email: o.user?.email || "",
      Phone: o.user?.phone || "",
      Items: (o.items || [])
        .map((i) => `${i.name} × ${i.quantity}`)
        .join(", "),
      Subtotal: o.subtotal ?? 0,
      Total: o.total ?? 0,
      Payment: `${o.paymentMethod} · ${o.paymentStatus}`,
      Status: o.status,
      "Referral Code": o.referral?.code || "",
      Referrer: o.referral?.referrerId?.name || "",
      Commission: o.referral?.commissionEarned ?? 0,
      Credited: o.referral?.commissionCredited ? "Yes" : "No",
      "Delivered At": formatDate(o.deliveredAt),
      "Created At": formatDate(o.createdAt),
    }));

  const downloadCSV = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No orders to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    XLSX.writeFile(wb, "orders.csv", { bookType: "csv" });
    toast.success("CSV downloaded");
  };

  const downloadExcel = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No orders to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    XLSX.writeFile(wb, "orders.xlsx");
    toast.success("Excel downloaded");
  };

  const downloadJSON = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No orders to export");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  };

  const downloadPDF = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No orders to export");
    const doc = new jsPDF("l", "mm", "a4");
    doc.text("Orders Report", 14, 15);
    autoTable(doc, {
      head: [
        ["Order #", "Customer", "Phone", "Total", "Payment", "Status", "Referral", "Commission"],
      ],
      body: data.map((o) => [
        o["Order Number"],
        o.Customer,
        o.Phone,
        `₹${o.Total}`,
        o.Payment,
        o.Status,
        o["Referral Code"],
        `₹${o.Commission}`,
      ]),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [31, 41, 55] },
    });
    doc.save("orders.pdf");
    toast.success("PDF downloaded");
  };

  const fetchAllForExport = async () => {
    try {
      const params = { page: 1, limit: 10000 };
      if (statusFilter) params.status = statusFilter;
      if (paymentFilter) params.paymentStatus = paymentFilter;
      const res = await axios.get(`${BACKEND_URL}/api/orders`, {
        params,
        withCredentials: true,
      });
      return res.data.success ? res.data.orders || [] : [];
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch all orders");
      return [];
    }
  };

  const handleExport = async (type) => {
    setExportOpen(false);
    let rows = [];
    switch (type) {
      case "page":
        rows = apiRef.current.getVisibleRows();
        break;
      case "selected":
        rows = apiRef.current.getSelectedRows();
        break;
      case "all":
        rows = await fetchAllForExport();
        break;
      default:
        rows = orders;
    }

    if (!rows || rows.length === 0) {
      toast.error("No orders available to export");
      return;
    }

    switch (type) {
      case "excel":
        downloadExcel(rows);
        break;
      case "json":
        downloadJSON(rows);
        break;
      case "pdf":
        downloadPDF(rows);
        break;
      default:
        downloadCSV(rows);
    }
  };

  const exportOptions = [
    { label: "Current Page (CSV)", type: "page", icon: FileText },
    { label: "Selected Rows (CSV)", type: "selected", icon: FileText },
    { label: "All Matching (CSV)", type: "all", icon: FileText },
    { label: "Current Page (Excel)", type: "excel", icon: FileSpreadsheet },
    { label: "Current Page (JSON)", type: "json", icon: FileJson },
    { label: "Current Page (PDF)", type: "pdf", icon: FileText },
  ];

  /* ── columns ───────────────────────────────────────────── */
  const columns = useMemo(
    () => [
      {
        field: "orderNumber",
        headerName: "Order #",
        width: 150,
        renderCell: ({ value, row }) => (
          <button
            onClick={() => setViewing(row)}
            className="font-mono text-xs font-semibold text-blue-600 hover:underline"
          >
            {value}
          </button>
        ),
      },
      {
        field: "user",
        headerName: "Customer",
        minWidth: 180,
        flex: 1,
        renderCell: ({ row }) => {
          const u = row.user;
          if (!u || typeof u === "string")
            return <span className="text-xs text-gray-400">{u || "—"}</span>;
          return (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-800">
                {u.name || "—"}
              </p>
              <p className="truncate text-xs text-gray-500">{u.email || u.phone}</p>
            </div>
          );
        },
      },
      {
        field: "items",
        headerName: "Items",
        minWidth: 120,
        sortable: false,
        renderCell: ({ row }) => (
          <span className="text-sm text-gray-700">
            {row.items?.length || 0} item{(row.items?.length || 0) !== 1 ? "s" : ""}
          </span>
        ),
      },
      {
        field: "total",
        headerName: "Total",
        width: 110,
        renderCell: ({ value }) => (
          <span className="text-sm font-semibold">₹{Number(value).toFixed(2)}</span>
        ),
      },
      {
        field: "paymentMethod",
        headerName: "Payment",
        width: 150,
        renderCell: ({ row }) => (
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase text-gray-500">
              {row.paymentMethod}
            </span>
            {paymentBadge(row.paymentStatus)}
          </div>
        ),
      },
      {
        field: "status",
        headerName: "Status",
        width: 190,
        renderCell: ({ row }) => (
          <div className="flex items-center gap-2">
            {statusBadge(row.status)}
            <select
              value={row.status}
              disabled={updatingId === row._id}
              onChange={(e) => handleStatusChange(row._id, e.target.value)}
              className="rounded border bg-white px-1.5 py-1 text-xs outline-none focus:border-gray-400 disabled:opacity-50"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ),
      },
      {
        field: "referral",
        headerName: "Referral",
        minWidth: 160,
        sortable: false,
        renderCell: ({ row }) => {
          const r = row.referral;
          if (!r?.referrerId)
            return <span className="text-xs text-gray-400">—</span>;
          const name =
            typeof r.referrerId === "object"
              ? r.referrerId.name
              : "Referrer";
          return (
            <div className="text-xs">
              <p className="font-medium text-gray-800">{name}</p>
              <p className="font-mono text-[10px] text-gray-500">
                {r.code} · ₹{r.commissionEarned ?? 0}
                {r.commissionCredited ? (
                  <span className="ml-1 text-green-600">✓ paid</span>
                ) : (
                  <span className="ml-1 text-amber-600">hold</span>
                )}
              </p>
            </div>
          );
        },
      },
      {
        field: "createdAt",
        headerName: "Date",
        width: 160,
        valueFormatter: ({ value }) => formatDate(value),
      },
      {
        field: "_id",
        headerName: "View",
        width: 80,
        sortable: false,
        filterable: false,
        pinnable: false,
        hideable: false,
        exportable: false,
        disableColumnMenu: true,
        renderCell: ({ row }) => (
          <button
            onClick={() => setViewing(row)}
            className="rounded border bg-white p-2 shadow hover:bg-gray-100"
            title="View order"
          >
            <Eye className="h-4 w-4" />
          </button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orders, updatingId]
  );

  /* ── render ────────────────────────────────────────────── */
  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Orders</h1>
          <p className="mt-1 text-sm text-gray-500">{rowCount} total orders</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full rounded-md border py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-md border bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="">All payment</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="relative">
          <button
            onClick={() => setExportOpen((v) => !v)}
            className="flex items-center gap-2 rounded-md border bg-white px-4 py-2 text-sm hover:bg-gray-50"
          >
            <Download size={16} /> Export <ChevronDown size={15} />
          </button>
          {exportOpen && (
            <div className="absolute right-0 top-11 z-50 w-64 rounded-md border bg-white py-1 shadow-lg">
              {exportOptions.map((o) => {
                const Icon = o.icon;
                return (
                  <button
                    key={o.type}
                    onClick={() => handleExport(o.type)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-gray-100"
                  >
                    <Icon size={16} /> {o.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="w-full overflow-hidden">
        <DataGridThemeProvider theme="light">
          <DataGrid
            apiRef={apiRef}
            rows={orders}
            columns={columns}
            getRowId={(row) => row._id}
            loading={loading}
            pagination
            paginationMode="server"
            rowCount={rowCount}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 25, 50, 100]}
            filterMode="server"
            checkboxSelection
            disableRowSelectionOnClick
            slots={{ toolbar: GridToolbar }}
            pinnedColumns={{ right: ["_id"] }}
            className="w-full"
          />
        </DataGridThemeProvider>
      </div>

      {/* ── Order Details Modal ───────────────────────────── */}
      {viewing && (
        <OrderDetailsModal
          order={viewing}
          backendUrl={BACKEND_URL}
          onClose={() => setViewing(null)}
          onStatusChange={(status) => {
            handleStatusChange(viewing._id, status);
            setViewing({ ...viewing, status });
          }}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Order Details Modal
   ═══════════════════════════════════════════════════════════ */
function OrderDetailsModal({ order, backendUrl, onClose, onStatusChange }) {
  const [updating, setUpdating] = useState(false);
  const formatDate = (v) =>
    v ? new Date(v).toLocaleString("en-GB") : "—";

  const setStatus = async (status) => {
    setUpdating(true);
    await onStatusChange(status);
    setUpdating(false);
  };

  return (
    <div
      className="fixed inset-0 z-[111] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <div>
            <h2 className="text-base font-semibold">
              Order #{order.orderNumber}
            </h2>
            <p className="text-xs text-gray-500">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Customer */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Customer
            </h3>
            <div className="rounded-lg border bg-gray-50 p-3 text-sm">
              <p className="font-medium">{order.user?.name || "—"}</p>
              <p className="text-gray-600">{order.user?.email}</p>
              {order.user?.phone && <p className="text-gray-600">{order.user.phone}</p>}
            </div>
          </section>

          {/* Shipping Address */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Shipping Address
            </h3>
            <div className="rounded-lg border bg-gray-50 p-3 text-sm">
              <p className="font-medium">{order.address?.fullName}</p>
              <p className="text-gray-600">
                {order.address?.line1}
                {order.address?.line2 ? `, ${order.address.line2}` : ""}
                <br />
                {order.address?.city}, {order.address?.state} - {order.address?.pincode}
                <br />
                {order.address?.country}
              </p>
              <p className="mt-1 text-gray-600">{order.address?.phone}</p>
            </div>
          </section>

          {/* Items */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Items
            </h3>
            <ul className="space-y-2 rounded-lg border bg-white p-3">
              {order.items?.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  {item.image && (
                    <img
                      src={
                        item.image.startsWith("http")
                          ? item.image
                          : `${backendUrl}${item.image}`
                      }
                      alt={item.name}
                      className="h-10 w-10 rounded border object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      ₹{item.price} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* Summary */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Payment Summary
            </h3>
            <div className="space-y-1 rounded-lg border bg-gray-50 p-3 text-sm">
              <Row label="Subtotal" value={`₹${(order.subtotal ?? 0).toFixed(2)}`} />
              {order.discount > 0 && (
                <Row label="Discount" value={`-₹${order.discount.toFixed(2)}`} />
              )}
              <Row label="Shipping" value={`₹${(order.shipping ?? 0).toFixed(2)}`} />
              <div className="border-t pt-1">
                <Row
                  label="Total"
                  value={`₹${(order.total ?? 0).toFixed(2)}`}
                  bold
                />
              </div>
              <p className="pt-1 text-xs text-gray-500">
                {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (Razorpay)"} ·{" "}
                <span className="capitalize">{order.paymentStatus}</span>
              </p>
            </div>
          </section>

          {/* Referral */}
          {order.referral?.referrerId && (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Creator Commission
              </h3>
              <div className="rounded-lg border bg-amber-50 p-3 text-sm">
                <p className="font-medium">
                  {typeof order.referral.referrerId === "object"
                    ? order.referral.referrerId.name
                    : "Referrer"}
                </p>
                <p className="text-xs text-gray-600">
                  Code: <span className="font-mono">{order.referral.code}</span>
                </p>
                <p className="text-xs text-gray-600">
                  Commission: <b>₹{order.referral.commissionEarned ?? 0}</b>{" "}
                  {order.referral.commissionCredited ? (
                    <span className="text-green-600">· Credited ✓</span>
                  ) : (
                    <span className="text-amber-600">
                      · Held for 5 days after delivery
                    </span>
                  )}
                </p>
              </div>
            </section>
          )}

          {/* Status controls */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Update Status
            </h3>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  disabled={updating || order.status === opt.value}
                  onClick={() => setStatus(opt.value)}
                  className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition ${
                    order.status === opt.value
                      ? opt.color + " cursor-default"
                      : "border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
                  }`}
                >
                  {opt.value === "shipped" && <Truck className="h-3.5 w-3.5" />}
                  {opt.value === "delivered" && <PackageCheck className="h-3.5 w-3.5" />}
                  {opt.value === "cancelled" && <PackageX className="h-3.5 w-3.5" />}
                  {opt.value === "pending" && <Clock className="h-3.5 w-3.5" />}
                  {opt.label}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? "font-semibold" : "text-gray-600"}>{label}</span>
      <span className={bold ? "font-bold" : ""}>{value}</span>
    </div>
  );
}