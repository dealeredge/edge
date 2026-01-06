import { EMAIL_REGEX } from "../../../../constants";
import * as yup from "yup";
// Forgot password form field names
export const ForgotPasswordFields = {
    EMAIL: "email",
};
// Base validation schemas
const validationSchemas = {
    email: (requiredMessage = "Email is required", invalidMessage = "Please enter a valid email address") => yup.string().required(requiredMessage).matches(EMAIL_REGEX, invalidMessage),
};
// Create base forgot password schema
export const createBaseForgotPasswordSchema = (Fields) => ({
    [Fields.EMAIL]: validationSchemas.email("Please input your email!", "Please enter a valid email address"),
});
// Forgot password schema factory
export const createForgotPasswordSchemas = (Fields) => {
    const baseSchema = createBaseForgotPasswordSchema(Fields);
    return {
        forgotPasswordSchema: yup.object().shape({
            ...baseSchema,
        }),
    };
};
// Default schema instances
const { forgotPasswordSchema } = createForgotPasswordSchemas(ForgotPasswordFields);
export { forgotPasswordSchema };
