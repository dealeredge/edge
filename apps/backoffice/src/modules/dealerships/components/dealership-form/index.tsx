// DealershipForm component for Dealerships module. Used for create/edit dialogs and standalone forms.
import { useEffect } from "react";

import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import { useList } from "@refinedev/core";

import { DealershipData } from "@/types/dealership";

import { styles } from "./styles";

import { useForm, Controller } from "react-hook-form";

export interface DealershipFormProps {
  initialValues?: DealershipData;
  onSubmit: (values: DealershipFormData) => void;
  mode?: "create" | "edit";
  loading?: boolean;
  hideSubmitButton?: boolean;
  onCancel?: () => void;
}

export interface DealershipFormData {
  name: string;
  location: string;
  dmsId: string;
  oemIds: string[];
  adminUser: {
    firstName: string;
    lastName: string;
    email?: string; // Optional in edit mode
    phone: string;
  };
}

export const DealershipForm = ({
  initialValues,
  onSubmit,
  mode = "create",
  loading = false,
  hideSubmitButton = false,
  onCancel,
}: DealershipFormProps) => {
  const { data: dmsData } = useList({
    resource: "dms",
  });

  const { data: oemData } = useList({
    resource: "oems",
  });

  const { control, watch, handleSubmit } = useForm<DealershipFormData>({
    defaultValues: {
      name: initialValues?.name || "",
      location: initialValues?.location || "",
      dmsId: initialValues?.dmsId || "",
      oemIds: initialValues?.oemIds || [],
      adminUser: {
        firstName: initialValues?.adminUser?.firstName || "",
        lastName: initialValues?.adminUser?.lastName || "",
        email: initialValues?.adminUser?.email || "",
        phone: initialValues?.adminUser?.phoneNumber || "",
      },
    },
  });

  const selectedDmsId = watch("dmsId");
  const selectedOemIds = watch("oemIds") || [];

  const handleFormSubmit = (data: DealershipFormData) => {
    // In edit mode, exclude email from the payload
    if (mode === "edit") {
      const { email, ...adminUserWithoutEmail } = data.adminUser;
      onSubmit({
        ...data,
        adminUser: adminUserWithoutEmail,
      });
    } else {
      onSubmit(data);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={styles.form}
    >
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            Dealership Information
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Controller
            name="name"
            control={control}
            rules={{ required: "Name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>
        <Grid item xs={12}>
          <Controller
            name="location"
            control={control}
            rules={{ required: "Location is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Location *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="dmsId"
            control={control}
            rules={{ required: "DMS is required" }}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <InputLabel>DMS *</InputLabel>
                <Select
                  {...field}
                  label="DMS *"
                  value={selectedDmsId || ""}
                  disabled={mode === "edit"}
                  sx={styles.select}
                >
                  {dmsData?.data?.map((dms) => (
                    <MenuItem key={dms.id} value={dms.id}>
                      {dms.name}
                    </MenuItem>
                  ))}
                </Select>
                {fieldState.error && (
                  <FormHelperText>{fieldState.error.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="oemIds"
            control={control}
            rules={{ required: "At least one OEM is required" }}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <InputLabel>OEMs *</InputLabel>
                <Select
                  {...field}
                  multiple
                  label="OEMs *"
                  value={selectedOemIds}
                  sx={styles.select}
                >
                  {oemData?.data?.map((oem) => (
                    <MenuItem key={oem.id} value={oem.id}>
                      {oem.name}
                    </MenuItem>
                  ))}
                </Select>
                {fieldState.error && (
                  <FormHelperText>{fieldState.error.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            Administrator Information
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Controller
            name="adminUser.firstName"
            control={control}
            rules={{ required: "First name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="First Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Controller
            name="adminUser.lastName"
            control={control}
            rules={{ required: "Last name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Last Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="adminUser.email"
            control={control}
            rules={{
              required: mode === "create" ? "Email is required" : false,
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email address",
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={mode === "create" ? "Email *" : "Email"}
                fullWidth
                disabled={mode === "edit"}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="adminUser.phone"
            control={control}
            rules={{ required: "Phone number is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Phone *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.field}
              />
            )}
          />
        </Grid>

        {!hideSubmitButton && (
          <Grid item xs={12}>
            <Box sx={styles.actions}>
              {onCancel && (
                <Button
                  onClick={onCancel}
                  variant="outlined"
                  sx={styles.cancelButton}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={styles.submitButton}
              >
                {loading
                  ? "Saving..."
                  : mode === "edit"
                    ? "Save Changes"
                    : "Create Dealership"}
              </Button>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default DealershipForm;

export * from "./index";
