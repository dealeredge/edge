import React from "react";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import Grid2 from "@mui/material/Grid2";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import { RegisterFormData } from "../../schema";
import { styles } from "./styles";

import { Control, Controller, FieldErrors } from "react-hook-form";
import { UseFormRegister } from "react-hook-form";

export interface OrganizationStepProps {
  register: UseFormRegister<RegisterFormData>;
  errors: FieldErrors<RegisterFormData>;
  control: Control<RegisterFormData>;
  oemList?: any;
  isOemLoading: boolean;
  dmsList?: any;
  isDmsLoading: boolean;
  monthlyProcessedWarrantyClaimsOptions: Array<{
    value: string;
    label: string;
  }>;
}

export const OrganizationStep: React.FC<OrganizationStepProps> = ({
  register,
  errors,
  control,
  oemList,
  isOemLoading,
  dmsList,
  isDmsLoading,
  monthlyProcessedWarrantyClaimsOptions,
}) => {
  return (
    <Stack spacing={2}>
      <TextField
        {...register("organization")}
        id="organization"
        size="medium"
        label="Dealership name"
        placeholder="Your Dealership Name"
        error={!!errors.organization}
        helperText={errors.organization?.message ?? ""}
        name="organization"
        fullWidth
        required
        sx={styles.textField}
      />
      <TextField
        {...register("location")}
        id="location"
        size="medium"
        label="Business location"
        placeholder="City, State"
        error={!!errors.location}
        helperText={errors.location?.message ?? ""}
        name="location"
        fullWidth
        required
        sx={styles.textField}
      />
      <Controller
        name="oemIds"
        control={control}
        render={({ field }: { field: any }) => (
          <FormControl fullWidth error={!!errors.oemIds} sx={styles.textField}>
            <InputLabel id="oemIds-label">OEM partners</InputLabel>
            <Select
              labelId="oemIds-label"
              id="oemIds"
              multiple
              value={field.value}
              onChange={(event) => {
                field.onChange(event.target.value);
              }}
              label="OEM partners"
              disabled={isOemLoading}
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((value: any) => {
                    const oem = oemList?.data?.find((o: any) => o.id === value);
                    return (
                      <Chip
                        key={value}
                        label={oem?.name || value}
                        size="small"
                      />
                    );
                  })}
                </Box>
              )}
            >
              {isOemLoading ? (
                <MenuItem disabled>Loading OEM partners...</MenuItem>
              ) : (
                oemList?.data?.map((oem: any) => (
                  <MenuItem key={oem.id} value={oem.id}>
                    {oem.name}
                  </MenuItem>
                ))
              )}
            </Select>
            <FormHelperText>{errors.oemIds?.message ?? ""}</FormHelperText>
          </FormControl>
        )}
      />
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth error={!!errors.dmsId} required>
            <InputLabel id="dms-select-label">DMS system</InputLabel>
            <Controller
              name="dmsId"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="dms-select-label"
                  id="dms-select"
                  label="DMS system"
                  error={!!errors.dmsId}
                  disabled={isDmsLoading}
                >
                  {isDmsLoading ? (
                    <MenuItem disabled>Loading DMS systems...</MenuItem>
                  ) : (
                    dmsList?.data?.map((dms: any) => (
                      <MenuItem key={dms.id} value={dms.id}>
                        {dms.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              )}
            />
            {errors.dmsId && (
              <FormHelperText>{errors.dmsId.message}</FormHelperText>
            )}
          </FormControl>
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6 }}>
          <FormControl
            fullWidth
            error={!!errors.monthlyProcessedWarrantyClaims}
            required
          >
            <InputLabel id="warranty-claims-select-label">
              Average monthly Warranty RO's
            </InputLabel>
            <Controller
              name="monthlyProcessedWarrantyClaims"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="warranty-claims-select-label"
                  id="warranty-claims-select"
                  label="Average monthly Warranty RO's"
                  error={!!errors.monthlyProcessedWarrantyClaims}
                >
                  {monthlyProcessedWarrantyClaimsOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
            {errors.monthlyProcessedWarrantyClaims && (
              <FormHelperText>
                {errors.monthlyProcessedWarrantyClaims.message}
              </FormHelperText>
            )}
          </FormControl>
        </Grid2>
      </Grid2>
    </Stack>
  );
};
