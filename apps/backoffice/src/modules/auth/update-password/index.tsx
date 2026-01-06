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
import { type UpdatePasswordFormData, updatePasswordSchema } from "./schema";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

type UpdatePasswordVariables = {
  password: string;
  confirmPassword: string;
  token: string;
};

export const UpdatePassword = () => {
  const { mutate: updatePassword } =
    useUpdatePassword<UpdatePasswordVariables>();
  const { params } = useParsed();
  const { push } = useNavigation();
  const token = (params?.token as string) || "";
  const isFirstLogin = params?.isFirstLogin === "true";

  // Password visibility state
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatePasswordFormData>({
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

  const onSubmit = (data: UpdatePasswordFormData) => {
    updatePassword(
      {
        ...data,
        token,
      },
      {
        onSuccess: (response) => {
          if (response?.redirectTo) {
            push(response.redirectTo);
          }
        },
      }
    );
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

  return (
    <AuthLayout
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      mobileHeaderTitle={mobileHeaderTitle}
      mobileHeaderDescription={mobileHeaderDescription}
    >
      <Stack spacing={3}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={styles.form}
        >
          <Stack spacing={3}>
            <TextField
              {...register("password")}
              label="New Password"
              type={showPassword ? "text" : "password"}
              error={!!errors.password}
              helperText={errors.password?.message ?? ""}
              fullWidth
              required
              sx={styles.textField}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleTogglePasswordVisibility}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              {...register("confirmPassword")}
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message ?? ""}
              fullWidth
              required
              sx={styles.textField}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleToggleConfirmPasswordVisibility}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button type="submit" variant="contained" fullWidth>
              {isFirstLogin ? "Set Password" : "Update Password"}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </AuthLayout>
  );
};
