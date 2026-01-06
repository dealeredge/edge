import { EMAIL_REGEX, PHONE_REGEX } from "../../../../constants";

import * as yup from "yup";

// Register form field names
export const RegisterFields = {
  FIRST_NAME: "firstName",
  LAST_NAME: "lastName",
  EMAIL: "email",
  PHONE: "phone",
  ORGANIZATION: "organization",
  LOCATION: "location",
  OEM_IDS: "oemIds",
  DMS_ID: "dmsId",
  MONTHLY_PROCESSED_WARRANTY_CLAIMS: "monthlyProcessedWarrantyClaims",
} as const;

// Base validation schemas
const validationSchemas = {
  email: (
    requiredMessage = "Email is required",
    invalidMessage = "Please enter a valid email address"
  ) =>
    yup.string().required(requiredMessage).matches(EMAIL_REGEX, invalidMessage),

  phone: (
    requiredMessage = "Phone number is required",
    invalidMessage = "Phone number must be in E.164 format (e.g., +1234567890)"
  ) =>
    yup.string().required(requiredMessage).matches(PHONE_REGEX, invalidMessage),

  requiredString: (requiredMessage = "This field is required") =>
    yup.string().required(requiredMessage),

  requiredArray: (requiredMessage = "Please select at least one option") =>
    yup.array().min(1, requiredMessage).required(requiredMessage),

  optionalString: () => yup.string().optional(),

  optionalEnum: (enumValues: string[]) =>
    yup.string().oneOf(enumValues).optional(),
};

// Step 1: Administrator Information Schema
export const createAdministratorSchema = (
  translate: (key: string, fallback: string) => string
) =>
  yup.object().shape({
    [RegisterFields.FIRST_NAME]: validationSchemas.requiredString(
      "First name is required"
    ),
    [RegisterFields.LAST_NAME]: validationSchemas.requiredString(
      "Last name is required"
    ),
    [RegisterFields.EMAIL]: validationSchemas.email(
      translate("pages.register.errors.requiredEmail", "Email is required"),
      translate("pages.register.errors.validEmail", "Invalid email address")
    ),
    [RegisterFields.PHONE]: validationSchemas.phone(
      "Phone number is required",
      translate(
        "pages.register.errors.validPhone",
        "Phone number must be in E.164 format (e.g., +1234567890)"
      )
    ),
  });

// Step 2: Organization Details Schema
export const createOrganizationSchema = (
  translate: (key: string, fallback: string) => string
) =>
  yup.object().shape({
    [RegisterFields.ORGANIZATION]: validationSchemas.requiredString(
      "Organization name is required"
    ),
    [RegisterFields.LOCATION]: validationSchemas.requiredString(
      "Business location is required"
    ),
    [RegisterFields.OEM_IDS]: validationSchemas.requiredArray(
      "Please select at least one OEM partner"
    ),
    [RegisterFields.DMS_ID]: validationSchemas.requiredString(
      "Please select your DMS system"
    ),
    [RegisterFields.MONTHLY_PROCESSED_WARRANTY_CLAIMS]:
      validationSchemas.requiredString(
        "Please select your average monthly Warranty RO's"
      ),
  });

// Create base register schema
export const createBaseRegisterSchema = (Fields: typeof RegisterFields) => ({
  [Fields.FIRST_NAME]: validationSchemas.requiredString(
    "First name is required"
  ),
  [Fields.LAST_NAME]: validationSchemas.requiredString("Last name is required"),
  [Fields.EMAIL]: validationSchemas.email(
    "Email is required",
    "Invalid email address"
  ),
  [Fields.PHONE]: validationSchemas.phone(
    "Phone number is required",
    "Phone number must be in E.164 format (e.g., +1234567890)"
  ),
  [Fields.ORGANIZATION]: validationSchemas.requiredString(
    "Organization name is required"
  ),
  [Fields.LOCATION]: validationSchemas.requiredString(
    "Business location is required"
  ),
  [Fields.OEM_IDS]: validationSchemas.requiredArray(
    "Please select at least one OEM partner"
  ),
  [Fields.DMS_ID]: validationSchemas.requiredString(
    "Please select your DMS system"
  ),
  [Fields.MONTHLY_PROCESSED_WARRANTY_CLAIMS]: validationSchemas.requiredString(
    "Please select your monthly processed warranty claims volume"
  ),
});

// Register schema factory
export const createRegisterSchemas = (Fields: typeof RegisterFields) => {
  const baseSchema = createBaseRegisterSchema(Fields);

  return {
    registerSchema: yup.object().shape({
      ...baseSchema,
    }),
  };
};

// Default schema instances
const { registerSchema } = createRegisterSchemas(RegisterFields);

export { registerSchema };

// Schema with translations
export const createRegisterSchema = (
  translate: (key: string, fallback: string) => string
) =>
  yup.object().shape({
    [RegisterFields.FIRST_NAME]: validationSchemas.requiredString(
      "First name is required"
    ),
    [RegisterFields.LAST_NAME]: validationSchemas.requiredString(
      "Last name is required"
    ),
    [RegisterFields.EMAIL]: validationSchemas.email(
      translate("pages.register.errors.requiredEmail", "Email is required"),
      translate("pages.register.errors.validEmail", "Invalid email address")
    ),
    [RegisterFields.PHONE]: validationSchemas.phone(
      "Phone number is required",
      translate(
        "pages.register.errors.validPhone",
        "Phone number must be in E.164 format (e.g., +1234567890)"
      )
    ),
    [RegisterFields.ORGANIZATION]: validationSchemas.requiredString(
      "Organization name is required"
    ),
    [RegisterFields.LOCATION]: validationSchemas.requiredString(
      "Business location is required"
    ),
    [RegisterFields.OEM_IDS]: validationSchemas.requiredArray(
      "Please select at least one OEM partner"
    ),
    [RegisterFields.DMS_ID]: validationSchemas.requiredString(
      "Please select your DMS system"
    ),
    [RegisterFields.MONTHLY_PROCESSED_WARRANTY_CLAIMS]:
      validationSchemas.requiredString(
        "Please select your average monthly Warranty RO's"
      ),
  });

// TypeScript type inference
export type RegisterFormData = yup.InferType<typeof registerSchema>;

// Step-specific types
export type AdministratorFormData = yup.InferType<
  ReturnType<typeof createAdministratorSchema>
>;
export type OrganizationFormData = yup.InferType<
  ReturnType<typeof createOrganizationSchema>
>;
