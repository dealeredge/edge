import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EmailIcon from "@mui/icons-material/Email";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { styles } from "./styles";
export const RegisterSuccess = ({ Link }) => {
    return (_jsxs(Stack, { spacing: 4, sx: styles.container, children: [_jsx(Box, { sx: styles.iconContainer, children: _jsx(CheckCircleIcon, { sx: styles.successIcon }) }), _jsxs(Stack, { spacing: 2, sx: styles.messageContainer, children: [_jsx(Typography, { variant: "h4", sx: styles.title, children: "Application Submitted Successfully!" }), _jsx(Typography, { variant: "body1", sx: styles.subtitle, children: "Thank you for your interest in DealerEdge. Your application has been received and is being reviewed by our team." })] }), _jsxs(Stack, { spacing: 3, sx: styles.nextStepsContainer, children: [_jsx(Typography, { variant: "h6", sx: styles.nextStepsTitle, children: "What happens next?" }), _jsxs(Stack, { spacing: 2, children: [_jsxs(Box, { sx: styles.stepItem, children: [_jsx(EmailIcon, { sx: styles.stepIcon }), _jsx(Typography, { variant: "body2", sx: styles.stepText, children: "You'll receive a confirmation email within the next few minutes" })] }), _jsxs(Box, { sx: styles.stepItem, children: [_jsx(Box, { sx: styles.stepNumber, children: "2" }), _jsx(Typography, { variant: "body2", sx: styles.stepText, children: "Our team will review your application within 1-2 business days" })] }), _jsxs(Box, { sx: styles.stepItem, children: [_jsx(Box, { sx: styles.stepNumber, children: "3" }), _jsx(Typography, { variant: "body2", sx: styles.stepText, children: "Once approved, you'll receive login credentials and setup instructions" })] })] })] }), _jsxs(Stack, { spacing: 2, sx: styles.actionsContainer, children: [_jsx(Button, { variant: "contained", component: Link, to: "/login", sx: styles.primaryButton, fullWidth: true, children: "Continue to Sign In" }), _jsxs(Typography, { variant: "body2", sx: styles.helpText, children: ["Questions? Contact us at", " ", _jsx(MuiLink, { href: "mailto:support@dealeredge.io", sx: styles.supportLink, children: "support@dealeredge.io" })] })] })] }));
};
