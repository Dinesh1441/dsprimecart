import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Edit, Plus, Trash, Download, ChevronDown, Search,
  FileSpreadsheet, FileJson, FileText,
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

export default function ManageSubcategory() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  /* ── state ─────────────────────────────────────────────── */
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortModel, setSortModel] = useState([]);

  const apiRef = useGridApiRef();
  const requestIdRef = useRef(0);

  /* ── debounce search ───────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch]);

  /* ── fetch one page ────────────────────────────────────── */
  const fetchSubcategories = useCallback(async () => {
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

      const res = await axios.get(`${BACKEND_URL}/api/subcategories`, {
        params,
        withCredentials: true,
      });

      if (myReq !== requestIdRef.current) return;

      if (res.data.success) {
        setSubcategories(res.data.data || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Unable to fetch subcategories");
      }
    } catch (err) {
      if (myReq !== requestIdRef.current) return;
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch subcategories");
    } finally {
      if (myReq === requestIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, debouncedSearch, sortModel]);

  useEffect(() => {
    fetchSubcategories();
  }, [fetchSubcategories]);

  /* ── helpers ───────────────────────────────────────────── */
  const formatDate = (v) => (v ? new Date(v).toLocaleString("en-GB") : "");

  // Subcategories come populated: categories: [{ _id, name, slug }]
  const getExportData = (rows) =>
    rows.map((s) => ({
      Name: s.name || "",
      Slug: s.slug || "",
      Categories: (s.categories || []).map((c) => c.name).join(", "),
      Description: s.description || "",
      "Created At": formatDate(s.createdAt),
      "Updated At": formatDate(s.updatedAt),
    }));

  /* ── delete ────────────────────────────────────────────── */
 const handleDelete = async (id) => {
  const toastId = `delete-subcat-${id}-${Date.now()}`;

  const ok = await confirmToast({
    toastId,
    title: "Delete this subcategory?",
    message:
      "The subcategory and its image will be permanently removed. This cannot be undone.",
    confirmLabel: "Delete",
    cancelLabel: "Cancel",
  });
  if (!ok) return;

  // Morph the same toast → no fade-in of a new card
  toast.loading("Deleting subcategory...", { id: toastId });

  try {
    const res = await axios.delete(
      `${BACKEND_URL}/api/subcategories/${id}`,
      { withCredentials: true }
    );

    if (res.data.success) {
      toast.success("Subcategory deleted successfully", { id: toastId });

      // Optimistic remove
      setSubcategories((prev) => prev.filter((s) => s._id !== id));
      setRowCount((n) => Math.max(0, n - 1));

      // If the page is now empty, step back; otherwise refetch to refill
      if (subcategories.length === 1 && paginationModel.page > 0) {
        setPaginationModel((m) => ({ ...m, page: m.page - 1 }));
      } else {
        fetchSubcategories();
      }
    } else {
      toast.error(res.data.message || "Delete failed", { id: toastId });
    }
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to delete subcategory",
      { id: toastId }
    );
  }
};
  /* ── columns ───────────────────────────────────────────── */
  const columns = useMemo(
    () => [
      {
        field: "image",
        headerName: "Image",
        width: 90,
        sortable: false,
        renderCell: ({ value }) =>
          value ? (
            <img
              src={value.startsWith("http") ? value : `${BACKEND_URL}${value}`}
              alt="Subcategory"
              className="w-10 h-10 rounded-md object-cover"
            />
          ) : (
            <div className="bg-gray-100 w-10 h-10 border rounded-md" />
          ),
      },
      { field: "name", headerName: "Name", minWidth: 180, flex: 1 },
      {
        field: "slug",
        headerName: "Slug",
        minWidth: 160,
        flex: 1,
        renderCell: ({ value }) => (
          <span className="font-mono text-xs text-gray-600">/{value}</span>
        ),
      },
      {
        field: "categories",
        headerName: "Categories",
        minWidth: 220,
        flex: 2,
        sortable: false,
        renderCell: ({ row }) => {
          const cats = row.categories || [];
          if (!cats.length) return <span className="text-xs text-gray-400">—</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {cats.map((c) => (
                <span
                  key={c._id}
                  className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                >
                  {c.name}
                </span>
              ))}
            </div>
          );
        },
      },
      {
        field: "description",
        headerName: "Description",
        minWidth: 220,
        flex: 2,
        sortable: false,
        renderCell: ({ value }) => (
          <span className="line-clamp-2 text-sm text-gray-700">{value}</span>
        ),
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
        renderCell: ({ row }) => (
          <div className="flex gap-2">
            <Link
              to={`/subcategories/edit/${row._id}`}
              className="p-2 rounded shadow border hover:bg-gray-100 bg-white"
              title="Edit subcategory"
            >
              <Edit className="w-4 h-4" />
            </Link>
            <button
              onClick={() => handleDelete(row._id)}
              className="p-2 rounded shadow border bg-white hover:bg-red-50 text-red-600"
              title="Delete subcategory"
            >
              <Trash className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [BACKEND_URL, subcategories]
  );

  /* ── export ────────────────────────────────────────────── */
  const downloadCSV = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No subcategories to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Subcategories");
    XLSX.writeFile(wb, "subcategories.csv", { bookType: "csv" });
    toast.success("CSV downloaded");
  };

  const downloadExcel = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No subcategories to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Subcategories");
    XLSX.writeFile(wb, "subcategories.xlsx");
    toast.success("Excel downloaded");
  };

  const downloadJSON = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No subcategories to export");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "subcategories.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  };

  const downloadPDF = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No subcategories to export");
    const doc = new jsPDF("l", "mm", "a4");
    doc.text("Subcategories Report", 14, 15);
    autoTable(doc, {
      head: [["Name", "Slug", "Categories", "Description", "Created At"]],
      body: data.map((s) => [s.Name, s.Slug, s.Categories, s.Description, s["Created At"]]),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [31, 41, 55] },
    });
    doc.save("subcategories.pdf");
    toast.success("PDF downloaded");
  };

  const fetchAllForExport = async () => {
    try {
      const params = { page: 1, limit: 10000 };
      if (debouncedSearch) params.searchTerm = debouncedSearch;
      const res = await axios.get(`${BACKEND_URL}/api/subcategories`, {
        params,
        withCredentials: true,
      });
      return res.data.success ? res.data.data || [] : [];
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch all rows");
      return [];
    }
  };

  const handleExport = async (type) => {
    setExportOpen(false);

    let rows = [];
    switch (type) {
      case "page": rows = apiRef.current.getVisibleRows(); break;
      case "selected": rows = apiRef.current.getSelectedRows(); break;
      case "all": rows = await fetchAllForExport(); break;
      default: rows = subcategories;
    }

    if (!rows || rows.length === 0) {
      toast.error("No subcategories available to export");
      return;
    }

    switch (type) {
      case "excel": downloadExcel(rows); break;
      case "json": downloadJSON(rows); break;
      case "pdf": downloadPDF(rows); break;
      default: downloadCSV(rows);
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
          <h1 className="text-2xl font-bold tracking-tight">Manage Subcategories</h1>
          <p className="mt-1 text-sm text-gray-500">{rowCount} total Subcategories</p>
        </div>
        <Link
          to="/subcategories/new"
          className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" /> Add Subcategory
        </Link>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search subcategories..."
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
            <div className="absolute right-0 top-11 z-50 w-64 rounded-md border bg-white shadow-lg py-1">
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
            rows={subcategories}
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
    </div>
  );
}