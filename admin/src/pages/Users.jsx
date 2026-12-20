
import React, { useState, useMemo, useEffect } from 'react'
import { Link } from "react-router-dom"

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
    Columns3
} from "lucide-react"

import {
    DataGrid,
    DataGridThemeProvider,
    GridToolbar,
    useGridApiRef,
    exportToCsv
} from '@opencorestack/opengridx'

import axios from 'axios'
import toast from 'react-hot-toast'

import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'


function Users() {

    const BACKEND_URL =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"

    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)

    const [exportOpen, setExportOpen] = useState(false)
    const [searchText, setSearchText] = useState('')

    const apiRef = useGridApiRef()


    // Fetch users
    const fetchUsers = async () => {
        try {
            setLoading(true)

            const response = await axios.get(
                `${BACKEND_URL}/api/users/all`
            )

            if (response.data.success) {
                setUsers(response.data.data || [])
            } else {
                toast.error(response.data.message || "Unable to fetch users")
            }

        } catch (error) {
            console.error(error)

            toast.error(
                error.response?.data?.message || "Failed to fetch users"
            )

        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        fetchUsers()
    }, [])


    // Format date
    const formatDate = (value) => {
        if (!value) return ''

        return new Date(value).toLocaleString('en-GB')
    }


    // Format user data for export
    const getExportData = (rows) => {

        return rows.map(user => ({
            Name: user.name || '',
            Email: user.email || '',
            Phone: user.phone ? `+91${user.phone}` : '',
            Role: user.role || '',
            Status: user.status || '',
            'Created At': formatDate(user.createdAt),
            'Updated At': formatDate(user.updatedAt)
        }))

    }


    // Grid columns
    const columns = useMemo(() => [

        {
            field: "image",
            headerName: "Image",
            width: 100,
            sortable: false,

            renderCell: ({ value }) => (

                value ? (
                    <img
                        src={`${BACKEND_URL}${value}`}
                        alt="User"
                        className="w-10 h-10 rounded-md object-cover"
                    />
                ) : (
                    <div className="bg-gray-100 w-10 h-10 border rounded-md" />
                )

            )
        },

        {
            field: "name",
            headerName: "Name",
            minWidth: 160,
            flex: 1
        },

        {
            field: "email",
            headerName: "Email ID",
            minWidth: 200,
            flex: 1
        },

        {
            field: "phone",
            headerName: "Phone",
            minWidth: 140,

            valueFormatter: ({ value }) =>
                value ? '+91' + value : ''
        },

        {
            field: "role",
            headerName: "Role",
            width: 140,

            renderCell: ({ value }) => {

                const roles = {
                    super_admin: "Super Admin",
                    admin: "Admin",
                    sales_person: "Salesperson"
                }

                return roles[value] || ''
            }
        },

        {
            field: "status",
            headerName: "Status",
            width: 120,

            renderCell: ({ value }) => {

                const color =
                    value === 'inactive'
                        ? "bg-red-50 text-red-700"
                        : "bg-emerald-50 text-emerald-700"

                return (
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${color} capitalize`}>
                        {value}
                    </span>
                )
            }
        },

        {
            field: "createdAt",
            headerName: "Created At",
            width: 190,

            valueFormatter: ({ value }) =>
                formatDate(value)
        },

        {
            field: "updatedAt",
            headerName: "Updated At",
            width: 190,

            valueFormatter: ({ value }) =>
                formatDate(value)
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
                        to={`/users/edit/${row._id}`}
                        className="p-2 rounded shadow border hover:bg-gray-100 bg-white"
                        title="Edit user"
                    >
                        <Edit className="w-4 h-4" />
                    </Link>

                    <button
                        onClick={() => handleDelete(row._id)}
                        className="p-2 rounded shadow border bg-white hover:bg-red-50 text-red-600"
                        title="Delete user"
                    >
                        <Trash className="w-4 h-4" />
                    </button>

                </div>

            )
        }

    ], [BACKEND_URL])


    // Delete user
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this user?"
        )

        if (!confirmDelete) return

        try {

            // Replace with your actual backend delete endpoint
            const response = await axios.delete(
                `${BACKEND_URL}api/users/delete/${id}`
            )

            if (response.data.success) {

                toast.success("User deleted successfully")

                setUsers(prev =>
                    prev.filter(user => user._id !== id)
                )

            } else {

                toast.error(response.data.message || "Delete failed")

            }

        } catch (error) {

            toast.error(
                error.response?.data?.message || "Failed to delete user"
            )

        }
    }


    // Get rows for export
    const getRowsForExport = (type) => {

        switch (type) {

            case "page":
                return apiRef.current.getVisibleRows()

            case "selected":
                return apiRef.current.getSelectedRows()

            case "filtered":
                return apiRef.current.getAllFilteredRows()

            case "all":
                return users

            default:
                return []
        }

    }


    // Download CSV
    const downloadCSV = (rows) => {

        const data = getExportData(rows)

        if (!data.length) {
            toast.error("No users to export")
            return
        }

        const worksheet = XLSX.utils.json_to_sheet(data)

        const workbook = XLSX.utils.book_new()

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Users"
        )

        XLSX.writeFile(workbook, "users.csv", {
            bookType: "csv"
        })

        toast.success("CSV downloaded")
    }


    // Download Excel
    const downloadExcel = (rows) => {

        const data = getExportData(rows)

        if (!data.length) {
            toast.error("No users to export")
            return
        }

        const worksheet = XLSX.utils.json_to_sheet(data)

        const workbook = XLSX.utils.book_new()

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Users"
        )

        XLSX.writeFile(workbook, "users.xlsx")

        toast.success("Excel downloaded")
    }


    // Download JSON
    const downloadJSON = (rows) => {

        const data = getExportData(rows)

        if (!data.length) {
            toast.error("No users to export")
            return
        }

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        )

        const url = URL.createObjectURL(blob)

        const a = document.createElement("a")

        a.href = url
        a.download = "users.json"

        a.click()

        URL.revokeObjectURL(url)

        toast.success("JSON downloaded")
    }


    // Download PDF
    const downloadPDF = (rows) => {

        const data = getExportData(rows)

        if (!data.length) {
            toast.error("No users to export")
            return
        }

        const doc = new jsPDF('l', 'mm', 'a4')

        doc.text("Users Report", 14, 15)

        autoTable(doc, {

            head: [[
                "Name",
                "Email",
                "Phone",
                "Role",
                "Status",
                "Created At"
            ]],

            body: data.map(user => [
                user.Name,
                user.Email,
                user.Phone,
                user.Role,
                user.Status,
                user["Created At"]
            ]),

            startY: 22,

            styles: {
                fontSize: 8
            },

            headStyles: {
                fillColor: [31, 41, 55]
            }

        })

        doc.save("users.pdf")

        toast.success("PDF downloaded")
    }


    // Export handler
    const handleExport = (type) => {

        let rows = []

        if (["page", "selected", "filtered", "all"].includes(type)) {
            rows = getRowsForExport(type)
        }

        if (type === "json") rows = users
        if (type === "excel") rows = users
        if (type === "pdf") rows = users
        if (type === "csv") rows = users

        if (!rows || rows.length === 0) {
            toast.error("No users available to export")
            return
        }

        switch (type) {

            case "page":
            case "selected":
            case "filtered":
            case "all":
            case "csv":
                downloadCSV(rows)
                break

            case "excel":
                downloadExcel(rows)
                break

            case "json":
                downloadJSON(rows)
                break

            case "pdf":
                downloadPDF(rows)
                break

            default:
                break
        }

        setExportOpen(false)
    }


    // Export options
    const exportOptions = [

        {
            label: "Current Page (CSV)",
            type: "page",
            icon: FileText
        },

        {
            label: "Selected Users (CSV)",
            type: "selected",
            icon: FileText
        },

        {
            label: "Filtered Users (CSV)",
            type: "filtered",
            icon: FileText
        },

        {
            label: "All Users (CSV)",
            type: "all",
            icon: FileText
        },

        {
            label: "All Users (Excel)",
            type: "excel",
            icon: FileSpreadsheet
        },

        {
            label: "All Users (JSON)",
            type: "json",
            icon: FileJson
        },

        {
            label: "All Users (PDF)",
            type: "pdf",
            icon: FileText
        }

    ]


    return (

        <div className="w-full">

            {/* Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-bold tracking-tight">
                        Manage Users
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        {users.length} total users
                    </p>

                </div>

                <Link
                    to="/users/new"
                    className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                    <Plus className="h-4 w-4" />
                    Add User
                </Link>

            </div>


            {/* Toolbar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                {/* Search */}
                <div className="relative w-full sm:w-80">

                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        className="w-full rounded-md border py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-gray-300"
                    />

                </div>


                {/* Export */}
                <div className="relative">

                    <button
                        onClick={() => setExportOpen(!exportOpen)}
                        className="flex items-center gap-2 rounded-md border bg-white px-4 py-2 text-sm hover:bg-gray-50"
                    >

                        <Download size={16} />

                        Export

                        <ChevronDown size={15} />

                    </button>


                    {exportOpen && (

                        <div className="absolute  right-0 top-11 z-101 w-64 rounded-md border bg-white shadow-lg py-1">

                            {exportOptions.map(option => {

                                const Icon = option.icon

                                return (

                                    <button
                                        key={option.type}
                                        onClick={() => handleExport(option.type)}
                                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-gray-100"
                                    >

                                        <Icon size={16} />

                                        {option.label}

                                    </button>

                                )

                            })}

                        </div>

                    )}

                </div>

            </div>


            {/* Data Grid */}
            <div className="w-full overflow-hidden">

                <DataGridThemeProvider theme="light">

                    <DataGrid

                        apiRef={apiRef}

                        rows={users}
                        columns={columns}

                        getRowId={(row) => row._id}

                        loading={loading}

                        pagination
                        pageSize={10}
                        pageSizeOptions={[10, 25, 50, 100]}

                        checkboxSelection
                        disableRowSelectionOnClick

                        slots={{
                            toolbar: GridToolbar
                        }}

                        pinnedColumns={{
                            right: ['_id']
                        }}

                        filterModel={{
                            items: [],
                            quickFilterValues: searchText
                                ? [searchText]
                                : []
                        }}

                        className="w-full"

                    />

                </DataGridThemeProvider>

            </div>

        </div>

    )

}

export default Users
