import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Edit,
  Plus,
  Trash,
  Download,
  ChevronDown,
  Search,
  FileSpreadsheet,
  FileJson,
  FileText,
} from "lucide-react";
import {
  DataGrid,
  DataGridThemeProvider,
  GridToolbar,
  useGridApiRef,
} from "@opencorestack/opengridx";
import axios from "axios";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { confirmToast } from "../components/ui/confirmToast";

export default function ManageCategory() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  /* ── state ─────────────────────────────────────────────── */
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    page: 0, // grid is 0-indexed
    pageSize: 10,
  });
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

  // reset to first page when search changes
  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch]);

  /* ── fetch one page ────────────────────────────────────── */
  const fetchCategories = useCallback(async () => {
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

      const res = await axios.get(`${BACKEND_URL}/api/categories`, {
        params,
        withCredentials: true,
      });

      if (myReq !== requestIdRef.current) return;

      if (res.data.success) {
        setCategories(res.data.data || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Unable to fetch categories");
      }
    } catch (err) {
      if (myReq !== requestIdRef.current) return;
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch categories");
    } finally {
      if (myReq === requestIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, debouncedSearch, sortModel]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /* ── helpers ───────────────────────────────────────────── */
  const formatDate = (v) => (v ? new Date(v).toLocaleString("en-GB") : "");

  const getExportData = (rows) =>
    rows.map((c) => ({
      Name: c.name || "",
      Slug: c.slug || "",
      Description: c.description || "",
      "Created At": formatDate(c.createdAt),
      "Updated At": formatDate(c.updatedAt),
    }));

  /* ── delete ────────────────────────────────────────────── */
  const handleDelete = async (id) => {
  const ok = await confirmToast({
    title: "Delete this category?",
    message: "The category and its image will be permanently removed.",
  });
  if (!ok) return;

  await toast.promise(
    axios.delete(`${BACKEND_URL}/api/categories/${id}`, {
      withCredentials: true,
    }),
    {
      loading: "Deleting category...",
      success: (res) => res.data.message || "Category deleted",
      error: (err) =>
        err.response?.data?.message || "Failed to delete category",
    }
  );

  // Optimistic UI update — safe to run after promise resolves
  setCategories((prev) => prev.filter((c) => c._id !== id));
  setRowCount((n) => Math.max(0, n - 1));

  if (categories.length === 1 && paginationModel.page > 0) {
    setPaginationModel((m) => ({ ...m, page: m.page - 1 }));
  } else {
    fetchCategories();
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
              alt="Category"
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
        minWidth: 180,
        flex: 1,
        renderCell: ({ value }) => (
          <span className="font-mono text-xs text-gray-600">/{value}</span>
        ),
      },
      {
        field: "description",
        headerName: "Description",
        minWidth: 260,
        flex: 2,
        sortable: false,
        renderCell: ({ value }) => (
          <span className="line-clamp-2 text-sm text-gray-700">{value}</span>
        ),
      },
      {
        field: "createdAt",
        headerName: "Created At",
        width: 180,
        valueFormatter: ({ value }) => formatDate(value),
      },
      {
        field: "updatedAt",
        headerName: "Updated At",
        width: 180,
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
              to={`/categories/edit/${row._id}`}
              className="p-2 rounded shadow border hover:bg-gray-100 bg-white"
              title="Edit category"
            >
              <Edit className="w-4 h-4" />
            </Link>
            <button
              onClick={() => handleDelete(row._id)}
              className="p-2 rounded shadow border bg-white hover:bg-red-50 text-red-600"
              title="Delete category"
            >
              <Trash className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [BACKEND_URL]
  );

  /* ── export ────────────────────────────────────────────── */
  const downloadCSV = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No categories to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Categories");
    XLSX.writeFile(wb, "categories.csv", { bookType: "csv" });
    toast.success("CSV downloaded");
  };

  const downloadExcel = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No categories to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Categories");
    XLSX.writeFile(wb, "categories.xlsx");
    toast.success("Excel downloaded");
  };

  const downloadJSON = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No categories to export");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "categories.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  };

  const downloadPDF = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No categories to export");
    const doc = new jsPDF("l", "mm", "a4");
    doc.text("Categories Report", 14, 15);
    autoTable(doc, {
      head: [["Name", "Slug", "Description", "Created At", "Updated At"]],
      body: data.map((c) => [
        c.Name,
        c.Slug,
        c.Description,
        c["Created At"],
        c["Updated At"],
      ]),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [31, 41, 55] },
    });
    doc.save("categories.pdf");
    toast.success("PDF downloaded");
  };

  // Fetch ALL rows (matching search) — used for "All (…)" export options
  const fetchAllForExport = async () => {
    try {
      const params = { page: 1, limit: 10000 };
      if (debouncedSearch) params.searchTerm = debouncedSearch;
      const res = await axios.get(`${BACKEND_URL}/api/categories`, {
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
        rows = categories;
    }

    if (!rows || rows.length === 0) {
      toast.error("No categories available to export");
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
          <h1 className="text-2xl font-bold tracking-tight">Manage Categories</h1>
          <p className="mt-1 text-sm text-gray-500">
            {rowCount} total Categories
          </p>
        </div>
        <Link
          to="/categories/new"
          className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" /> Add Category
        </Link>
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search categories..."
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
            <div className="absolute right-0 top-11 z-101 w-64 rounded-md border bg-white shadow-lg py-1">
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
  rows={categories}
  columns={columns}
  getRowId={(row) => row._id}
  loading={loading}

  // Pagination
  pagination
  paginationMode="server"
  rowCount={rowCount}
  paginationModel={paginationModel}
  onPaginationModelChange={setPaginationModel}
  pageSizeOptions={[10, 25, 50, 100]}

  // Sorting
  sortingMode="server"
  sortModel={sortModel}
  onSortModelChange={setSortModel}

  // Filtering
  filterMode="server"

  checkboxSelection
  disableRowSelectionOnClick

  slots={{
    toolbar: GridToolbar
  }}

  pinnedColumns={{
    right: ["_id"]
  }}

  className="w-full"
/>
        </DataGridThemeProvider>
      </div>
    </div>
  );
}