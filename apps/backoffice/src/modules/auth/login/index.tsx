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

import {
  LoginPageProps,
  useLink,
  useLogin,
  useRouterContext,
  useRouterType,
  useTranslate,
} from "@refinedev/core";

import { AuthLayout } from "../../../components/templates/auth-layout";
import { styles } from "../../../components/templates/auth-layout/styles";
import { type LoginFormData, createLoginSchema } from "./schema";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

export const Login: React.FC<LoginPageProps> = () => {
  const translate = useTranslate();
  const schema = createLoginSchema(translate);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const { mutate: login, isLoading } = useLogin<LoginFormData>();
  const routerType = useRouterType();
  const Link = useLink();
  const { Link: LegacyLink } = useRouterContext();
  const ActiveLink = routerType === "legacy" ? LegacyLink : Link;

  const [showPassword, setShowPassword] = React.useState(false);
  const handleTogglePasswordVisibility = () => setShowPassword((prev) => !prev);

  const onSubmit = (data: LoginFormData) => {
    login(data);
  };

  return (
    <AuthLayout
      pageTitle={translate("pages.login.title", "Sign In")}
      pageSubtitle={translate(
        "pages.login.subtitle",
        "Welcome back. Get ready to speed up your claims."
      )}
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
              id="email"
              label={translate("pages.login.fields.email", "Email")}
              placeholder="john@gmail.com"
              error={!!errors.email}
              helperText={errors.email?.message ?? ""}
              type="email"
              autoComplete="email"
              fullWidth
              required
              sx={styles.textField}
            />

            <TextField
              {...register("password")}
              id="password"
              label={translate("pages.login.fields.password", "Password")}
              error={!!errors.password}
              helperText={errors.password?.message ?? ""}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              fullWidth
              required
              sx={styles.textField}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={handleTogglePasswordVisibility}
                        edge="end"
                        tabIndex={-1}
                        sx={{
                          color: "text.secondary",
                          "&:hover": {
                            color: "text.primary",
                          },
                        }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              sx={{ ...styles.submitButton, mb: "4px" }}
              fullWidth
            >
              {isLoading
                ? translate("pages.login.loading", "Signing in...")
                : translate("pages.login.signin", "Sign in")}
            </Button>

            <Box sx={styles.linkContainer}>
              <Button
                variant="outlined"
                color="primary"
                component={ActiveLink}
                to="/forgot-password"
                fullWidth
              >
                {translate(
                  "pages.login.buttons.forgotPassword",
                  "Forgot password?"
                )}
              </Button>
            </Box>
          </Stack>
        </Box>

        <Divider sx={styles.divider} />

        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={1}
        >
          <Typography variant="body2" component="span" color="text.secondary">
            {translate(
              "pages.login.buttons.noAccount",
              "Don't have an account?"
            )}
          </Typography>
          <MuiLink
            variant="body2"
            color="primary"
            component={ActiveLink}
            underline="none"
            to="/register"
            sx={styles.authLink}
          >
            {translate("pages.login.signup", "Sign up")}
          </MuiLink>
        </Stack>
      </Stack>
    </AuthLayout>
  );
};
