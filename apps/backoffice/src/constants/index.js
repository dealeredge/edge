export const HTTP_STATUS = {
    ok: 200,
    created: 201,
    found: 302,
    badRequest: 400,
    unauthorized: 401,
    notFound: 404,
    methodNotAllowed: 405,
    conflict: 409,
    internalServerError: 500,
};
export const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
export const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;
