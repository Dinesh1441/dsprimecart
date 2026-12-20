import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Edit, Plus, Trash, Search,
} from "lucide-react";
import { DataGrid, DataGridThemeProvider, GridToolbar, useGridApiRef } from "@opencorestack/opengridx";
import axios from "axios";
import toast from "react-hot-toast";
import { confirmToast } from "../components/ui/confirmToast";

export default function Products() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortModel, setSortModel] = useState([]);

  const apiRef = useGridApiRef();
  const reqIdRef = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));
  }, [debouncedSearch]);

  const fetchProducts = useCallback(async () => {
    const myReq = ++reqIdRef.current;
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
      const res = await axios.get(`${BACKEND_URL}/api/products`, {
        params,
        withCredentials: true,
      });
      if (myReq !== reqIdRef.current) return;
      if (res.data.success) {
        setProducts(res.data.data || []);
        setRowCount(res.data.pagination?.total ?? 0);
      } else {
        toast.error(res.data.message || "Failed to load products");
      }
    } catch (err) {
      if (myReq !== reqIdRef.current) return;
      toast.error(err.response?.data?.message || "Failed to load products");
    } finally {
      if (myReq === reqIdRef.current) setLoading(false);
    }
  }, [BACKEND_URL, paginationModel, debouncedSearch, sortModel]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id) => {
    const toastId = `delete-prod-${id}-${Date.now()}`;
    const ok = await confirmToast({
      toastId,
      title: "Delete this product?",
      message: "The product and all its images will be permanently removed.",
    });
    if (!ok) return;

    toast.loading("Deleting product...", { id: toastId });
    try {
      const res = await axios.delete(`${BACKEND_URL}/api/products/${id}`, {
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success("Product deleted", { id: toastId });
        setProducts((prev) => prev.filter((p) => p._id !== id));
        setRowCount((n) => Math.max(0, n - 1));
        if (products.length === 1 && paginationModel.page > 0) {
          setPaginationModel((m) => ({ ...m, page: m.page - 1 }));
        } else {
          fetchProducts();
        }
      } else {
        toast.error(res.data.message || "Delete failed", { id: toastId });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete", { id: toastId });
    }
  };

  const imgSrc = (p) =>
    !p ? "" : p.startsWith("http") ? p : `${BACKEND_URL}${p}`;

  const columns = useMemo(
    () => [ 
      {
        field: "name",
        headerName: "Product",
        minWidth: 260,
        flex: 1.5,
        renderCell: ({ row }) => (
          <div className="flex items-center gap-3 h-full">
            {row.image ? (
              <img
                src={imgSrc(row.image)}
                alt=""
                className="h-9 w-9 rounded object-cover bg-gray-100"
              />
            ) : (
              <div className="h-9 w-9 rounded bg-gray-100" />
            )}
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{row.name}</p>
              <p className="text-xs text-gray-400 truncate">/{row.slug}</p>
            </div>
          </div>
        ),
      },
      {
        field: "categoryIds",
        headerName: "Categories",
        minWidth: 250,
        sortable: false,
        renderCell: ({ row }) => {
          const cats = row.categoryIds || [];
          if (!cats.length) return <span className="text-xs text-gray-400">—</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {cats.slice(0, 3).map((c) => (
                <span
                  key={c._id}
                  className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                >
                  {c.name}
                </span>
              ))}
              {cats.length > 3 && (
                <span className="text-xs text-gray-500">+{cats.length - 3}</span>
              )}
            </div>
          );
        },
      },
      {
        field: "mrp",
        headerName: "MRP",
        width: 120,
        valueFormatter: ({ value }) => `₹${Number(value || 0).toFixed(2)}`,
      },
      {
        field: "price",
        headerName: "Price",
        width: 120,
        
        valueFormatter: ({ value }) => `₹${Number(value || 0).toFixed(2)}`,
      },
      {
        field: "stock",
        headerName: "Stock",
        width: 130,
        sortable: false,
        renderCell: ({ value }) => {
          const s = Number(value || 0);
          const color =
            s === 0
              ? "bg-red-50 text-red-700"
              : s < 10
              ? "bg-amber-50 text-amber-700"
              : "bg-emerald-50 text-emerald-700";
          return (
            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>
              {s === 0 ? "Out of stock" : `${s} in stock`}
            </span>
          );
        },
      },
         {
        field: "createdAt",
        headerName: "Created At",
        minWidth: 200,
        valueFormatter: ({ value }) => {
          return new Date(value).toLocaleString();
        },
      },
         {
        field: "updatedAt",
        headerName: "updated At",
        minWidth: 200,
        
        valueFormatter: ({ value }) => {
          return new Date(value).toLocaleString();
        },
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
              to={`/products/${row._id}/edit`}
              className="p-2 rounded shadow border hover:bg-gray-100 bg-white"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </Link>
            <button
              onClick={() => handleDelete(row._id)}
              className="p-2 rounded shadow border bg-white hover:bg-red-50 text-red-600"
              title="Delete"
            >
              <Trash className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [BACKEND_URL, products]
  );

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-gray-500">{rowCount} total products</p>
        </div>
        <Link
          to="/products/new"
          className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <div className="mb-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full rounded-md border py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-gray-300"
          />
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <DataGridThemeProvider theme="light">
          <DataGrid
            apiRef={apiRef}
            rows={products}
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