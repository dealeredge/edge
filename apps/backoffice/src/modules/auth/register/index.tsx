import * as React from "react";

import Alert from "@mui/material/Alert";
import type { BoxProps } from "@mui/material/Box";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { CardContentProps } from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Typography from "@mui/material/Typography";

import type { RegisterPageProps } from "@refinedev/core";
import {
  useLink,
  useList,
  useNavigation,
  useRegister,
  useRouterContext,
  useRouterType,
  useTranslate,
} from "@refinedev/core";

import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { AdministratorStep } from "./components/administrator-step";
import { OrganizationStep } from "./components/organization-step";
import { RegisterSuccess } from "./components/register-success";
import {
  type RegisterFormData,
  createAdministratorSchema,
  createOrganizationSchema,
  createRegisterSchema,
} from "./schema";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { SubmitHandler } from "react-hook-form";
import { useSearchParams } from "react-router";

const steps = [
  {
    label: "Administrator information",
  },
  {
    label: "Organization details",
  },
];

export const Register: React.FC<
  RegisterPageProps<BoxProps, CardContentProps>
> = () => {
  const translate = useTranslate();
  const schema = createRegisterSchema(translate);
  const administratorSchema = createAdministratorSchema(translate);
  const organizationSchema = createOrganizationSchema(translate);
  const { push } = useNavigation();
  const [searchParams] = useSearchParams();
  const isSuccess = searchParams.get("isSuccess") === "true";
  const [activeStep, setActiveStep] = React.useState(0);

  const {
    register,
    handleSubmit,
    control,
    setError,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormData>({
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

  const { mutate: registerMutate, isLoading } = useRegister<RegisterFormData>({
    mutationOptions: {
      onSuccess: (response: any) => {
        if (!response.success && response.error) {
          const errorData = response.error as any;

          if (errorData.statusCode === 409) {
            // Handle conflict errors (email or dealership already exists)
            if (errorData.message.toLowerCase().includes("email")) {
              setError("email", {
                type: "manual",
                message: "This email is already registered",
              });
              // Go back to step 1 if email error
              setActiveStep(0);
            } else if (errorData.message.toLowerCase().includes("dealership")) {
              setError("organization", {
                type: "manual",
                message: "This dealership name is already registered",
              });
              // Go back to step 2 if organization error
              setActiveStep(1);
            }
          } else {
            // Handle other errors
            setApiError(
              errorData.message || "Something went wrong. Please try again."
            );
          }
        } else {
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
  const [apiError, setApiError] = React.useState<string | null>(null);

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
        await administratorSchema.validate(
          {
            firstName: currentValues.firstName,
            lastName: currentValues.lastName,
            email: currentValues.email,
            phone: currentValues.phone,
          },
          { abortEarly: false }
        );

        // If validation passes, move to next step
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      } catch (validationErrors: any) {
        // Trigger validation only for administrator fields
        trigger(["firstName", "lastName", "email", "phone"]);
      }
    } else if (activeStep < steps.length - 1) {
      // For other steps, allow free navigation
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    // Validate entire form before submitting
    const currentValues = getValues();

    try {
      // Validate all fields using the main schema
      await schema.validate(currentValues, { abortEarly: false });

      setApiError(null);
      registerMutate(data);
    } catch (validationErrors: any) {
      // If validation fails, navigate to the first step with errors
      const errors = validationErrors.inner || [];
      const administratorFields = ["firstName", "lastName", "email", "phone"];

      // Check if there are administrator field errors
      const hasAdministratorErrors = errors.some((error: any) =>
        administratorFields.includes(error.path)
      );

      if (hasAdministratorErrors && activeStep !== 0) {
        setActiveStep(0);
      }

      // Trigger form validation to show errors
      trigger();
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <AdministratorStep
            register={register}
            errors={errors}
            control={control}
          />
        );
      case 1:
        return (
          <OrganizationStep
            register={register}
            errors={errors}
            control={control}
            oemList={oemList}
            isOemLoading={isOemLoading}
            dmsList={dmsList}
            isDmsLoading={isDmsLoading}
            monthlyProcessedWarrantyClaimsOptions={
              monthlyProcessedWarrantyClaimsOptions
            }
          />
        );
      default:
        return null;
    }
  };

  // Show success UI if isSuccess parameter is present
  if (isSuccess) {
    return (
      <AuthLayout
        pageTitle="Registration Successful"
        mobileHeaderTitle="Welcome to DealerEdge"
        mobileHeaderDescription="Your application has been submitted successfully."
      >
        <RegisterSuccess Link={ActiveLink} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      pageTitle="Create your organization account"
      mobileHeaderTitle="Join DealerEdge"
      mobileHeaderDescription="Automate claims. Cut delays. Get paid faster."
      pageSubtitle="Fill out the form below to request access. Your application will be reviewed by an administrator."
    >
      <Stack spacing={4}>
        {/* Stepper */}
        <Box sx={{ width: "100%" }}>
          <Stepper activeStep={activeStep}>
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel
                  sx={{
                    "& .MuiStepLabel-label": {
                      fontSize: { xs: "0.875rem", sm: "1rem" },
                    },
                  }}
                >
                  <Typography variant="body2" fontWeight={500}>
                    {step.label}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Stack
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          spacing={2}
        >
          {apiError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {apiError}
            </Alert>
          )}

          {/* Step Content */}
          <Box sx={{ minHeight: 400 }}>
            <Stack spacing={2}>
              {renderStepContent(activeStep)}

              {/* Navigation Buttons */}
              {activeStep === 0 ? (
                // First step: Only Next button, full width
                <Button
                  onClick={handleNext}
                  variant="contained"
                  fullWidth
                  sx={{ textTransform: "capitalize", mb: "4px" }}
                >
                  Next
                </Button>
              ) : (
                // Second step: Submit button first, then Back button
                <Stack spacing={2}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isLoading}
                    fullWidth
                    sx={{
                      ...styles.submitButton,
                      textTransform: "capitalize",
                      mb: "4px",
                    }}
                  >
                    {isLoading
                      ? "Submitting application..."
                      : "Submit application"}
                  </Button>
                  <Button
                    onClick={handleBack}
                    variant="outlined"
                    fullWidth
                    sx={{ textTransform: "capitalize" }}
                  >
                    Back
                  </Button>
                </Stack>
              )}

              <Divider sx={styles.divider} />

              <Stack
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={1}
              >
                <Typography
                  variant="body2"
                  component="span"
                  color="text.secondary"
                >
                  Already have an account?
                </Typography>
                <MuiLink
                  sx={styles.authLink}
                  component={ActiveLink}
                  to="/login"
                >
                  Sign in
                </MuiLink>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      </Stack>
    </AuthLayout>
  );
};
