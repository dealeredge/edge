import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useForgotPassword, useLink, useRouterContext, useRouterType, } from "@refinedev/core";
import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { forgotPasswordSchema } from "./schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
export const ForgotPassword = () => {
    const { mutate: forgotPassword } = useForgotPassword();
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: yupResolver(forgotPasswordSchema),
        mode: "onChange",
        defaultValues: {
            email: "",
        },
    });
    const routerType = useRouterType();
    const Link = useLink();
    const { Link: LegacyLink } = useRouterContext();
    const ActiveLink = routerType === "legacy" ? LegacyLink : Link;
    const onSubmit = (data) => {
        forgotPassword(data);
    };
    return (_jsx(AuthLayout, { pageTitle: "Forgot Password", pageSubtitle: "Enter your email to reset your password.", mobileHeaderTitle: "Reset Password", mobileHeaderDescription: "Get back to managing your claims.", children: _jsx(Stack, { spacing: 3, children: _jsx(Box, { component: "form", onSubmit: handleSubmit(onSubmit), sx: styles.form, children: _jsxs(Stack, { spacing: 3, children: [_jsx(TextField, { ...register("email"), label: "Email", type: "email", error: !!errors.email, helperText: errors.email?.message ?? "", required: true, fullWidth: true, sx: styles.textField }), _jsx(Button, { type: "submit", variant: "contained", sx: { mb: "4px" }, fullWidth: true, children: "Send Reset Link" }), _jsx(Box, { sx: styles.linkContainer, children: _jsx(Button, { variant: "outlined", component: ActiveLink, to: "/login", fullWidth: true, children: "Back to login" }) })] }) }) }) }));
};
