import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import { Box, Button, Chip, FormControl, Grid, InputAdornment, InputLabel, MenuItem, Select, TextField, Tooltip, Typography, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useDataGrid } from "@refinedev/mui";
import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";
import { DealershipStatus } from "@/types/dealership";
import { CreateDialog } from "../../components/create-dialog";
import { DealershipContact } from "../../components/dealership-contact";
import { DealershipGridActions } from "../../components/dealership-grid-actions";
import { DealershipStatusChip } from "../../components/status-chip";
import { DealershipFields, DealershipHeaders } from "../../constants";
import { styles } from "./styles";
export const DealershipList = () => {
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
                field: DealershipFields.NAME,
                operator: "contains",
                value: searchValue.trim(),
            });
        }
        if (statusValue) {
            filters.push({
                field: DealershipFields.STATUS,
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
    const columns = useMemo(() => [
        {
            field: DealershipFields.NAME,
            headerName: DealershipHeaders[DealershipFields.NAME],
            minWidth: 200,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: "dms",
            headerName: "DMS",
            minWidth: 120,
            flex: 0.8,
            align: "left",
            headerAlign: "left",
            renderCell: ({ row }) => {
                const dms = row.dms;
                if (!dms)
                    return "-";
                return (_jsx(Chip, { label: dms.name, size: "small", variant: "outlined", sx: {
                        borderRadius: 1,
                        backgroundColor: "background.paper",
                    } }));
            },
        },
        {
            field: DealershipFields.OEMS,
            headerName: DealershipHeaders[DealershipFields.OEMS],
            minWidth: 200,
            flex: 1.5,
            align: "left",
            headerAlign: "left",
            renderCell: ({ value }) => {
                if (!value || !Array.isArray(value) || value.length === 0)
                    return "-";
                const oemNames = value
                    .map((oem) => oem.name)
                    .sort()
                    .join(", ");
                return (_jsx(Tooltip, { title: oemNames, arrow: true, children: _jsx(Typography, { variant: "body2", sx: {
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                        }, children: oemNames }) }));
            },
        },
        {
            field: DealershipFields.LOCATION,
            headerName: DealershipHeaders[DealershipFields.LOCATION],
            minWidth: 180,
            flex: 1,
            align: "left",
            headerAlign: "left",
            renderCell: ({ value }) => {
                if (!value)
                    return "-";
                return (_jsx(Tooltip, { title: value, arrow: true, children: _jsx(Typography, { variant: "body2", sx: {
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                        }, children: value }) }));
            },
        },
        {
            field: DealershipFields.ADMIN_USER,
            headerName: DealershipHeaders[DealershipFields.ADMIN_USER],
            minWidth: 250,
            flex: 1.2,
            align: "left",
            headerAlign: "left",
            renderCell: ({ row }) => (_jsx(DealershipContact, { value: row.adminUser })),
        },
        {
            field: DealershipFields.CREATED_AT,
            headerName: DealershipHeaders[DealershipFields.CREATED_AT],
            minWidth: 100,
            flex: 0.8,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (_jsx(CreatedAt, { value: value })),
        },
        {
            field: DealershipFields.STATUS,
            headerName: DealershipHeaders[DealershipFields.STATUS],
            minWidth: 100,
            flex: 0.8,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (_jsx(DealershipStatusChip, { value: value })),
        },
        {
            field: "actions",
            headerName: "Actions",
            minWidth: 180,
            flex: 1,
            sortable: false,
            align: "right",
            headerAlign: "right",
            renderCell: ({ row }) => (_jsx(DealershipGridActions, { id: row.id, status: row.status, onSuccess: async () => {
                    await tableQuery.refetch();
                }, dealershipName: row.name })),
        },
    ], [tableQuery]);
    const isLoading = tableQuery.isLoading;
    const hasData = (tableQuery.data?.data?.length || 0) > 0;
    const hasSearchFilter = searchValue.trim().length > 0;
    const hasStatusFilter = statusFilter !== "";
    const hasFilters = hasSearchFilter || hasStatusFilter;
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: { mb: 3 }, children: _jsxs(Grid, { container: true, spacing: 2, alignItems: "center", children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(TextField, { value: searchValue, onChange: handleSearchChange, placeholder: "Search by name", size: "small", fullWidth: true, sx: {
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
                                }, children: [_jsx(InputLabel, { children: "Status" }), _jsxs(Select, { value: statusFilter, onChange: handleStatusChange, label: "Status", children: [_jsx(MenuItem, { value: "", children: "All Statuses" }), _jsx(MenuItem, { value: DealershipStatus.PENDING_APPROVAL, children: "Pending Approval" }), _jsx(MenuItem, { value: DealershipStatus.APPROVED, children: "Approved" }), _jsx(MenuItem, { value: DealershipStatus.REJECTED, children: "Rejected" }), _jsx(MenuItem, { value: DealershipStatus.BLOCKED, children: "Blocked" })] })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 12, md: 6, sx: { display: "flex", justifyContent: "flex-end" }, children: _jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(AddIcon, {}), sx: { borderRadius: 1, textTransform: "none" }, onClick: () => setCreateDialogOpen(true), children: "New dealership" }) })] }) }), !isLoading && !hasData && (_jsx(EmptyState, { icon: _jsx(WarningFilledIcon, {}), title: hasFilters ? "No matching dealerships" : "No dealerships added yet", description: hasFilters
                    ? `No dealerships found matching your filters. Try adjusting your search terms or clear the filters to see all dealerships.`
                    : "You haven't added any dealerships to your account yet. Once you do, they'll be listed here for you to manage and configure.", ...(!hasFilters && {
                    actionTitle: "+ New Dealership",
                    onAction: () => setCreateDialogOpen(true),
                }) })), hasData && (_jsx(DataGrid, { ...dataGridProps, columns: columns, sx: styles.dataGrid, disableColumnMenu: true, disableRowSelectionOnClick: true, autoHeight: true })), _jsx(CreateDialog, { open: createDialogOpen, onClose: () => setCreateDialogOpen(false), onSuccess: async () => {
                    setCreateDialogOpen(false);
                    await tableQuery.refetch();
                } })] }));
};
