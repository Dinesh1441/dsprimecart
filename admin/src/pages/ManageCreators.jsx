import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Download, ChevronDown, Search, FileSpreadsheet, FileJson, FileText,
  Eye, Wallet, Users, IndianRupee, ExternalLink,
} from "lucide-react";
import {
  DataGrid, DataGridThemeProvider, GridToolbar, useGridApiRef,
} from "@opencorestack/opengridx";
import axios from "axios";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ManageCreators() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  const navigate = useNavigate();

  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const apiRef = useGridApiRef();
  const requestIdRef = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch]);

  const fetchCreators = useCallback(async () => {
    const myReq = ++requestIdRef.current;
    try {
      setLoading(true);
      const params = {
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize,
      };
      if (debouncedSearch) params.searchTerm = debouncedSearch;

      const res = await axios.get(`${BACKEND_URL}/api/creators`, {
        params,
        withCredentials: true,
      });

      if (myReq !== requestIdRef.current) return;

      if (res.data.success) {
        setCreators(res.data.creators || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Unable to fetch creators");
      }
    } catch (err) {
      if (myReq !== requestIdRef.current) return;
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch creators");
    } finally {
      if (myReq === requestIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, debouncedSearch]);

  useEffect(() => {
    fetchCreators();
  }, [fetchCreators]);

  const formatDate = (v) => (v ? new Date(v).toLocaleString("en-GB") : "");

  const getExportData = (rows) =>
    rows.map((c) => ({
      Name: c.name || "",
      Email: c.email || "",
      Phone: c.phone || "",
      "Referral Code": c.referralCode || "",
      Reels: c.reelCount ?? 0,
      "Wallet Balance": c.walletBalance ?? 0,
      "Total Earned": c.totalEarned ?? 0,
      "Pending Earnings": c.pendingEarnings ?? 0,
      "Payout Type": c.payoutMethod?.type || "",
      "Created At": formatDate(c.createdAt),
    }));

  const downloadCSV = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No creators to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Creators");
    XLSX.writeFile(wb, "creators.csv", { bookType: "csv" });
    toast.success("CSV downloaded");
  };

  const downloadExcel = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No creators to export");
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Creators");
    XLSX.writeFile(wb, "creators.xlsx");
    toast.success("Excel downloaded");
  };

  const downloadJSON = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No creators to export");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "creators.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  };

  const downloadPDF = (rows) => {
    const data = getExportData(rows);
    if (!data.length) return toast.error("No creators to export");
    const doc = new jsPDF("l", "mm", "a4");
    doc.text("Creators Report", 14, 15);
    autoTable(doc, {
      head: [["Name", "Email", "Phone", "Reels", "Wallet", "Earned", "Pending"]],
      body: data.map((c) => [
        c.Name,
        c.Email,
        c.Phone,
        c.Reels,
        `₹${c["Wallet Balance"]}`,
        `₹${c["Total Earned"]}`,
        `₹${c["Pending Earnings"]}`,
      ]),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [31, 41, 55] },
    });
    doc.save("creators.pdf");
    toast.success("PDF downloaded");
  };

  const fetchAllForExport = async () => {
    try {
      const params = { page: 1, limit: 10000 };
      if (debouncedSearch) params.searchTerm = debouncedSearch;
      const res = await axios.get(`${BACKEND_URL}/api/creators`, {
        params,
        withCredentials: true,
      });
      return res.data.success ? res.data.creators || [] : [];
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch all creators");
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
        rows = creators;
    }
    if (!rows || rows.length === 0) {
      toast.error("No creators available to export");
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

  const columns = useMemo(
    () => [
      {
        field: "name",
        headerName: "Creator",
        minWidth: 200,
        flex: 1,
        renderCell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-800">
              {row.name || "—"}
            </p>
            <p className="truncate text-xs text-gray-500">{row.email}</p>
          </div>
        ),
      },
      {
        field: "phone",
        headerName: "Phone",
        width: 140,
        renderCell: ({ value }) => (
          <span className="text-sm text-gray-700">{value || "—"}</span>
        ),
      },
      {
        field: "reelCount",
        headerName: "Reels",
        width: 90,
        renderCell: ({ value }) => (
          <span className="inline-flex items-center gap-1 text-sm font-medium">
            <Users className="h-3.5 w-3.5 text-gray-400" />
            {value ?? 0}
          </span>
        ),
      },
      {
        field: "walletBalance",
        headerName: "Wallet",
        width: 120,
        renderCell: ({ value }) => (
          <span className="text-sm font-semibold text-green-700">
            ₹{Number(value ?? 0).toFixed(2)}
          </span>
        ),
      },
      {
        field: "totalEarned",
        headerName: "Total Earned",
        width: 130,
        renderCell: ({ value }) => (
          <span className="text-sm font-semibold">
            ₹{Number(value ?? 0).toFixed(2)}
          </span>
        ),
      },
      {
        field: "pendingEarnings",
        headerName: "Pending",
        width: 120,
        renderCell: ({ value }) => (
          <span className="text-sm text-amber-700">
            ₹{Number(value ?? 0).toFixed(2)}
          </span>
        ),
      },
      {
        field: "payoutMethod",
        headerName: "Payout",
        width: 140,
        sortable: false,
        renderCell: ({ row }) => {
          const pm = row.payoutMethod;
          if (!pm?.type) return <span className="text-xs text-gray-400">—</span>;
          return (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium capitalize">
              <Wallet className="h-3 w-3" />
              {pm.type}
            </span>
          );
        },
      },
      {
        field: "createdAt",
        headerName: "Joined",
        width: 150,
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
          <Link
            to={`/creators/${row._id}`}
            className="inline-flex items-center rounded border bg-white p-2 shadow hover:bg-gray-100"
            title="View creator"
          >
            <Eye className="h-4 w-4" />
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Creators</h1>
          <p className="mt-1 text-sm text-gray-500">{rowCount} total creators</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search creators..."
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

      <div className="w-full overflow-hidden">
        <DataGridThemeProvider theme="light">
          <DataGrid
            apiRef={apiRef}
            rows={creators}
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
    </div>
  );
}