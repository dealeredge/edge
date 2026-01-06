import { EMAIL_REGEX } from "../../../../constants";

import * as yup from "yup";

// Forgot password form field names
export const ForgotPasswordFields = {
  EMAIL: "email",
} as const;

// Base validation schemas
const validationSchemas = {
  email: (
    requiredMessage = "Email is required",
    invalidMessage = "Please enter a valid email address"
  ) =>
    yup.string().required(requiredMessage).matches(EMAIL_REGEX, invalidMessage),
};

// Create base forgot password schema
export const createBaseForgotPasswordSchema = (
  Fields: typeof ForgotPasswordFields
) => ({
  [Fields.EMAIL]: validationSchemas.email(
    "Please input your email!",
    "Please enter a valid email address"
  ),
});

// Forgot password schema factory
export const createForgotPasswordSchemas = (
  Fields: typeof ForgotPasswordFields
) => {
  const baseSchema = createBaseForgotPasswordSchema(Fields);

  return {
    forgotPasswordSchema: yup.object().shape({
      ...baseSchema,
    }),
  };
};

// Default schema instances
const { forgotPasswordSchema } =
  createForgotPasswordSchemas(ForgotPasswordFields);

export { forgotPasswordSchema };

// TypeScript type inference
export type ForgotPasswordFormData = yup.InferType<typeof forgotPasswordSchema>;
