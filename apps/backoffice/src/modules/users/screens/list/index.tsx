import { useState, ChangeEvent } from "react";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import WarningFilledIcon from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

import { useDataGrid } from "@refinedev/mui";

import { EmptyState } from "@/components/empty-state";

import { CreateDialog } from "../../components/create-dialog";
import { StatusChip, UserStatus } from "../../components/status-chip";
import { UserGridActions } from "../../components/user-grid-actions";
import { styles } from "./styles";

// Helper function to format role names for display
const formatRoleName = (roleName: string): string => {
  return roleName
    .replace(/_/g, " ")
    .split(" ")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ")
    .replace(/^(Dealer Edge|Dealership)\s+/, "");
};

// Helper function to get role color
const getRoleColor = (
  roleName: string
):
  | "default"
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning" => {
  const cleanRoleName = formatRoleName(roleName).toLowerCase();

  if (cleanRoleName.includes("super admin")) return "error";
  if (cleanRoleName.includes("owner")) return "primary";
  if (cleanRoleName.includes("staff")) return "info";

  return "default";
};

export const UsersList = () => {
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { dataGridProps, tableQuery, setFilters } = useDataGrid<any>({
    pagination: {
      pageSize: 25,
    },
    queryOptions: {
      refetchOnWindowFocus: true,
    },
  });

  const updateFilters = (searchValue: string, statusValue: UserStatus | "") => {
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

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    updateFilters(value, statusFilter);
  };

  const handleStatusChange = (event: any) => {
    const value = event.target.value as UserStatus | "";
    setStatusFilter(value);
    updateFilters(searchValue, value);
  };

  const isLoading = tableQuery.isLoading;
  const hasData = (tableQuery.data?.data?.length || 0) > 0;
  const hasSearchFilter = searchValue.trim().length > 0;
  const hasStatusFilter = statusFilter !== "";
  const hasFilters = hasSearchFilter || hasStatusFilter;

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      renderCell: (params: GridRenderCellParams<any>) => {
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
      renderCell: (params: GridRenderCellParams<any>) => {
        const roleName = params.row?.role?.name;
        if (!roleName) return "-";

        return (
          <Chip
            label={formatRoleName(roleName)}
            color={getRoleColor(roleName)}
            size="small"
          />
        );
      },
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => <StatusChip value={params.value as UserStatus} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      align: "right",
      headerAlign: "right",
      renderCell: (params: GridRenderCellParams<any>) => (
        <UserGridActions
          id={params.row.id}
          status={params.row.status}
          onSuccess={async () => {
            await tableQuery.refetch();
          }}
          userName={`${params.row.firstName || ""} ${params.row.lastName || ""}`.trim()}
        />
      ),
    },
  ];

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search by name or email ..."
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
            <FormControl
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
            >
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={handleStatusChange}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="BLOCKED">Blocked</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={6}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
              sx={{ borderRadius: 1, textTransform: "none" }}
            >
              New user
            </Button>
          </Grid>
        </Grid>
      </Box>
      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningFilledIcon />}
          title={hasFilters ? "No matching users" : "No users yet"}
          description={
            hasFilters
              ? `No users found matching your filters. Try adjusting your search terms or clear the filters to see all users.`
              : "You haven't added any users yet. Once you invite users, they will appear here and you'll be able to manage them from this page."
          }
          actionTitle={!hasFilters ? "+ New User" : undefined}
          onAction={!hasFilters ? () => setCreateDialogOpen(true) : undefined}
        />
      )}
      {hasData && (
        <DataGrid
          {...dataGridProps}
          columns={columns}
          autoHeight
          disableColumnMenu
          disableRowSelectionOnClick
          sx={styles.dataGrid}
        />
      )}
      <CreateDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSuccess={async () => {
          await tableQuery.refetch();
        }}
      />
    </>
  );
};
