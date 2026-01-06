import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// OemConnectionForm component for OEM Connections module. Used for create/edit dialogs.
import { useState } from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Box, Button, TextField, Autocomplete, InputAdornment, IconButton, } from "@mui/material";
import { MetadataFieldArray } from "../metadata-field-array";
import { styles } from "./styles";
import { useForm, Controller } from "react-hook-form";
export const OemConnectionForm = ({ initialValues, onSubmit, oemOptions, dealershipOptions, dealershipAutocompleteProps, mode = "create", loading = false, hideSubmitButton = false, onDealershipChange, }) => {
    const { handleSubmit, control, setValue } = useForm({
        defaultValues: {
            oemId: initialValues?.oemId || "",
            dealershipId: initialValues?.dealershipId || "",
            username: initialValues?.username || "",
            password: initialValues?.password || "",
            metadata: initialValues?.metadata || [],
        },
    });
    const [showPassword, setShowPassword] = useState(false);
    const handleFormSubmit = (values) => {
        // Filter out empty metadata entries
        const filteredMetadata = values.metadata?.filter((item) => item.key.trim() !== "" && item.value.trim() !== "") || [];
        const sanitized = {
            ...values,
            username: values.username.trim(),
            password: values.password.trim(),
            metadata: filteredMetadata.length > 0 ? filteredMetadata : undefined,
        };
        onSubmit(sanitized);
    };
    return (_jsxs(Box, { component: "form", onSubmit: handleSubmit(handleFormSubmit), sx: { p: 2, gap: 3, display: "flex", flexDirection: "column" }, children: [(mode === "create" || mode === "edit") && (_jsxs(_Fragment, { children: [_jsx(Controller, { name: "dealershipId", control: control, rules: { required: "Dealership is required" }, render: ({ field, fieldState }) => (_jsx(Autocomplete, { ...(mode === "create" && dealershipAutocompleteProps
                                ? dealershipAutocompleteProps
                                : { options: dealershipOptions }), getOptionLabel: (option) => option.name, isOptionEqualToValue: (option, value) => option.id === value.id, value: dealershipOptions.find((option) => option.id === field.value) || null, onChange: (_, newValue) => {
                                const newDealershipId = newValue?.id || "";
                                field.onChange(newDealershipId);
                                // Reset OEM selection when dealership changes
                                if (mode === "create") {
                                    setValue("oemId", "");
                                    onDealershipChange?.(newDealershipId);
                                }
                            }, disabled: mode === "edit", renderInput: (params) => (_jsx(TextField, { ...params, required: true, label: "Dealership", error: !!fieldState.error, helperText: fieldState.error?.message, placeholder: "Search dealerships...", sx: styles.field })), sx: styles.autocomplete, loading: mode === "create" && dealershipAutocompleteProps?.loading, noOptionsText: "No dealerships found. Try searching..." })) }), _jsx(Controller, { name: "oemId", control: control, rules: { required: "OEM is required" }, render: ({ field, fieldState }) => (_jsx(Autocomplete, { options: oemOptions, getOptionLabel: (option) => option.name, isOptionEqualToValue: (option, value) => option.id === value.id, value: oemOptions.find((option) => option.id === field.value) || null, onChange: (_, newValue) => {
                                field.onChange(newValue?.id || "");
                            }, disabled: mode === "edit", renderInput: (params) => (_jsx(TextField, { ...params, required: true, label: "OEM", error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })), sx: styles.autocomplete })) })] })), _jsx(Controller, { name: "username", control: control, rules: { required: "Username is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { label: "Username", fullWidth: true, required: true, ...field, onKeyDown: (e) => {
                        if (e.key === " ") {
                            e.preventDefault();
                        }
                    }, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }), _jsx(Controller, { name: "password", control: control, rules: { required: "Password is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { required: true, label: "Password", type: showPassword ? "text" : "password", fullWidth: true, ...field, onKeyDown: (e) => {
                        if (e.key === " ") {
                            e.preventDefault();
                        }
                    }, InputProps: {
                        endAdornment: (_jsx(InputAdornment, { position: "end", children: _jsx(IconButton, { "aria-label": showPassword ? "Hide password" : "Show password", onClick: () => setShowPassword((prev) => !prev), edge: "end", size: "small", children: showPassword ? _jsx(VisibilityOff, {}) : _jsx(Visibility, {}) }) })),
                    }, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }), _jsx(MetadataFieldArray, { control: control, name: "metadata", label: "Additional Information", disabled: loading }), !hideSubmitButton && (_jsx(Box, { sx: styles.actions, children: _jsx(Button, { type: "submit", variant: "contained", color: "primary", disabled: loading, sx: styles.submitButton, children: loading
                        ? "Saving..."
                        : mode === "edit"
                            ? "Save Changes"
                            : "Create Connection" }) }))] }));
};
export default OemConnectionForm;
export * from "./index";
