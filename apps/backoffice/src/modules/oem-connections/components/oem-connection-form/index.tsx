// OemConnectionForm component for OEM Connections module. Used for create/edit dialogs.
import { useState } from "react";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Box,
  Button,
  TextField,
  Autocomplete,
  InputAdornment,
  IconButton,
} from "@mui/material";

import { OemConnection } from "@/types/oem-connection";

import { MetadataFieldArray } from "../metadata-field-array";
import { styles } from "./styles";

import { useForm, Controller } from "react-hook-form";

export interface OemConnectionFormProps {
  initialValues?: Partial<OemConnection>;
  onSubmit: (values: OemConnectionFormData) => void;
  oemOptions: Array<{ id: string; name: string }>;
  dealershipOptions: Array<{ id: string; name: string }>;
  dealershipAutocompleteProps?: any; // Autocomplete props from useAutocomplete
  mode?: "create" | "edit";
  loading?: boolean;
  hideSubmitButton?: boolean;
  onDealershipChange?: (dealershipId: string) => void;
}

export interface OemConnectionFormData {
  oemId: string;
  dealershipId: string;
  username: string;
  password: string;
  metadata?: Array<{ key: string; value: string }>;
}

export const OemConnectionForm = ({
  initialValues,
  onSubmit,
  oemOptions,
  dealershipOptions,
  dealershipAutocompleteProps,
  mode = "create",
  loading = false,
  hideSubmitButton = false,
  onDealershipChange,
}: OemConnectionFormProps) => {
  const { handleSubmit, control, setValue } = useForm<OemConnectionFormData>({
    defaultValues: {
      oemId: initialValues?.oemId || "",
      dealershipId: initialValues?.dealershipId || "",
      username: initialValues?.username || "",
      password: initialValues?.password || "",
      metadata: initialValues?.metadata || [],
    },
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleFormSubmit = (values: OemConnectionFormData) => {
    // Filter out empty metadata entries
    const filteredMetadata =
      values.metadata?.filter(
        (item) => item.key.trim() !== "" && item.value.trim() !== ""
      ) || [];

    const sanitized: OemConnectionFormData = {
      ...values,
      username: values.username.trim(),
      password: values.password.trim(),
      metadata: filteredMetadata.length > 0 ? filteredMetadata : undefined,
    };

    onSubmit(sanitized);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={{ p: 2, gap: 3, display: "flex", flexDirection: "column" }}
    >
      {(mode === "create" || mode === "edit") && (
        <>
          <Controller
            name="dealershipId"
            control={control}
            rules={{ required: "Dealership is required" }}
            render={({ field, fieldState }) => (
              <Autocomplete
                {...(mode === "create" && dealershipAutocompleteProps
                  ? dealershipAutocompleteProps
                  : { options: dealershipOptions })}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={
                  dealershipOptions.find(
                    (option) => option.id === field.value
                  ) || null
                }
                onChange={(_, newValue) => {
                  const newDealershipId = newValue?.id || "";
                  field.onChange(newDealershipId);
                  // Reset OEM selection when dealership changes
                  if (mode === "create") {
                    setValue("oemId", "");
                    onDealershipChange?.(newDealershipId);
                  }
                }}
                disabled={mode === "edit"}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Dealership"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    placeholder="Search dealerships..."
                    sx={styles.field}
                  />
                )}
                sx={styles.autocomplete}
                loading={
                  mode === "create" && dealershipAutocompleteProps?.loading
                }
                noOptionsText="No dealerships found. Try searching..."
              />
            )}
          />

          <Controller
            name="oemId"
            control={control}
            rules={{ required: "OEM is required" }}
            render={({ field, fieldState }) => (
              <Autocomplete
                options={oemOptions}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={
                  oemOptions.find((option) => option.id === field.value) || null
                }
                onChange={(_, newValue) => {
                  field.onChange(newValue?.id || "");
                }}
                disabled={mode === "edit"}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="OEM"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    sx={styles.field}
                  />
                )}
                sx={styles.autocomplete}
              />
            )}
          />
        </>
      )}

      <Controller
        name="username"
        control={control}
        rules={{ required: "Username is required" }}
        render={({ field, fieldState }) => (
          <TextField
            label="Username"
            fullWidth
            required
            {...field}
            onKeyDown={(e) => {
              if (e.key === " ") {
                e.preventDefault();
              }
            }}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={styles.field}
          />
        )}
      />

      <Controller
        name="password"
        control={control}
        rules={{ required: "Password is required" }}
        render={({ field, fieldState }) => (
          <TextField
            required
            label="Password"
            type={showPassword ? "text" : "password"}
            fullWidth
            {...field}
            onKeyDown={(e) => {
              if (e.key === " ") {
                e.preventDefault();
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={styles.field}
          />
        )}
      />

      <MetadataFieldArray
        control={control}
        name="metadata"
        label="Additional Information"
        disabled={loading}
      />

      {!hideSubmitButton && (
        <Box sx={styles.actions}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            sx={styles.submitButton}
          >
            {loading
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes"
                : "Create Connection"}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default OemConnectionForm;

export * from "./index";
