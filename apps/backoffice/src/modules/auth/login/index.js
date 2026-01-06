import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useLink, useLogin, useRouterContext, useRouterType, useTranslate, } from "@refinedev/core";
import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { createLoginSchema } from "./schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
export const Login = () => {
    const translate = useTranslate();
    const schema = createLoginSchema(translate);
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange",
    });
    const { mutate: login, isLoading } = useLogin();
    const routerType = useRouterType();
    const Link = useLink();
    const { Link: LegacyLink } = useRouterContext();
    const ActiveLink = routerType === "legacy" ? LegacyLink : Link;
    const [showPassword, setShowPassword] = React.useState(false);
    const handleTogglePasswordVisibility = () => setShowPassword((prev) => !prev);
    const onSubmit = (data) => {
        login(data);
    };
    return (_jsx(AuthLayout, { pageTitle: translate("pages.login.title", "Sign In"), pageSubtitle: translate("pages.login.subtitle", "Welcome back. Get ready to speed up your claims."), children: _jsxs(Stack, { spacing: 3, children: [_jsx(Box, { component: "form", onSubmit: handleSubmit(onSubmit), sx: styles.form, children: _jsxs(Stack, { spacing: 3, children: [_jsx(TextField, { ...register("email"), id: "email", label: translate("pages.login.fields.email", "Email"), placeholder: "john@gmail.com", error: !!errors.email, helperText: errors.email?.message ?? "", type: "email", autoComplete: "email", fullWidth: true, required: true, sx: styles.textField }), _jsx(TextField, { ...register("password"), id: "password", label: translate("pages.login.fields.password", "Password"), error: !!errors.password, helperText: errors.password?.message ?? "", type: showPassword ? "text" : "password", autoComplete: "current-password", fullWidth: true, required: true, sx: styles.textField, slotProps: {
                                    input: {
                                        endAdornment: (_jsx(InputAdornment, { position: "end", children: _jsx(IconButton, { "aria-label": showPassword ? "Hide password" : "Show password", onClick: handleTogglePasswordVisibility, edge: "end", tabIndex: -1, sx: {
                                                    color: "text.secondary",
                                                    "&:hover": {
                                                        color: "text.primary",
                                                    },
                                                }, children: showPassword ? _jsx(VisibilityOff, {}) : _jsx(Visibility, {}) }) })),
                                    },
                                } }), _jsx(Button, { type: "submit", variant: "contained", disabled: isLoading, sx: { ...styles.submitButton, mb: "4px" }, fullWidth: true, children: isLoading
                                    ? translate("pages.login.loading", "Signing in...")
                                    : translate("pages.login.signin", "Sign in") }), _jsx(Box, { sx: styles.linkContainer, children: _jsx(Button, { variant: "outlined", color: "primary", component: ActiveLink, to: "/forgot-password", fullWidth: true, children: translate("pages.login.buttons.forgotPassword", "Forgot password?") }) })] }) }), _jsx(Divider, { sx: styles.divider }), _jsxs(Stack, { direction: "row", justifyContent: "center", alignItems: "center", spacing: 1, children: [_jsx(Typography, { variant: "body2", component: "span", color: "text.secondary", children: translate("pages.login.buttons.noAccount", "Don't have an account?") }), _jsx(MuiLink, { variant: "body2", color: "primary", component: ActiveLink, underline: "none", to: "/register", sx: styles.authLink, children: translate("pages.login.signup", "Sign up") })] })] }) }));
};
