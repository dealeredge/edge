import { EMAIL_REGEX } from "../../../../constants";

import * as yup from "yup";

// Login form field names
export const LoginFields = {
  EMAIL: "email",
  PASSWORD: "password",
} as const;

// Base validation schemas
const validationSchemas = {
  email: (
    requiredMessage = "Email is required",
    invalidMessage = "Please enter a valid email address"
  ) =>
    yup.string().required(requiredMessage).matches(EMAIL_REGEX, invalidMessage),

  password: (
    requiredMessage = "Password is required",
    minLength = 6,
    minLengthMessage = "Password must be at least 6 characters"
  ) => yup.string().required(requiredMessage).min(minLength, minLengthMessage),
};

// Create base login schema
export const createBaseLoginSchema = (Fields: typeof LoginFields) => ({
  [Fields.EMAIL]: validationSchemas.email(
    "Email is required",
    "Please enter a valid email"
  ),
  [Fields.PASSWORD]: validationSchemas.password(
    "Password is required",
    6,
    "Password must be at least 6 characters"
  ),
});

// Login schema factory
export const createLoginSchemas = (Fields: typeof LoginFields) => {
  const baseSchema = createBaseLoginSchema(Fields);

  return {
    loginSchema: yup.object().shape({
      ...baseSchema,
    }),
  };
};

// Default schema instances
const { loginSchema } = createLoginSchemas(LoginFields);

export { loginSchema };

// Schema with translations
export const createLoginSchema = (
  translate: (key: string, fallback: string) => string
) =>
  yup.object().shape({
    [LoginFields.EMAIL]: validationSchemas.email(
      translate("pages.login.errors.requiredEmail", "Email is required"),
      translate("pages.login.errors.invalidEmail", "Please enter a valid email")
    ),
    [LoginFields.PASSWORD]: validationSchemas.password(
      translate("pages.login.errors.requiredPassword", "Password is required"),
      6,
      translate(
        "pages.login.errors.minPassword",
        "Password must be at least 6 characters"
      )
    ),
  });

// TypeScript type inference
export type LoginFormData = yup.InferType<typeof loginSchema>;
