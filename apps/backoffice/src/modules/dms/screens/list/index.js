import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import { Box, FormControl, Grid, InputAdornment, InputLabel, MenuItem, Select, TextField, Tooltip, Typography, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useDataGrid } from "@refinedev/mui";
import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";
import { DMSGridActions } from "../../components/dms-grid-actions";
import { DMSIntegrationStatusChip } from "../../components/integration-status-chip";
import { DMSFields, DMSHeaders } from "../../constants";
import { styles } from "./styles";
export const DMSList = () => {
    const [searchValue, setSearchValue] = useState("");
    const [integrationFilter, setIntegrationFilter] = useState("");
    const { dataGridProps, tableQuery, setFilters } = useDataGrid({
        resource: "dms",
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
                field: DMSFields.NAME,
                operator: "contains",
                value: search.trim(),
            }, {
                field: DMSFields.INTERNAL_NAME,
                operator: "contains",
                value: search.trim(),
            }, {
                field: DMSFields.DESCRIPTION,
                operator: "contains",
                value: search.trim(),
            });
        }
        // Add integration filter if selected
        if (integration) {
            filters.push({
                field: DMSFields.IS_INTEGRATED,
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
            field: DMSFields.NAME,
            headerName: DMSHeaders[DMSFields.NAME],
            minWidth: 200,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: DMSFields.INTERNAL_NAME,
            headerName: DMSHeaders[DMSFields.INTERNAL_NAME],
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
            field: DMSFields.DESCRIPTION,
            headerName: DMSHeaders[DMSFields.DESCRIPTION],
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
            field: DMSFields.IS_INTEGRATED,
            headerName: DMSHeaders[DMSFields.IS_INTEGRATED],
            minWidth: 150,
            flex: 0.8,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (_jsx(DMSIntegrationStatusChip, { value: value })),
        },
        {
            field: DMSFields.CREATED_AT,
            headerName: DMSHeaders[DMSFields.CREATED_AT],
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
            renderCell: ({ row }) => (_jsx(DMSGridActions, { id: row.id, isIntegrated: row.isIntegrated, dmsName: row.name, onSuccess: async () => {
                    await tableQuery.refetch();
                } })),
        },
    ], [tableQuery]);
    const isLoading = tableQuery.isLoading;
    const hasData = (tableQuery.data?.data?.length || 0) > 0;
    const hasSearchFilter = searchValue.trim().length > 0;
    const hasIntegrationFilter = integrationFilter.length > 0;
    const hasActiveFilters = hasSearchFilter || hasIntegrationFilter;
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: styles.searchBox, children: _jsxs(Grid, { container: true, spacing: 2, alignItems: "center", children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(TextField, { value: searchValue, onChange: handleSearchChange, placeholder: "Search by name", size: "small", fullWidth: true, sx: styles.searchField, InputProps: {
                                    startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { sx: { color: "action.active" } }) })),
                                } }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsxs(FormControl, { fullWidth: true, size: "small", sx: styles.searchField, children: [_jsx(InputLabel, { children: "Integration Status" }), _jsxs(Select, { value: integrationFilter, label: "Integration Status", onChange: (e) => handleIntegrationFilterChange(e.target.value), children: [_jsx(MenuItem, { value: "", children: "All" }), _jsx(MenuItem, { value: "true", children: "Integrated" }), _jsx(MenuItem, { value: "false", children: "Not Integrated" })] })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3 }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3 })] }) }), !isLoading && !hasData && (_jsx(EmptyState, { icon: _jsx(WarningFilledIcon, {}), title: hasActiveFilters
                    ? "No matching DMS systems"
                    : "No DMS systems found", description: hasActiveFilters
                    ? `No DMS systems found matching your filters. Try adjusting your search terms or filters to see more results.`
                    : "No DMS systems are currently configured in the system." })), hasData && (_jsx(DataGrid, { ...dataGridProps, columns: columns, sx: styles.dataGrid, disableColumnMenu: true, disableRowSelectionOnClick: true, autoHeight: true }))] }));
};
