import { useEffect } from "react";

import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  Grid2,
  TextField,
  Typography,
} from "@mui/material";

import { styles } from "./styles";

import { CreateOEMBrandData } from "@/types";
import { useForm, Controller } from "react-hook-form";

export interface OEMBrandFormProps {
  initialValues?: CreateOEMBrandData;
  onSubmit: (values: CreateOEMBrandData) => void;
  mode?: "create" | "edit";
  loading?: boolean;
  hideSubmitButton?: boolean;
  onCancel?: () => void;
}

export const OEMBrandForm = ({
  initialValues,
  onSubmit,
  mode = "create",
  loading = false,
  hideSubmitButton = false,
  onCancel,
}: OEMBrandFormProps) => {
  const { control, handleSubmit, reset } = useForm<CreateOEMBrandData>({
    defaultValues: {
      name: initialValues?.name || "",
      internalName: initialValues?.internalName || "",
      description: initialValues?.description || "",
      portal: {
        name: initialValues?.portal?.name || "",
        internalName: initialValues?.portal?.internalName || "",
        description: initialValues?.portal?.description || "",
        baseUrl: initialValues?.portal?.baseUrl || "",
        authUrl: initialValues?.portal?.authUrl || "",
        claimsUrl: initialValues?.portal?.claimsUrl || "",
        requiresVPN: initialValues?.portal?.requiresVPN || false,
        requiresOTP: initialValues?.portal?.requiresOTP || false,
      },
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  const handleFormSubmit = (data: CreateOEMBrandData) => {
    onSubmit(data);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={styles.form}
    >
      <Grid2 container columnSpacing={2} rowSpacing={1}>
        {/* OEM Brand Information Section */}
        <Grid2 size={12}>
          <Typography variant="h6" sx={styles.sectionTitle}>
            OEM Brand Information
          </Typography>
        </Grid2>
        <Grid2 size={6}>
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
                sx={styles.textField}
              />
            )}
          />
        </Grid2>
        <Grid2 size={6}>
          <Controller
            name="internalName"
            control={control}
            rules={{ required: "Internal name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Internal Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message || "Unique identifier (e.g., bmw)"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>
        <Grid2 size={12}>
          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Description"
                fullWidth
                multiline
                rows={3}
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message || "Optional description of the OEM"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>

        <Grid2 size={12}>
          <Divider sx={styles.divider} />
        </Grid2>
        {/* Portal Information Section */}
        <Grid2 size={12}>
          <Typography variant="h6" sx={styles.sectionTitle}>
            Portal Information
          </Typography>
        </Grid2>
        <Grid2 size={6}>
          <Controller
            name="portal.name"
            control={control}
            rules={{ required: "Portal name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                sx={styles.textField}
              />
            )}
          />
        </Grid2>
        <Grid2 size={6}>
          <Controller
            name="portal.internalName"
            control={control}
            rules={{ required: "Portal internal name is required" }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Internal Name *"
                fullWidth
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  "Unique identifier (e.g., bmw-portal)"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>

        <Grid2 size={12}>
          <Controller
            name="portal.description"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Description"
                fullWidth
                multiline
                rows={3}
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  "Optional description of the portal"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>

        <Grid2 size={12}>
          <Controller
            name="portal.baseUrl"
            control={control}
            rules={{
              required: "Portal base URL is required",
              pattern: {
                value: /^https?:\/\/.+/,
                message:
                  "Must be a valid URL starting with http:// or https://",
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Base URL *"
                fullWidth
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  "e.g., https://bmw-api.example.com"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>

        <Grid2 size={12}>
          <Controller
            name="portal.authUrl"
            control={control}
            rules={{
              required: "Portal auth URL is required",
              pattern: {
                value: /^https?:\/\/.+/,
                message:
                  "Must be a valid URL starting with http:// or https://",
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Auth URL *"
                fullWidth
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  "e.g., https://bmw-auth.example.com"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>

        <Grid2 size={12}>
          <Controller
            name="portal.claimsUrl"
            control={control}
            rules={{
              required: "Portal claims URL is required",
              pattern: {
                value: /^https?:\/\/.+/,
                message:
                  "Must be a valid URL starting with http:// or https://",
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Portal Claims URL *"
                fullWidth
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  "e.g., https://bmw-claims.example.com"
                }
                sx={styles.textField}
              />
            )}
          />
        </Grid2>
        <Grid2 size={3}>
          <Controller
            name="portal.requiresVPN"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                }
                label="Portal Requires VPN"
                sx={styles.checkbox}
              />
            )}
          />
        </Grid2>
        <Grid2 size={3}>
          <Controller
            name="portal.requiresOTP"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                }
                label="Portal Requires OTP"
                sx={styles.checkbox}
              />
            )}
          />
        </Grid2>

        {/* Submit Button */}
        {!hideSubmitButton && (
          <Grid2 size={12}>
            <Box sx={styles.buttonContainer}>
              {onCancel && (
                <Button onClick={onCancel} disabled={loading}>
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
              >
                {loading
                  ? mode === "edit"
                    ? "Saving..."
                    : "Creating..."
                  : mode === "edit"
                    ? "Save Changes"
                    : "Create OEM Brand"}
              </Button>
            </Box>
          </Grid2>
        )}
      </Grid2>
    </Box>
  );
};
