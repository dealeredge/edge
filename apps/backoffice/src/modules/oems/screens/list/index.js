import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import { Box, Button, FormControl, Grid, InputAdornment, InputLabel, MenuItem, Select, TextField, Tooltip, Typography, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useDataGrid } from "@refinedev/mui";
import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";
import { CreateDialog } from "../../components/create-dialog";
import { OEMBrandIntegrationStatusChip } from "../../components/integration-status-chip";
import { OEMBrandGridActions } from "../../components/oem-brand-grid-actions";
import { OEMBrandFields, OEMBrandHeaders } from "../../constants";
import { styles } from "./styles";
export const OEMBrandList = () => {
    const [searchValue, setSearchValue] = useState("");
    const [integrationFilter, setIntegrationFilter] = useState("");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const { dataGridProps, tableQuery, setFilters } = useDataGrid({
        resource: "oems",
        pagination: {
            pageSize: 25,
        },
        queryOptions: {
            refetchOnWindowFocus: true,
        },
    });
    const updateFilters = (search, integration) => {
        const filters = [];
        // Add search filters if search value exists
        if (search.trim()) {
            filters.push({
                field: OEMBrandFields.NAME,
                operator: "contains",
                value: search.trim(),
            }, {
                field: OEMBrandFields.INTERNAL_NAME,
                operator: "contains",
                value: search.trim(),
            }, {
                field: OEMBrandFields.DESCRIPTION,
                operator: "contains",
                value: search.trim(),
            });
        }
        // Add integration filter if selected
        if (integration) {
            filters.push({
                field: OEMBrandFields.IS_INTEGRATED,
                operator: "eq",
                value: integration === "true",
            });
        }
        setFilters(filters);
    };
    const handleSearchChange = (event) => {
        const value = event.target.value;
        setSearchValue(value);
        updateFilters(value, integrationFilter);
    };
    const handleIntegrationFilterChange = (value) => {
        setIntegrationFilter(value);
        updateFilters(searchValue, value);
    };
    const columns = useMemo(() => [
        {
            field: OEMBrandFields.NAME,
            headerName: OEMBrandHeaders[OEMBrandFields.NAME],
            minWidth: 200,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: OEMBrandFields.INTERNAL_NAME,
            headerName: OEMBrandHeaders[OEMBrandFields.INTERNAL_NAME],
            minWidth: 150,
            flex: 0.8,
            align: "left",
            headerAlign: "left",
            renderCell: ({ value }) => (_jsx(Typography, { variant: "body2", sx: {
                    fontFamily: "monospace",
                    backgroundColor: "action.hover",
                    padding: "2px 8px",
                    borderRadius: 1,
                }, children: value })),
        },
        {
            field: OEMBrandFields.DESCRIPTION,
            headerName: OEMBrandHeaders[OEMBrandFields.DESCRIPTION],
            minWidth: 250,
            flex: 1.5,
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
            field: OEMBrandFields.IS_INTEGRATED,
            headerName: OEMBrandHeaders[OEMBrandFields.IS_INTEGRATED],
            minWidth: 150,
            flex: 0.8,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (_jsx(OEMBrandIntegrationStatusChip, { value: value })),
        },
        {
            field: OEMBrandFields.CREATED_AT,
            headerName: OEMBrandHeaders[OEMBrandFields.CREATED_AT],
            minWidth: 100,
            flex: 0.8,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (_jsx(CreatedAt, { value: value })),
        },
        {
            field: "actions",
            headerName: "Actions",
            minWidth: 180,
            flex: 1,
            sortable: false,
            align: "right",
            headerAlign: "right",
            renderCell: ({ row }) => (_jsx(OEMBrandGridActions, { id: row.id, isIntegrated: row.isIntegrated, oemBrandName: row.name, oemBrandData: row, onSuccess: async () => {
                    await tableQuery.refetch();
                } })),
        },
    ], [tableQuery]);
    const isLoading = tableQuery.isLoading;
    const hasData = (tableQuery.data?.data?.length || 0) > 0;
    const hasSearchFilter = searchValue.trim().length > 0;
    const hasIntegrationFilter = integrationFilter.length > 0;
    const hasActiveFilters = hasSearchFilter || hasIntegrationFilter;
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
                                }, children: [_jsx(InputLabel, { children: "Integration Status" }), _jsxs(Select, { value: integrationFilter, label: "Integration Status", onChange: (e) => handleIntegrationFilterChange(e.target.value), children: [_jsx(MenuItem, { value: "", children: "All" }), _jsx(MenuItem, { value: "true", children: "Integrated" }), _jsx(MenuItem, { value: "false", children: "Not Integrated" })] })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 12, md: 6, sx: { display: "flex", justifyContent: "flex-end" }, children: _jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(AddIcon, {}), sx: { borderRadius: 1, textTransform: "none" }, onClick: () => setCreateDialogOpen(true), children: "New OEM" }) })] }) }), !isLoading && !hasData && (_jsx(EmptyState, { icon: _jsx(WarningFilledIcon, {}), title: hasActiveFilters ? "No matching OEM brands" : "No OEM brands found", description: hasActiveFilters
                    ? `No OEM brands found matching your filters. Try adjusting your search terms or filters to see more results.`
                    : "No OEM brands are currently configured in the system.", ...(!hasActiveFilters && {
                    actionTitle: "+ New OEM Brand",
                    onAction: () => setCreateDialogOpen(true),
                }) })), hasData && (_jsx(DataGrid, { ...dataGridProps, columns: columns, sx: styles.dataGrid, disableColumnMenu: true, disableRowSelectionOnClick: true, autoHeight: true })), _jsx(CreateDialog, { open: createDialogOpen, onClose: () => setCreateDialogOpen(false), onSuccess: async () => {
                    setCreateDialogOpen(false);
                    await tableQuery.refetch();
                } })] }));
};
