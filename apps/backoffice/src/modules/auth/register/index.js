import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Typography from "@mui/material/Typography";
import { useLink, useList, useNavigation, useRegister, useRouterContext, useRouterType, useTranslate, } from "@refinedev/core";
import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { AdministratorStep } from "./components/administrator-step";
import { OrganizationStep } from "./components/organization-step";
import { RegisterSuccess } from "./components/register-success";
import { createAdministratorSchema, createOrganizationSchema, createRegisterSchema, } from "./schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router";
const steps = [
    {
        label: "Administrator information",
    },
    {
        label: "Organization details",
    },
];
export const Register = () => {
    const translate = useTranslate();
    const schema = createRegisterSchema(translate);
    const administratorSchema = createAdministratorSchema(translate);
    const organizationSchema = createOrganizationSchema(translate);
    const { push } = useNavigation();
    const [searchParams] = useSearchParams();
    const isSuccess = searchParams.get("isSuccess") === "true";
    const [activeStep, setActiveStep] = React.useState(0);
    const { register, handleSubmit, control, setError, trigger, getValues, formState: { errors }, } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange",
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            organization: "",
            location: "",
            oemIds: [],
            dmsId: "",
            monthlyProcessedWarrantyClaims: "",
        },
    });
    const { mutate: registerMutate, isLoading } = useRegister({
        mutationOptions: {
            onSuccess: (response) => {
                if (!response.success && response.error) {
                    const errorData = response.error;
                    if (errorData.statusCode === 409) {
                        // Handle conflict errors (email or dealership already exists)
                        if (errorData.message.toLowerCase().includes("email")) {
                            setError("email", {
                                type: "manual",
                                message: "This email is already registered",
                            });
                            // Go back to step 1 if email error
                            setActiveStep(0);
                        }
                        else if (errorData.message.toLowerCase().includes("dealership")) {
                            setError("organization", {
                                type: "manual",
                                message: "This dealership name is already registered",
                            });
                            // Go back to step 2 if organization error
                            setActiveStep(1);
                        }
                    }
                    else {
                        // Handle other errors
                        setApiError(errorData.message || "Something went wrong. Please try again.");
                    }
                }
                else {
                    // Success case - navigate to success state
                    push("/register?isSuccess=true");
                }
            },
        },
    });
    const routerType = useRouterType();
    const Link = useLink();
    const { Link: LegacyLink } = useRouterContext();
    const ActiveLink = routerType === "legacy" ? LegacyLink : Link;
    const [apiError, setApiError] = React.useState(null);
    const { data: oemList, isLoading: isOemLoading } = useList({
        resource: "oems",
        config: {
            pagination: {
                current: 1,
                pageSize: 100,
            },
        },
    });
    const { data: dmsList, isLoading: isDmsLoading } = useList({
        resource: "dms",
        config: {
            pagination: {
                current: 1,
                pageSize: 100,
            },
        },
    });
    const monthlyProcessedWarrantyClaimsOptions = [
        { value: "LESS_THAN_100", label: "Less than 100" },
        { value: "BETWEEN_100_AND_250", label: "Between 100 and 250" },
        { value: "MORE_THAN_250", label: "More than 250" },
    ];
    const handleNext = async () => {
        // Validate step 0 (administrator fields) before moving to step 1
        if (activeStep === 0) {
            const currentValues = getValues();
            try {
                // Validate administrator fields
                await administratorSchema.validate({
                    firstName: currentValues.firstName,
                    lastName: currentValues.lastName,
                    email: currentValues.email,
                    phone: currentValues.phone,
                }, { abortEarly: false });
                // If validation passes, move to next step
                setActiveStep((prevActiveStep) => prevActiveStep + 1);
            }
            catch (validationErrors) {
                // Trigger validation only for administrator fields
                trigger(["firstName", "lastName", "email", "phone"]);
            }
        }
        else if (activeStep < steps.length - 1) {
            // For other steps, allow free navigation
            setActiveStep((prevActiveStep) => prevActiveStep + 1);
        }
    };
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };
    const onSubmit = async (data) => {
        // Validate entire form before submitting
        const currentValues = getValues();
        try {
            // Validate all fields using the main schema
            await schema.validate(currentValues, { abortEarly: false });
            setApiError(null);
            registerMutate(data);
        }
        catch (validationErrors) {
            // If validation fails, navigate to the first step with errors
            const errors = validationErrors.inner || [];
            const administratorFields = ["firstName", "lastName", "email", "phone"];
            // Check if there are administrator field errors
            const hasAdministratorErrors = errors.some((error) => administratorFields.includes(error.path));
            if (hasAdministratorErrors && activeStep !== 0) {
                setActiveStep(0);
            }
            // Trigger form validation to show errors
            trigger();
        }
    };
    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (_jsx(AdministratorStep, { register: register, errors: errors, control: control }));
            case 1:
                return (_jsx(OrganizationStep, { register: register, errors: errors, control: control, oemList: oemList, isOemLoading: isOemLoading, dmsList: dmsList, isDmsLoading: isDmsLoading, monthlyProcessedWarrantyClaimsOptions: monthlyProcessedWarrantyClaimsOptions }));
            default:
                return null;
        }
    };
    // Show success UI if isSuccess parameter is present
    if (isSuccess) {
        return (_jsx(AuthLayout, { pageTitle: "Registration Successful", mobileHeaderTitle: "Welcome to DealerEdge", mobileHeaderDescription: "Your application has been submitted successfully.", children: _jsx(RegisterSuccess, { Link: ActiveLink }) }));
    }
    return (_jsx(AuthLayout, { pageTitle: "Create your organization account", mobileHeaderTitle: "Join DealerEdge", mobileHeaderDescription: "Automate claims. Cut delays. Get paid faster.", pageSubtitle: "Fill out the form below to request access. Your application will be reviewed by an administrator.", children: _jsxs(Stack, { spacing: 4, children: [_jsx(Box, { sx: { width: "100%" }, children: _jsx(Stepper, { activeStep: activeStep, children: steps.map((step, index) => (_jsx(Step, { children: _jsx(StepLabel, { sx: {
                                    "& .MuiStepLabel-label": {
                                        fontSize: { xs: "0.875rem", sm: "1rem" },
                                    },
                                }, children: _jsx(Typography, { variant: "body2", fontWeight: 500, children: step.label }) }) }, step.label))) }) }), _jsxs(Stack, { component: "form", onSubmit: handleSubmit(onSubmit), noValidate: true, spacing: 2, children: [apiError && (_jsx(Alert, { severity: "error", sx: { mb: 2 }, children: apiError })), _jsx(Box, { sx: { minHeight: 400 }, children: _jsxs(Stack, { spacing: 2, children: [renderStepContent(activeStep), activeStep === 0 ? (
                                    // First step: Only Next button, full width
                                    _jsx(Button, { onClick: handleNext, variant: "contained", fullWidth: true, sx: { textTransform: "capitalize", mb: "4px" }, children: "Next" })) : (
                                    // Second step: Submit button first, then Back button
                                    _jsxs(Stack, { spacing: 2, children: [_jsx(Button, { type: "submit", variant: "contained", disabled: isLoading, fullWidth: true, sx: {
                                                    ...styles.submitButton,
                                                    textTransform: "capitalize",
                                                    mb: "4px",
                                                }, children: isLoading
                                                    ? "Submitting application..."
                                                    : "Submit application" }), _jsx(Button, { onClick: handleBack, variant: "outlined", fullWidth: true, sx: { textTransform: "capitalize" }, children: "Back" })] })), _jsx(Divider, { sx: styles.divider }), _jsxs(Stack, { direction: "row", justifyContent: "center", alignItems: "center", spacing: 1, children: [_jsx(Typography, { variant: "body2", component: "span", color: "text.secondary", children: "Already have an account?" }), _jsx(MuiLink, { sx: styles.authLink, component: ActiveLink, to: "/login", children: "Sign in" })] })] }) })] })] }) }));
};
