import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import { Box, Button, Chip, FormControl, Grid, InputAdornment, InputLabel, MenuItem, Select, TextField, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useDataGrid } from "@refinedev/mui";
import { EmptyState } from "@/components/empty-state";
import { CreateDialog } from "../../components/create-dialog";
import { StatusChip } from "../../components/status-chip";
import { UserGridActions } from "../../components/user-grid-actions";
import { styles } from "./styles";
// Helper function to format role names for display
const formatRoleName = (roleName) => {
    return roleName
        .replace(/_/g, " ")
        .split(" ")
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ")
        .replace(/^(Dealer Edge|Dealership)\s+/, "");
};
// Helper function to get role color
const getRoleColor = (roleName) => {
    const cleanRoleName = formatRoleName(roleName).toLowerCase();
    if (cleanRoleName.includes("super admin"))
        return "error";
    if (cleanRoleName.includes("owner"))
        return "primary";
    if (cleanRoleName.includes("staff"))
        return "info";
    return "default";
};
export const UsersList = () => {
    const [searchValue, setSearchValue] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const { dataGridProps, tableQuery, setFilters } = useDataGrid({
        pagination: {
            pageSize: 25,
        },
        queryOptions: {
            refetchOnWindowFocus: true,
        },
    });
    const updateFilters = (searchValue, statusValue) => {
        const filters = [];
        if (searchValue.trim()) {
            filters.push({
                field: "email",
                operator: "contains",
                value: searchValue.trim(),
            });
        }
        if (statusValue) {
            filters.push({
                field: "status",
                operator: "eq",
                value: statusValue,
            });
        }
        setFilters(filters);
    };
    const handleSearchChange = (event) => {
        const value = event.target.value;
        setSearchValue(value);
        updateFilters(value, statusFilter);
    };
    const handleStatusChange = (event) => {
        const value = event.target.value;
        setStatusFilter(value);
        updateFilters(searchValue, value);
    };
    const isLoading = tableQuery.isLoading;
    const hasData = (tableQuery.data?.data?.length || 0) > 0;
    const hasSearchFilter = searchValue.trim().length > 0;
    const hasStatusFilter = statusFilter !== "";
    const hasFilters = hasSearchFilter || hasStatusFilter;
    const columns = [
        {
            field: "name",
            headerName: "Name",
            flex: 1,
            renderCell: (params) => {
                const firstName = params.row?.firstName || "";
                const lastName = params.row?.lastName || "";
                return `${firstName} ${lastName}`.trim();
            },
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "role",
            headerName: "Role",
            flex: 1,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => {
                const roleName = params.row?.role?.name;
                if (!roleName)
                    return "-";
                return (_jsx(Chip, { label: formatRoleName(roleName), color: getRoleColor(roleName), size: "small" }));
            },
        },
        {
            field: "status",
            headerName: "Status",
            flex: 1,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => _jsx(StatusChip, { value: params.value }),
        },
        {
            field: "actions",
            headerName: "Actions",
            flex: 1,
            align: "right",
            headerAlign: "right",
            renderCell: (params) => (_jsx(UserGridActions, { id: params.row.id, status: params.row.status, onSuccess: async () => {
                    await tableQuery.refetch();
                }, userName: `${params.row.firstName || ""} ${params.row.lastName || ""}`.trim() })),
        },
    ];
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: { mb: 3 }, children: _jsxs(Grid, { container: true, spacing: 2, alignItems: "center", children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(TextField, { value: searchValue, onChange: handleSearchChange, placeholder: "Search by name or email ...", size: "small", fullWidth: true, sx: {
                                    "& .MuiOutlinedInput-root": {
                                        backgroundColor: "background.paper",
                                        borderRadius: 1,
                                    },
                                }, InputProps: {
                                    startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { sx: { color: "action.active" } }) })),
                                } }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsxs(FormControl, { fullWidth: true, size: "small", sx: {
                                    "& .MuiOutlinedInput-root": {
                                        backgroundColor: "background.paper",
                                        borderRadius: 1,
                                    },
                                }, children: [_jsx(InputLabel, { children: "Status" }), _jsxs(Select, { value: statusFilter, onChange: handleStatusChange, label: "Status", children: [_jsx(MenuItem, { value: "", children: "All Statuses" }), _jsx(MenuItem, { value: "PENDING", children: "Pending" }), _jsx(MenuItem, { value: "ACTIVE", children: "Active" }), _jsx(MenuItem, { value: "BLOCKED", children: "Blocked" }), _jsx(MenuItem, { value: "INACTIVE", children: "Inactive" })] })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 12, md: 6, sx: { display: "flex", justifyContent: "flex-end" }, children: _jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(AddIcon, {}), onClick: () => setCreateDialogOpen(true), sx: { borderRadius: 1, textTransform: "none" }, children: "New user" }) })] }) }), !isLoading && !hasData && (_jsx(EmptyState, { icon: _jsx(WarningFilledIcon, {}), title: hasFilters ? "No matching users" : "No users yet", description: hasFilters
                    ? `No users found matching your filters. Try adjusting your search terms or clear the filters to see all users.`
                    : "You haven't added any users yet. Once you invite users, they will appear here and you'll be able to manage them from this page.", actionTitle: !hasFilters ? "+ New User" : undefined, onAction: !hasFilters ? () => setCreateDialogOpen(true) : undefined })), hasData && (_jsx(DataGrid, { ...dataGridProps, columns: columns, autoHeight: true, disableColumnMenu: true, disableRowSelectionOnClick: true, sx: styles.dataGrid })), _jsx(CreateDialog, { open: createDialogOpen, onClose: () => setCreateDialogOpen(false), onSuccess: async () => {
                    await tableQuery.refetch();
                } })] }));
};
