import React from "react";

import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import { RegisterFormData } from "../../schema";
import { styles } from "./styles";

import { Control, FieldErrors } from "react-hook-form";
import { UseFormRegister } from "react-hook-form";

export interface AdministratorStepProps {
  register: UseFormRegister<RegisterFormData>;
  errors: FieldErrors<RegisterFormData>;
  control: Control<RegisterFormData>;
}

export const AdministratorStep: React.FC<AdministratorStepProps> = ({
  register,
  errors,
}) => {
  return (
    <Stack spacing={2}>
      <TextField
        {...register("firstName")}
        id="firstName"
        size="medium"
        label="First name"
        placeholder="John"
        error={!!errors.firstName}
        helperText={errors.firstName?.message ?? ""}
        name="firstName"
        autoComplete="given-name"
        fullWidth
        required
        sx={styles.textField}
      />
      <TextField
        {...register("lastName")}
        id="lastName"
        size="medium"
        label="Last name"
        placeholder="Doe"
        error={!!errors.lastName}
        helperText={errors.lastName?.message ?? ""}
        name="lastName"
        autoComplete="family-name"
        fullWidth
        required
        sx={styles.textField}
      />
      <TextField
        {...register("email")}
        id="email"
        size="medium"
        label="Email address"
        placeholder="john.doe@company.com"
        error={!!errors.email}
        helperText={errors.email?.message ?? ""}
        name="email"
        autoComplete="email"
        type="email"
        fullWidth
        required
        sx={styles.textField}
      />
      <TextField
        {...register("phone")}
        id="phone"
        size="medium"
        label="Phone number"
        placeholder="+1234567890"
        error={!!errors.phone}
        helperText={errors.phone?.message ?? ""}
        name="phone"
        autoComplete="tel"
        type="tel"
        fullWidth
        required
        sx={styles.textField}
      />
    </Stack>
  );
};
