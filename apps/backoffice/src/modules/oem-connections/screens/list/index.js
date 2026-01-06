import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import { Autocomplete, Box, TextField, InputAdornment, Button, Grid, IconButton, Tooltip, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useGetIdentity, useNotification } from "@refinedev/core";
import { useDataGrid, useAutocomplete } from "@refinedev/mui";
import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";
import { canManageOemConnections } from "../../../../utils";
import { CreateDialog } from "../../components/create-dialog";
import { OemConnectionGridActions } from "../../components/oem-connection-grid-actions";
import { styles } from "./styles";
export const OemConnectionsList = () => {
    const [searchValue, setSearchValue] = useState("");
    const [dealershipFilter, setDealershipFilter] = useState(null);
    const { dataGridProps, setFilters, tableQuery } = useDataGrid({
        pagination: {
            pageSize: 25,
        },
        queryOptions: {
            refetchOnWindowFocus: true,
        },
    });
    const { data: identity } = useGetIdentity();
    const { open: openNotification } = useNotification();
    const [openCreate, setOpenCreate] = useState(false);
    // Fetch dealerships for the autocomplete with server-side search
    const { autocompleteProps: dealershipAutocompleteProps } = useAutocomplete({
        resource: "dealerships",
        pagination: {
            pageSize: 100, // Respect API limit
        },
        onSearch: (value) => [
            {
                field: "name",
                operator: "contains",
                value,
            },
        ],
        debounce: 300,
    });
    const updateFilters = (searchValue, dealership) => {
        const filters = [];
        if (searchValue.trim()) {
            filters.push({
                field: "oemName",
                operator: "contains",
                value: searchValue.trim(),
            });
        }
        if (dealership) {
            filters.push({
                field: "dealershipId",
                operator: "eq",
                value: dealership.id,
            });
        }
        setFilters(filters);
    };
    const handleSearchChange = (event) => {
        const value = event.target.value;
        setSearchValue(value);
        updateFilters(value, dealershipFilter);
    };
    const handleDealershipChange = (event, newValue) => {
        setDealershipFilter(newValue);
        updateFilters(searchValue, newValue);
    };
    const handleCopyToClipboard = (text, label, row) => {
        navigator.clipboard.writeText(text).then(() => {
            const dealershipName = row.dealershipName || "Unknown Dealership";
            const oemName = row.oemName || "Unknown OEM";
            openNotification?.({
                type: "success",
                message: `Copied ${oemName} OEM portal ${label.toLowerCase()} for ${dealershipName}`,
                description: `The ${label.toLowerCase()} has been copied to your clipboard`,
            });
        });
    };
    const columns = [
        {
            field: "oemName",
            headerName: "OEM",
            flex: 1.5,
            minWidth: 150,
        },
        {
            field: "username",
            headerName: "Username",
            flex: 1,
            minWidth: 120,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => (_jsxs(Box, { sx: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 1,
                }, children: [_jsx("span", { children: params.value || "—" }), params.value && (_jsx(Tooltip, { title: "Copy username", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleCopyToClipboard(params.value, "Username", params.row), children: _jsx(ContentCopyIcon, { fontSize: "small", color: "action" }) }) }))] })),
        },
        {
            field: "password",
            headerName: "Password",
            flex: 1,
            minWidth: 120,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => (_jsxs(Box, { sx: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 1,
                }, children: [_jsx(Box, { sx: styles.maskedPassword, children: params.value ? "••••••••" : "—" }), params.value && (_jsx(Tooltip, { title: "Copy password", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleCopyToClipboard(params.value, "Password", params.row), children: _jsx(ContentCopyIcon, { fontSize: "small", color: "action" }) }) }))] })),
        },
        {
            field: "dealershipName",
            headerName: "Dealership",
            flex: 2,
            minWidth: 180,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "createdAt",
            headerName: "Created",
            flex: 1.2,
            minWidth: 140,
            align: "center",
            headerAlign: "center",
            renderCell: (params) => _jsx(CreatedAt, { value: params.value }),
        },
        {
            field: "actions",
            headerName: "Actions",
            flex: 0.8,
            minWidth: 100,
            align: "right",
            headerAlign: "right",
            renderCell: (params) => (_jsx(Box, { sx: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    height: "100%",
                }, children: canManageOemConnections(identity?.role) && (_jsx(OemConnectionGridActions, { id: params.row.id, onSuccess: async () => {
                        await tableQuery.refetch();
                    }, connection: params.row })) })),
        },
    ];
    const isLoading = tableQuery.isLoading;
    const hasData = (tableQuery.data?.data?.length || 0) > 0;
    const hasSearchFilter = searchValue.trim().length > 0;
    const hasDealershipFilter = dealershipFilter !== null;
    const hasFilters = hasSearchFilter || hasDealershipFilter;
    const canCreate = canManageOemConnections(identity?.role);
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: { mb: 3 }, children: _jsxs(Grid, { container: true, spacing: 2, alignItems: "center", children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(TextField, { value: searchValue, onChange: handleSearchChange, placeholder: "Search by OEM ...", size: "small", fullWidth: true, sx: {
                                    "& .MuiOutlinedInput-root": {
                                        backgroundColor: "background.paper",
                                        borderRadius: 1,
                                    },
                                }, InputProps: {
                                    startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { sx: { color: "action.active" } }) })),
                                } }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(Autocomplete, { ...dealershipAutocompleteProps, size: "small", getOptionLabel: (option) => option.name || "", value: dealershipFilter, onChange: handleDealershipChange, renderInput: (params) => (_jsx(TextField, { ...params, label: "Dealership", placeholder: "Filter by dealership", sx: {
                                        "& .MuiOutlinedInput-root": {
                                            backgroundColor: "background.paper",
                                            borderRadius: 1,
                                        },
                                    } })), isOptionEqualToValue: (option, value) => option?.id === value?.id, noOptionsText: "No Dealerships found", clearOnBlur: true, selectOnFocus: true, handleHomeEndKeys: true }) }), _jsx(Grid, { item: true, xs: 12, sm: 12, md: 6, sx: { display: "flex", justifyContent: "flex-end" }, children: canCreate && (_jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(AddIcon, {}), sx: { borderRadius: 1, textTransform: "none" }, onClick: () => setOpenCreate(true), children: "New Connection" })) })] }) }), !isLoading && !hasData && (_jsx(EmptyState, { icon: _jsx(WarningFilledIcon, {}), title: hasFilters
                    ? "No matching OEM connections"
                    : "No OEM connections yet", description: hasFilters
                    ? `No OEM connections found matching your filters. Try adjusting your search terms or clear the filters to see all connections.`
                    : "You haven't set up any OEM connections yet. Once you connect to an OEM, it will appear here and you'll be able to manage it from this page.", ...(canCreate &&
                    !hasFilters && {
                    actionTitle: "+ New OEM Connection",
                    onAction: () => setOpenCreate(true),
                }) })), hasData && (_jsx(DataGrid, { ...dataGridProps, columns: columns, sx: styles.dataGrid, disableColumnMenu: true, disableRowSelectionOnClick: true, autoHeight: true })), _jsx(CreateDialog, { open: openCreate, onClose: () => setOpenCreate(false), onSuccess: async () => {
                    setOpenCreate(false);
                    await tableQuery.refetch();
                } })] }));
};
export default OemConnectionsList;
