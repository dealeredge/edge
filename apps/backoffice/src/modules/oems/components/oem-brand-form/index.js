import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
import { Box, Button, Checkbox, Divider, FormControlLabel, Grid2, TextField, Typography, } from "@mui/material";
import { styles } from "./styles";
import { useForm, Controller } from "react-hook-form";
export const OEMBrandForm = ({ initialValues, onSubmit, mode = "create", loading = false, hideSubmitButton = false, onCancel, }) => {
    const { control, handleSubmit, reset } = useForm({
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
    const handleFormSubmit = (data) => {
        onSubmit(data);
    };
    return (_jsx(Box, { component: "form", onSubmit: handleSubmit(handleFormSubmit), sx: styles.form, children: _jsxs(Grid2, { container: true, columnSpacing: 2, rowSpacing: 1, children: [_jsx(Grid2, { size: 12, children: _jsx(Typography, { variant: "h6", sx: styles.sectionTitle, children: "OEM Brand Information" }) }), _jsx(Grid2, { size: 6, children: _jsx(Controller, { name: "name", control: control, rules: { required: "Name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.textField })) }) }), _jsx(Grid2, { size: 6, children: _jsx(Controller, { name: "internalName", control: control, rules: { required: "Internal name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Internal Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message || "Unique identifier (e.g., bmw)", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Controller, { name: "description", control: control, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Description", fullWidth: true, multiline: true, rows: 3, error: !!fieldState.error, helperText: fieldState.error?.message || "Optional description of the OEM", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Divider, { sx: styles.divider }) }), _jsx(Grid2, { size: 12, children: _jsx(Typography, { variant: "h6", sx: styles.sectionTitle, children: "Portal Information" }) }), _jsx(Grid2, { size: 6, children: _jsx(Controller, { name: "portal.name", control: control, rules: { required: "Portal name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.textField })) }) }), _jsx(Grid2, { size: 6, children: _jsx(Controller, { name: "portal.internalName", control: control, rules: { required: "Portal internal name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Internal Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message ||
                                "Unique identifier (e.g., bmw-portal)", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Controller, { name: "portal.description", control: control, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Description", fullWidth: true, multiline: true, rows: 3, error: !!fieldState.error, helperText: fieldState.error?.message ||
                                "Optional description of the portal", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Controller, { name: "portal.baseUrl", control: control, rules: {
                            required: "Portal base URL is required",
                            pattern: {
                                value: /^https?:\/\/.+/,
                                message: "Must be a valid URL starting with http:// or https://",
                            },
                        }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Base URL *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message ||
                                "e.g., https://bmw-api.example.com", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Controller, { name: "portal.authUrl", control: control, rules: {
                            required: "Portal auth URL is required",
                            pattern: {
                                value: /^https?:\/\/.+/,
                                message: "Must be a valid URL starting with http:// or https://",
                            },
                        }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Auth URL *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message ||
                                "e.g., https://bmw-auth.example.com", sx: styles.textField })) }) }), _jsx(Grid2, { size: 12, children: _jsx(Controller, { name: "portal.claimsUrl", control: control, rules: {
                            required: "Portal claims URL is required",
                            pattern: {
                                value: /^https?:\/\/.+/,
                                message: "Must be a valid URL starting with http:// or https://",
                            },
                        }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Portal Claims URL *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message ||
                                "e.g., https://bmw-claims.example.com", sx: styles.textField })) }) }), _jsx(Grid2, { size: 3, children: _jsx(Controller, { name: "portal.requiresVPN", control: control, render: ({ field }) => (_jsx(FormControlLabel, { control: _jsx(Checkbox, { checked: field.value, onChange: (e) => field.onChange(e.target.checked) }), label: "Portal Requires VPN", sx: styles.checkbox })) }) }), _jsx(Grid2, { size: 3, children: _jsx(Controller, { name: "portal.requiresOTP", control: control, render: ({ field }) => (_jsx(FormControlLabel, { control: _jsx(Checkbox, { checked: field.value, onChange: (e) => field.onChange(e.target.checked) }), label: "Portal Requires OTP", sx: styles.checkbox })) }) }), !hideSubmitButton && (_jsx(Grid2, { size: 12, children: _jsxs(Box, { sx: styles.buttonContainer, children: [onCancel && (_jsx(Button, { onClick: onCancel, disabled: loading, children: "Cancel" })), _jsx(Button, { type: "submit", variant: "contained", color: "primary", disabled: loading, children: loading
                                    ? mode === "edit"
                                        ? "Saving..."
                                        : "Creating..."
                                    : mode === "edit"
                                        ? "Save Changes"
                                        : "Create OEM Brand" })] }) }))] }) }));
};
