import * as yup from "yup";

// Update password form field names
export const UpdatePasswordFields = {
  PASSWORD: "password",
  CONFIRM_PASSWORD: "confirmPassword",
} as const;

// Base validation schemas
const validationSchemas = {
  password: (
    requiredMessage = "Password is required",
    minLength = 8,
    minLengthMessage = "Password must be at least 8 characters"
  ) => yup.string().required(requiredMessage).min(minLength, minLengthMessage),

  confirmPassword: (
    requiredMessage = "Please confirm your password",
    mismatchMessage = "The two passwords do not match"
  ) =>
    yup
      .string()
      .required(requiredMessage)
      .oneOf([yup.ref("password")], mismatchMessage),
};

// Create base update password schema
export const createBaseUpdatePasswordSchema = (
  Fields: typeof UpdatePasswordFields
) => ({
  [Fields.PASSWORD]: validationSchemas.password(
    "Please input your new password!",
    8,
    "Password must be at least 8 characters"
  ),
  [Fields.CONFIRM_PASSWORD]: validationSchemas.confirmPassword(
    "Please confirm your password!",
    "The two passwords do not match!"
  ),
});

// Update password schema factory
export const createUpdatePasswordSchemas = (
  Fields: typeof UpdatePasswordFields
) => {
  const baseSchema = createBaseUpdatePasswordSchema(Fields);

  return {
    updatePasswordSchema: yup.object().shape({
      ...baseSchema,
    }),
  };
};

// Default schema instances
const { updatePasswordSchema } =
  createUpdatePasswordSchemas(UpdatePasswordFields);

export { updatePasswordSchema };

// TypeScript type inference
export type UpdatePasswordFormData = yup.InferType<typeof updatePasswordSchema>;
