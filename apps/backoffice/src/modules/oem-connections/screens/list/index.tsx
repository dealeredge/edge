import { ChangeEvent, useState } from "react";

import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import {
  Autocomplete,
  Box,
  TextField,
  InputAdornment,
  Button,
  Grid,
  IconButton,
  Tooltip,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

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
  const [dealershipFilter, setDealershipFilter] = useState<any>(null);
  const { dataGridProps, setFilters, tableQuery } = useDataGrid<any>({
    pagination: {
      pageSize: 25,
    },
    queryOptions: {
      refetchOnWindowFocus: true,
    },
  });

  const { data: identity } = useGetIdentity<any>();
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

  const updateFilters = (searchValue: string, dealership: any) => {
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

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    updateFilters(value, dealershipFilter);
  };

  const handleDealershipChange = (event: any, newValue: any) => {
    setDealershipFilter(newValue);
    updateFilters(searchValue, newValue);
  };

  const handleCopyToClipboard = (text: string, label: string, row: any) => {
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

  const columns: GridColDef[] = [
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
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            gap: 1,
          }}
        >
          <span>{params.value || "—"}</span>
          {params.value && (
            <Tooltip title="Copy username" arrow>
              <IconButton
                size="small"
                onClick={() =>
                  handleCopyToClipboard(params.value, "Username", params.row)
                }
              >
                <ContentCopyIcon fontSize="small" color="action" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
    {
      field: "password",
      headerName: "Password",
      flex: 1,
      minWidth: 120,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            gap: 1,
          }}
        >
          <Box sx={styles.maskedPassword}>
            {params.value ? "••••••••" : "—"}
          </Box>
          {params.value && (
            <Tooltip title="Copy password" arrow>
              <IconButton
                size="small"
                onClick={() =>
                  handleCopyToClipboard(params.value, "Password", params.row)
                }
              >
                <ContentCopyIcon fontSize="small" color="action" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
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
      renderCell: (params) => <CreatedAt value={params.value} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.8,
      minWidth: 100,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            height: "100%",
          }}
        >
          {canManageOemConnections(identity?.role) && (
            <OemConnectionGridActions
              id={params.row.id}
              onSuccess={async () => {
                await tableQuery.refetch();
              }}
              connection={params.row}
            />
          )}
        </Box>
      ),
    },
  ];

  const isLoading = tableQuery.isLoading;
  const hasData = (tableQuery.data?.data?.length || 0) > 0;
  const hasSearchFilter = searchValue.trim().length > 0;
  const hasDealershipFilter = dealershipFilter !== null;
  const hasFilters = hasSearchFilter || hasDealershipFilter;
  const canCreate = canManageOemConnections(identity?.role);

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search by OEM ..."
              size="small"
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "action.active" }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              {...dealershipAutocompleteProps}
              size="small"
              getOptionLabel={(option) => option.name || ""}
              value={dealershipFilter}
              onChange={handleDealershipChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Dealership"
                  placeholder="Filter by dealership"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "background.paper",
                      borderRadius: 1,
                    },
                  }}
                />
              )}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              noOptionsText="No Dealerships found"
              clearOnBlur
              selectOnFocus
              handleHomeEndKeys
            />
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={6}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            {canCreate && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                sx={{ borderRadius: 1, textTransform: "none" }}
                onClick={() => setOpenCreate(true)}
              >
                New Connection
              </Button>
            )}
          </Grid>
        </Grid>
      </Box>

      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningFilledIcon />}
          title={
            hasFilters
              ? "No matching OEM connections"
              : "No OEM connections yet"
          }
          description={
            hasFilters
              ? `No OEM connections found matching your filters. Try adjusting your search terms or clear the filters to see all connections.`
              : "You haven't set up any OEM connections yet. Once you connect to an OEM, it will appear here and you'll be able to manage it from this page."
          }
          {...(canCreate &&
            !hasFilters && {
              actionTitle: "+ New OEM Connection",
              onAction: () => setOpenCreate(true),
            })}
        />
      )}

      {hasData && (
        <DataGrid
          {...dataGridProps}
          columns={columns}
          sx={styles.dataGrid}
          disableColumnMenu
          disableRowSelectionOnClick
          autoHeight
        />
      )}

      <CreateDialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={async () => {
          setOpenCreate(false);
          await tableQuery.refetch();
        }}
      />
    </>
  );
};

export default OemConnectionsList;
