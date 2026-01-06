import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import {
  useForgotPassword,
  useLink,
  useRouterContext,
  useRouterType,
} from "@refinedev/core";

import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { type ForgotPasswordFormData, forgotPasswordSchema } from "./schema";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

export const ForgotPassword = () => {
  const { mutate: forgotPassword } = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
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

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword(data);
  };

  return (
    <AuthLayout
      pageTitle="Forgot Password"
      pageSubtitle="Enter your email to reset your password."
      mobileHeaderTitle="Reset Password"
      mobileHeaderDescription="Get back to managing your claims."
    >
      <Stack spacing={3}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={styles.form}
        >
          <Stack spacing={3}>
            <TextField
              {...register("email")}
              label="Email"
              type="email"
              error={!!errors.email}
              helperText={errors.email?.message ?? ""}
              required
              fullWidth
              sx={styles.textField}
            />

            <Button
              type="submit"
              variant="contained"
              sx={{ mb: "4px" }}
              fullWidth
            >
              Send Reset Link
            </Button>

            <Box sx={styles.linkContainer}>
              <Button
                variant="outlined"
                component={ActiveLink}
                to="/login"
                fullWidth
              >
                Back to login
              </Button>
            </Box>
          </Stack>
        </Box>
      </Stack>
    </AuthLayout>
  );
};
