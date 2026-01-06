import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Button, FormControl, FormHelperText, Grid, InputLabel, MenuItem, Select, TextField, Typography, } from "@mui/material";
import { useList } from "@refinedev/core";
import { styles } from "./styles";
import { useForm, Controller } from "react-hook-form";
export const DealershipForm = ({ initialValues, onSubmit, mode = "create", loading = false, hideSubmitButton = false, onCancel, }) => {
    const { data: dmsData } = useList({
        resource: "dms",
    });
    const { data: oemData } = useList({
        resource: "oems",
    });
    const { control, watch, handleSubmit } = useForm({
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
    const handleFormSubmit = (data) => {
        // In edit mode, exclude email from the payload
        if (mode === "edit") {
            const { email, ...adminUserWithoutEmail } = data.adminUser;
            onSubmit({
                ...data,
                adminUser: adminUserWithoutEmail,
            });
        }
        else {
            onSubmit(data);
        }
    };
    return (_jsx(Box, { component: "form", onSubmit: handleSubmit(handleFormSubmit), sx: styles.form, children: _jsxs(Grid, { container: true, spacing: 2, children: [_jsx(Grid, { item: true, xs: 12, children: _jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Dealership Information" }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "name", control: control, rules: { required: "Name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "location", control: control, rules: { required: "Location is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Location *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "dmsId", control: control, rules: { required: "DMS is required" }, render: ({ field, fieldState }) => (_jsxs(FormControl, { fullWidth: true, error: !!fieldState.error, children: [_jsx(InputLabel, { children: "DMS *" }), _jsx(Select, { ...field, label: "DMS *", value: selectedDmsId || "", disabled: mode === "edit", sx: styles.select, children: dmsData?.data?.map((dms) => (_jsx(MenuItem, { value: dms.id, children: dms.name }, dms.id))) }), fieldState.error && (_jsx(FormHelperText, { children: fieldState.error.message }))] })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "oemIds", control: control, rules: { required: "At least one OEM is required" }, render: ({ field, fieldState }) => (_jsxs(FormControl, { fullWidth: true, error: !!fieldState.error, children: [_jsx(InputLabel, { children: "OEMs *" }), _jsx(Select, { ...field, multiple: true, label: "OEMs *", value: selectedOemIds, sx: styles.select, children: oemData?.data?.map((oem) => (_jsx(MenuItem, { value: oem.id, children: oem.name }, oem.id))) }), fieldState.error && (_jsx(FormHelperText, { children: fieldState.error.message }))] })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Administrator Information" }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, children: _jsx(Controller, { name: "adminUser.firstName", control: control, rules: { required: "First name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "First Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, children: _jsx(Controller, { name: "adminUser.lastName", control: control, rules: { required: "Last name is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Last Name *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "adminUser.email", control: control, rules: {
                            required: mode === "create" ? "Email is required" : false,
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "Invalid email address",
                            },
                        }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: mode === "create" ? "Email *" : "Email", fullWidth: true, disabled: mode === "edit", error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), _jsx(Grid, { item: true, xs: 12, children: _jsx(Controller, { name: "adminUser.phone", control: control, rules: { required: "Phone number is required" }, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, label: "Phone *", fullWidth: true, error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.field })) }) }), !hideSubmitButton && (_jsx(Grid, { item: true, xs: 12, children: _jsxs(Box, { sx: styles.actions, children: [onCancel && (_jsx(Button, { onClick: onCancel, variant: "outlined", sx: styles.cancelButton, children: "Cancel" })), _jsx(Button, { type: "submit", variant: "contained", disabled: loading, sx: styles.submitButton, children: loading
                                    ? "Saving..."
                                    : mode === "edit"
                                        ? "Save Changes"
                                        : "Create Dealership" })] }) }))] }) }));
};
export default DealershipForm;
export * from "./index";
