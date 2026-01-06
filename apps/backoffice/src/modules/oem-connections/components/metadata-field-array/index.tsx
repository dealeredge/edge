import React from "react";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  Box,
  TextField,
  IconButton,
  Typography,
  Button,
  Divider,
} from "@mui/material";

import { Control, Controller, useFieldArray } from "react-hook-form";

export interface MetadataItem {
  key: string;
  value: string;
}

export interface MetadataFieldArrayProps {
  control: Control<any>;
  name: string;
  label?: string;
  disabled?: boolean;
}

export const MetadataFieldArray: React.FC<MetadataFieldArrayProps> = ({
  control,
  name,
  label = "Metadata",
  disabled = false,
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  });

  const handleAddItem = () => {
    append({ key: "", value: "" });
  };

  const handleRemoveItem = (index: number) => {
    remove(index);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        {label}
      </Typography>

      {fields.length > 0 && (
        <Box sx={{ mb: 2 }}>
          {fields.map((field, index) => (
            <Box key={field.id}>
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "flex-start",
                  mb: 2,
                }}
              >
                <Controller
                  name={`${name}.${index}.key`}
                  control={control}
                  rules={{
                    required: "Key is required",
                    validate: (value) => {
                      if (!value || value.trim() === "") {
                        return "Key cannot be empty";
                      }
                      return true;
                    },
                  }}
                  render={({ field: keyField, fieldState }) => (
                    <TextField
                      {...keyField}
                      label="Key"
                      variant="outlined"
                      size="small"
                      disabled={disabled}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      sx={{ flex: 1 }}
                    />
                  )}
                />

                <Controller
                  name={`${name}.${index}.value`}
                  control={control}
                  rules={{
                    required: "Value is required",
                  }}
                  render={({ field: valueField, fieldState }) => (
                    <TextField
                      {...valueField}
                      label="Value"
                      variant="outlined"
                      size="small"
                      disabled={disabled}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      sx={{ flex: 1 }}
                    />
                  )}
                />

                <IconButton
                  onClick={() => handleRemoveItem(index)}
                  disabled={disabled}
                  color="error"
                  size="small"
                  sx={{ mt: 0.5 }}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>

              {index < fields.length - 1 && (
                <Divider sx={{ mb: 2, borderStyle: "dashed" }} />
              )}
            </Box>
          ))}
        </Box>
      )}

      <Button
        onClick={handleAddItem}
        disabled={disabled}
        startIcon={<AddIcon />}
        variant="outlined"
        size="small"
        fullWidth
        sx={{
          textTransform: "none",
        }}
      >
        Add Metadata
      </Button>
    </Box>
  );
};

export default MetadataFieldArray;

export * from "./index";
