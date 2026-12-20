import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Edit, Plus, Trash, Download, ChevronDown, Search,
  FileSpreadsheet, FileJson, FileText, X, Loader2, Video, Link2,
  UploadCloud, Check,
} from "lucide-react";
import {
  DataGrid, DataGridThemeProvider, GridToolbar, useGridApiRef,
} from "@opencorestack/opengridx";
import axios from "axios";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { confirmToast } from "../components/ui/confirmToast";

const MAX_MB = 5;
const VALID_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

/* ═══════════════════════════════════════════════════════════
   Searchable paginated Product Combobox (fixed outside-click)
   ═══════════════════════════════════════════════════════════ */
function ProductCombobox({
  value = "",
  onChange,
  disabled = false,
  backendUrl,
  placeholder = "Select a product",
  initialLabel = "",
}) {
  const LIMIT = 10;

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [selectedLabel, setSelectedLabel] = useState(initialLabel);

  const wrapperRef = useRef(null); // 👈 wraps trigger + dropdown
  const reqIdRef = useRef(0);

  /* debounce search */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  /* fetch a page */
  const fetchPage = useCallback(
    async (pageNum, append) => {
      const myReq = ++reqIdRef.current;
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const params = { page: pageNum, limit: LIMIT };
        if (debouncedSearch) params.searchTerm = debouncedSearch;

        const res = await axios.get(`${backendUrl}/api/products`, {
          params,
          withCredentials: true,
        });

        if (myReq !== reqIdRef.current) return;

        const list = res.data.data || [];
        const pag = res.data.pagination;

        setItems((prev) => (append ? [...prev, ...list] : list));
        setHasMore(pag ? !!pag.hasNext : list.length === LIMIT);
        setPage(pageNum);
      } catch (err) {
        if (myReq === reqIdRef.current) {
          console.error("ProductCombobox fetch error:", err);
        }
      } finally {
        if (myReq === reqIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [backendUrl, debouncedSearch]
  );

  /* reset when search changes and dropdown is open */
  useEffect(() => {
    setPage(1);
    setItems([]);
    setHasMore(false);
    if (open) fetchPage(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  /* open handler */
  const handleOpen = () => {
    if (disabled) return;
    setOpen((v) => {
      const next = !v;
      if (next && items.length === 0) fetchPage(1, false);
      return next;
    });
  };

  /* scroll → load more */
  const handleScroll = (e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 40;
    if (nearBottom && hasMore && !loadingMore && !loading) {
      fetchPage(page + 1, true);
    }
  };

  /* select */
  const handleSelect = (item) => {
    onChange?.(item._id);
    setSelectedLabel(item.name);
    setOpen(false);
    setSearch("");
  };

  /* clear */
  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.("");
    setSelectedLabel("");
  };

  /* 👇 click outside + Escape (checks whole wrapper) */
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapperRef}>
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={disabled}
        className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm outline-none hover:border-gray-400 disabled:cursor-not-allowed disabled:bg-gray-50"
      >
        <span
          className={`truncate ${
            selectedLabel ? "text-gray-800" : "text-gray-400"
          }`}
        >
          {selectedLabel || placeholder}
        </span>
        <span className="ml-2 flex items-center gap-1">
          {value && !disabled && (
            <span
              onClick={handleClear}
              className="rounded p-0.5 hover:bg-gray-100"
              title="Clear"
            >
              <X className="h-3.5 w-3.5 text-gray-500" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-[90] mt-1 w-full overflow-hidden rounded-md border bg-white shadow-lg">
          {/* Search */}
          <div className="border-b p-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-md border py-1.5 pl-8 pr-2 text-sm outline-none focus:border-gray-400"
              />
            </div>
          </div>

          {/* List */}
          <div onScroll={handleScroll} className="max-h-64 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-gray-500">
                No products found
              </p>
            ) : (
              <>
                {items.map((p) => {
                  const active = p._id === value;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => handleSelect(p)}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                        active ? "bg-gray-100" : ""
                      }`}
                    >
                      {p.image && (
                        <img
                          src={
                            p.image.startsWith("http")
                              ? p.image
                              : `${backendUrl}${p.image}`
                          }
                          alt={p.name}
                          className="h-8 w-8 rounded border object-cover"
                        />
                      )}
                      <span className="flex-1 truncate">{p.name}</span>
                      {active && (
                        <Check className="h-4 w-4 shrink-0 text-gray-700" />
                      )}
                    </button>
                  );
                })}

                {loadingMore && (
                  <div className="flex items-center justify-center py-3">
                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                  </div>
                )}

                {!hasMore && items.length > 0 && (
                  <p className="px-3 py-2 text-center text-xs text-gray-400">
                    End of results
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Manage Product Video Page
   ═══════════════════════════════════════════════════════════ */
export default function ManageProductVideo() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  /* ── state ─────────────────────────────────────────────── */
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortModel, setSortModel] = useState([]);

  /* modal state */
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [form, setForm] = useState({ productId: "", videoUrl: "" });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  /* drag state for dropzone */
  const [dragActive, setDragActive] = useState(false);

  const apiRef = useGridApiRef();
  const requestIdRef = useRef(0);
  const fileInputRef = useRef(null);

  /* ── debounce search ───────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch]);

  /* ── fetch one page ────────────────────────────────────── */
  const fetchVideos = useCallback(async () => {
    const myReq = ++requestIdRef.current;
    try {
      setLoading(true);

      const params = {
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize,
      };
      if (debouncedSearch) params.searchTerm = debouncedSearch;
      if (sortModel.length) {
        params.sortBy = sortModel[0].field;
        params.sortDir = sortModel[0].sort;
      }

      const res = await axios.get(`${BACKEND_URL}/api/product-videos`, {
        params,
        withCredentials: true,
      });

      if (myReq !== requestIdRef.current) return;

      if (res.data.success) {
        setVideos(res.data.videos || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Unable to fetch videos");
      }
    } catch (err) {
      if (myReq !== requestIdRef.current) return;
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch videos");
    } finally {
      if (myReq === requestIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, debouncedSearch, sortModel]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  /* ── helpers ───────────────────────────────────────────── */
  const formatDate = (v) => (v ? new Date(v).toLocaleString("en-GB") : "");

  const getVideoSrc = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${BACKEND_URL}${url}`;
  };

  const getExportData = (rows) =>
    rows.map((v) => ({
      Product: v.productId?.name || "",
      "Product ID": v.productId?._id || v.productId || "",
      "Video URL": v.videoUrl || "",
      "Created At": formatDate(v.createdAt),
      "Updated At": formatDate(v.updatedAt),
    }));

  /* ── modal handlers ────────────────────────────────────── */
  const openAdd = () => {
    setEditingVideo(null);
    setForm({ productId: "", videoUrl: "" });
    setFile(null);
    setFormError("");
    setDragActive(false);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingVideo(row);
    setForm({
      productId: row.productId?._id || row.productId || "",
      videoUrl: row.videoUrl || "",
    });
    setFile(null);
    setFormError("");
    setDragActive(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingVideo(null);
    setForm({ productId: "", videoUrl: "" });
    setFile(null);
    setFormError("");
    setDragActive(false);
  };

  /* ── validate & set file ───────────────────────────────── */
  const validateAndSetFile = (f) => {
    setFormError("");
    if (!f) return;

    if (!VALID_VIDEO_TYPES.includes(f.type)) {
      setFormError("Only MP4, WebM or MOV videos are allowed.");
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFormError(`Video is too large. Maximum allowed size is ${MAX_MB} MB.`);
      return;
    }

    setFile(f);
    setForm((prev) => ({ ...prev, videoUrl: "" }));
  };

  /* file input change */
  const handleFile = (e) => {
    const f = e.target.files?.[0];
    validateAndSetFile(f);
    e.target.value = "";
  };

  /* ── drag & drop ───────────────────────────────────────── */
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragActive) setDragActive(true);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only deactivate if leaving the dropzone itself, not its children
    if (
      e.currentTarget === e.target ||
      !e.currentTarget.contains(e.relatedTarget)
    ) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) validateAndSetFile(droppedFile);
  };

  /* ── save (add or edit) ────────────────────────────────── */
  const handleSave = async (e) => {
    e?.preventDefault?.();
    setFormError("");

    if (!form.productId) return setFormError("Please select a product.");
    if (!file && !form.videoUrl.trim()) {
      return setFormError("Please upload a video or paste a video URL.");
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("productId", form.productId);

      if (file) {
        formData.append("video", file);
      } else {
        formData.append("videoUrl", form.videoUrl.trim());
      }

      let res;
      if (editingVideo) {
        res = await axios.put(
          `${BACKEND_URL}/api/product-videos/${form.productId}`,
          formData,
          { withCredentials: true }
        );
      } else {
        res = await axios.post(`${BACKEND_URL}/api/product-videos`, formData, {
          withCredentials: true,
        });
      }

      if (res.data.success) {
        toast.success(
          editingVideo ? "Video updated successfully" : "Video added successfully"
        );
        closeModal();
        fetchVideos();
      } else {
        setFormError(res.data.message || "Save failed");
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  /* ── delete ────────────────────────────────────────────── */
  const handleDelete = async (productId) => {
    const toastId = `delete-video-${productId}-${Date.now()}`;

    const ok = await confirmToast({
      toastId,
      title: "Delete this video?",
      message:
        "The video will be permanently removed from this product. This cannot be undone.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    toast.loading("Deleting video...", { id: toastId });

    try {
      const res = await axios.delete(
        `${BACKEND_URL}/api/product-videos/${productId}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success("Video deleted successfully", { id: toastId });

        setVideos((prev) =>
          prev.filter(
            (v) =>
              String(v.productId?._id || v.productId) !== String(productId)
          )
        );
        setRowCount((n) => Math.max(0, n - 1));

        if (videos.length === 1 && paginationModel.page > 0) {
          setPaginationModel((m) => ({ ...m, page: m.page - 1 }));
        } else {
          fetchVideos();
        }
      } else {
        toast.error(res.data.message || "Delete failed", { id: toastId });
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to delete video",
        { id: toastId }
      );
    }
  };

  /* ── columns ───────────────────────────────────────────── */
  const columns = useMemo(
    () => [
      {
        field: "videoUrl",
        headerName: "Preview",
        width: 140,
        sortable: false,
        renderCell: ({ value }) => {
          if (!value)
            return <div className="h-12 w-20 rounded-md border bg-gray-100" />;
          const src = getVideoSrc(value);
          const isExternal = value.startsWith("http");
          return (
            <div className="h-12 w-20 overflow-hidden rounded-md border bg-black">
              {isExternal ? (
                <div className="flex h-full w-full items-center justify-center text-white">
                  <Video className="h-5 w-5" />
                </div>
              ) : (
                <video
                  src={src}
                  className="h-full w-full object-cover"
                  muted
                  playsInline
                  preload="metadata"
                />
              )}
            </div>
          );
        },
      },
      {
        field: "productId",
        headerName: "Product",
        minWidth: 220,
        flex: 2,
        renderCell: ({ row }) => {
          const p = row.productId;
          if (!p || typeof p === "string") {
            return <span className="text-xs text-gray-400">{p || "—"}</span>;
          }
          return (
            <div className="flex items-center gap-2">
              {p.image && (
                <img
                  src={
                    p.image.startsWith("http")
                      ? p.image
                      : `${BACKEND_URL}${p.image}`
                  }
                  alt={p.name}
                  className="h-8 w-8 rounded border object-cover"
                />
              )}
              <span className="line-clamp-1 text-sm font-medium text-gray-800">
                {p.name}
              </span>
            </div>
          );
        },
      },
      {
        field: "videoUrlDisplay",
        headerName: "Video URL",
        minWidth: 260,
        flex: 2,
        sortable: false,
        renderCell: ({ row }) => {
          const url = row.videoUrl || "";
          const isExternal = url.startsWith("http");
          return (
            <div className="flex items-center gap-1">
              {isExternal ? (
                <Link2 className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              ) : (
                <Video className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              )}
              <a
                href={getVideoSrc(url)}
                target="_blank"
                rel="noopener noreferrer"
                className="line-clamp-1 font-mono text-xs text-blue-600 hover:underline"
              >
                {url}
              </a>
            </div>
          );
        },
      },
      {
        field: "createdAt",
        headerName: "Created At",
        width: 170,
        valueFormatter: ({ value }) => formatDate(value),
      },
      {
        field: "_id",
        headerName: "Actions",
        width: 110,
        sortable: false,
        filterable: false,
        pinnable: false,
        hideable: false,
        exportable: false,
        disableColumnMenu: true,
        renderCell: ({ row }) => {
          const pid = row.productId?._id || row.productId;
          return (
            <div className="flex gap-2">
              <button
                onClick={() => openEdit(row)}
                className="rounded border bg-white p-2 shadow hover:bg-gray-100"
                title="Edit video"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(pid)}
                className="rounded border bg-white p-2 text-red-600 shadow hover:bg-red-50"
                title="Delete video"
              >
                <Trash className="h-4 w-4" />
              </button>
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BACKEND_URL, videos]
  );

  /* ── export ────────────────────────────────────────────── */
  const downloadCSV = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No videos to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Product Videos");
    XLSX.writeFile(wb, "product-videos.csv", { bookType: "csv" });
    toast.success("CSV downloaded");
  };

  const downloadExcel = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No videos to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Product Videos");
    XLSX.writeFile(wb, "product-videos.xlsx");
    toast.success("Excel downloaded");
  };

  const downloadJSON = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No videos to export");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-videos.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  };

  const downloadPDF = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No videos to export");
    const doc = new jsPDF("l", "mm", "a4");
    doc.text("Product Videos Report", 14, 15);
    autoTable(doc, {
      head: [["Product", "Product ID", "Video URL", "Created At"]],
      body: data.map((v) => [
        v.Product,
        v["Product ID"],
        v["Video URL"],
        v["Created At"],
      ]),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [31, 41, 55] },
    });
    doc.save("product-videos.pdf");
    toast.success("PDF downloaded");
  };

  const fetchAllForExport = async () => {
    try {
      const params = { page: 1, limit: 10000 };
      if (debouncedSearch) params.searchTerm = debouncedSearch;
      const res = await axios.get(`${BACKEND_URL}/api/product-videos`, {
        params,
        withCredentials: true,
      });
      return res.data.success ? res.data.videos || [] : [];
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch all rows");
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
        rows = videos;
    }

    if (!rows || rows.length === 0) {
      toast.error("No videos available to export");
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

  /* ── render ────────────────────────────────────────────── */
  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manage Product Videos
          </h1>
          <p className="mt-1 text-sm text-gray-500">{rowCount} total videos</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" /> Add Product Video
        </button>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search videos..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full rounded-md border py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-gray-300"
          />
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
            rows={videos}
            columns={columns}
            getRowId={(row) => row._id}
            loading={loading}
            pagination
            paginationMode="server"
            rowCount={rowCount}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 25, 50, 100]}
            sortingMode="server"
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            filterMode="server"
            checkboxSelection
            disableRowSelectionOnClick
            slots={{ toolbar: GridToolbar }}
            pinnedColumns={{ right: ["_id"] }}
            className="w-full"
          />
        </DataGridThemeProvider>
      </div>

      {/* ── Add / Edit Modal ────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-[111] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg max-h-[90vh]  overflow-scroll  rounded-xl bg-white shadow-2xl scrollbar-hide">
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-3">
              <h2 className="text-base font-semibold">
                {editingVideo ? "Edit Product Video" : "Add Product Video"}
              </h2>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSave} className="space-y-4 px-5 py-4">
              {/* Product */}
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  Product *
                </label>
                <ProductCombobox
                  value={form.productId}
                  onChange={(productId) => setForm({ ...form, productId })}
                  disabled={!!editingVideo}
                  backendUrl={BACKEND_URL}
                  placeholder="Search and select a product"
                  initialLabel={
                    editingVideo?.productId &&
                    typeof editingVideo.productId === "object"
                      ? editingVideo.productId.name
                      : ""
                  }
                />
              </div>

              {/* Upload OR URL with drag & drop */}
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  Video (upload max {MAX_MB} MB or paste URL) *
                </label>

                <div
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
                    dragActive
                      ? "border-gray-900 bg-gray-100"
                      : "border-gray-300 bg-gray-50 hover:border-gray-400"
                  }`}
                >
                  <UploadCloud
                    className={`mb-2 h-6 w-6 ${
                      dragActive ? "text-gray-900" : "text-gray-400"
                    }`}
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {file
                      ? file.name
                      : dragActive
                      ? "Drop the video here"
                      : "Click to upload or drag & drop"}
                  </span>
                  <span className="mt-1 text-xs text-gray-500">
                    MP4, WebM, MOV · up to {MAX_MB} MB
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleFile}
                    className="hidden"
                  />
                </div>

                {file && (
                  <div className="mt-2 flex items-center justify-between rounded-md bg-gray-50 px-3 py-2 text-xs">
                    <span className="truncate text-gray-700">
                      {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="ml-2 rounded p-1 text-gray-500 hover:bg-gray-200"
                      title="Remove file"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="my-2 flex items-center gap-2 text-xs text-gray-400">
                  <div className="h-px flex-1 bg-gray-200" /> OR{" "}
                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => {
                    setForm({ ...form, videoUrl: e.target.value });
                    if (e.target.value) setFile(null);
                  }}
                  placeholder="https://example.com/video.mp4"
                  disabled={!!file}
                  className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-gray-400 disabled:bg-gray-50"
                />
              </div>

              {/* Preview */}
              {(file || form.videoUrl) && (
                <div className="overflow-hidden rounded-lg border bg-black">
                  <video
                    src={
                      file
                        ? URL.createObjectURL(file)
                        : form.videoUrl.startsWith("http")
                        ? form.videoUrl
                        : `${BACKEND_URL}${form.videoUrl}`
                    }
                    controls
                    playsInline
                    className="aspect-video w-full object-contain"
                  />
                </div>
              )}

              {formError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </p>
              )}
            </form>

            {/* Footer */}
            <div className="flex justify-end gap-2 border-t bg-gray-50 px-5 py-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-md border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingVideo ? "Save Changes" : "Add Video"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}