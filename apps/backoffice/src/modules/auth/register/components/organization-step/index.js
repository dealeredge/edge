import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { styles } from "./styles";
import { Controller } from "react-hook-form";
export const OrganizationStep = ({ register, errors, control, oemList, isOemLoading, dmsList, isDmsLoading, monthlyProcessedWarrantyClaimsOptions, }) => {
    return (_jsxs(Stack, { spacing: 2, children: [_jsx(TextField, { ...register("organization"), id: "organization", size: "medium", label: "Dealership name", placeholder: "Your Dealership Name", error: !!errors.organization, helperText: errors.organization?.message ?? "", name: "organization", fullWidth: true, required: true, sx: styles.textField }), _jsx(TextField, { ...register("location"), id: "location", size: "medium", label: "Business location", placeholder: "City, State", error: !!errors.location, helperText: errors.location?.message ?? "", name: "location", fullWidth: true, required: true, sx: styles.textField }), _jsx(Controller, { name: "oemIds", control: control, render: ({ field }) => (_jsxs(FormControl, { fullWidth: true, error: !!errors.oemIds, sx: styles.textField, children: [_jsx(InputLabel, { id: "oemIds-label", children: "OEM partners" }), _jsx(Select, { labelId: "oemIds-label", id: "oemIds", multiple: true, value: field.value, onChange: (event) => {
                                field.onChange(event.target.value);
                            }, label: "OEM partners", disabled: isOemLoading, renderValue: (selected) => (_jsx(Box, { sx: { display: "flex", flexWrap: "wrap", gap: 0.5 }, children: selected.map((value) => {
                                    const oem = oemList?.data?.find((o) => o.id === value);
                                    return (_jsx(Chip, { label: oem?.name || value, size: "small" }, value));
                                }) })), children: isOemLoading ? (_jsx(MenuItem, { disabled: true, children: "Loading OEM partners..." })) : (oemList?.data?.map((oem) => (_jsx(MenuItem, { value: oem.id, children: oem.name }, oem.id)))) }), _jsx(FormHelperText, { children: errors.oemIds?.message ?? "" })] })) }), _jsxs(Grid2, { container: true, spacing: 2, children: [_jsx(Grid2, { size: { xs: 12, sm: 6 }, children: _jsxs(FormControl, { fullWidth: true, error: !!errors.dmsId, required: true, children: [_jsx(InputLabel, { id: "dms-select-label", children: "DMS system" }), _jsx(Controller, { name: "dmsId", control: control, render: ({ field }) => (_jsx(Select, { ...field, labelId: "dms-select-label", id: "dms-select", label: "DMS system", error: !!errors.dmsId, disabled: isDmsLoading, children: isDmsLoading ? (_jsx(MenuItem, { disabled: true, children: "Loading DMS systems..." })) : (dmsList?.data?.map((dms) => (_jsx(MenuItem, { value: dms.id, children: dms.name }, dms.id)))) })) }), errors.dmsId && (_jsx(FormHelperText, { children: errors.dmsId.message }))] }) }), _jsx(Grid2, { size: { xs: 12, sm: 6 }, children: _jsxs(FormControl, { fullWidth: true, error: !!errors.monthlyProcessedWarrantyClaims, required: true, children: [_jsx(InputLabel, { id: "warranty-claims-select-label", children: "Average monthly Warranty RO's" }), _jsx(Controller, { name: "monthlyProcessedWarrantyClaims", control: control, render: ({ field }) => (_jsx(Select, { ...field, labelId: "warranty-claims-select-label", id: "warranty-claims-select", label: "Average monthly Warranty RO's", error: !!errors.monthlyProcessedWarrantyClaims, children: monthlyProcessedWarrantyClaimsOptions.map((option) => (_jsx(MenuItem, { value: option.value, children: option.label }, option.value))) })) }), errors.monthlyProcessedWarrantyClaims && (_jsx(FormHelperText, { children: errors.monthlyProcessedWarrantyClaims.message }))] }) })] })] }));
};
