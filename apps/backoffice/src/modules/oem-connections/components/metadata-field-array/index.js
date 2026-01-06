import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { Box, TextField, IconButton, Typography, Button, Divider, } from "@mui/material";
import { Controller, useFieldArray } from "react-hook-form";
export const MetadataFieldArray = ({ control, name, label = "Metadata", disabled = false, }) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name,
    });
    const handleAddItem = () => {
        append({ key: "", value: "" });
    };
    const handleRemoveItem = (index) => {
        remove(index);
    };
    return (_jsxs(Box, { sx: { width: "100%" }, children: [_jsx(Typography, { variant: "subtitle1", sx: { mb: 2, fontWeight: 600 }, children: label }), fields.length > 0 && (_jsx(Box, { sx: { mb: 2 }, children: fields.map((field, index) => (_jsxs(Box, { children: [_jsxs(Box, { sx: {
                                display: "flex",
                                gap: 2,
                                alignItems: "flex-start",
                                mb: 2,
                            }, children: [_jsx(Controller, { name: `${name}.${index}.key`, control: control, rules: {
                                        required: "Key is required",
                                        validate: (value) => {
                                            if (!value || value.trim() === "") {
                                                return "Key cannot be empty";
                                            }
                                            return true;
                                        },
                                    }, render: ({ field: keyField, fieldState }) => (_jsx(TextField, { ...keyField, label: "Key", variant: "outlined", size: "small", disabled: disabled, error: !!fieldState.error, helperText: fieldState.error?.message, sx: { flex: 1 } })) }), _jsx(Controller, { name: `${name}.${index}.value`, control: control, rules: {
                                        required: "Value is required",
                                    }, render: ({ field: valueField, fieldState }) => (_jsx(TextField, { ...valueField, label: "Value", variant: "outlined", size: "small", disabled: disabled, error: !!fieldState.error, helperText: fieldState.error?.message, sx: { flex: 1 } })) }), _jsx(IconButton, { onClick: () => handleRemoveItem(index), disabled: disabled, color: "error", size: "small", sx: { mt: 0.5 }, children: _jsx(DeleteIcon, {}) })] }), index < fields.length - 1 && (_jsx(Divider, { sx: { mb: 2, borderStyle: "dashed" } }))] }, field.id))) })), _jsx(Button, { onClick: handleAddItem, disabled: disabled, startIcon: _jsx(AddIcon, {}), variant: "outlined", size: "small", fullWidth: true, sx: {
                    textTransform: "none",
                }, children: "Add Metadata" })] }));
};
export default MetadataFieldArray;
export * from "./index";
