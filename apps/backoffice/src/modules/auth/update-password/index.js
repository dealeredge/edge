import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useNavigation, useParsed, useUpdatePassword } from "@refinedev/core";
import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { updatePasswordSchema } from "./schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
export const UpdatePassword = () => {
    const { mutate: updatePassword } = useUpdatePassword();
    const { params } = useParsed();
    const { push } = useNavigation();
    const token = params?.token || "";
    const isFirstLogin = params?.isFirstLogin === "true";
    // Password visibility state
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: yupResolver(updatePasswordSchema),
        mode: "onChange",
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });
    const handleTogglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };
    const handleToggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };
    const onSubmit = (data) => {
        updatePassword({
            ...data,
            token,
        }, {
            onSuccess: (response) => {
                if (response?.redirectTo) {
                    push(response.redirectTo);
                }
            },
        });
    };
    const pageTitle = isFirstLogin ? "Set Up Password" : "Update Password";
    const pageSubtitle = isFirstLogin
        ? "Please set up your password to complete your account setup."
        : "Enter your new password to complete the reset process.";
    const mobileHeaderTitle = isFirstLogin
        ? "Set Up Password"
        : "Update Password";
    const mobileHeaderDescription = isFirstLogin
        ? "Welcome! Let's set up your password to get started."
        : "Almost done - just set your new password.";
    return (_jsx(AuthLayout, { pageTitle: pageTitle, pageSubtitle: pageSubtitle, mobileHeaderTitle: mobileHeaderTitle, mobileHeaderDescription: mobileHeaderDescription, children: _jsx(Stack, { spacing: 3, children: _jsx(Box, { component: "form", onSubmit: handleSubmit(onSubmit), sx: styles.form, children: _jsxs(Stack, { spacing: 3, children: [_jsx(TextField, { ...register("password"), label: "New Password", type: showPassword ? "text" : "password", error: !!errors.password, helperText: errors.password?.message ?? "", fullWidth: true, required: true, sx: styles.textField, InputProps: {
                                endAdornment: (_jsx(InputAdornment, { position: "end", children: _jsx(IconButton, { onClick: handleTogglePasswordVisibility, edge: "end", children: showPassword ? _jsx(VisibilityOff, {}) : _jsx(Visibility, {}) }) })),
                            } }), _jsx(TextField, { ...register("confirmPassword"), label: "Confirm Password", type: showConfirmPassword ? "text" : "password", error: !!errors.confirmPassword, helperText: errors.confirmPassword?.message ?? "", fullWidth: true, required: true, sx: styles.textField, InputProps: {
                                endAdornment: (_jsx(InputAdornment, { position: "end", children: _jsx(IconButton, { onClick: handleToggleConfirmPasswordVisibility, edge: "end", children: showConfirmPassword ? _jsx(VisibilityOff, {}) : _jsx(Visibility, {}) }) })),
                            } }), _jsx(Button, { type: "submit", variant: "contained", fullWidth: true, children: isFirstLogin ? "Set Password" : "Update Password" })] }) }) }) }));
};
