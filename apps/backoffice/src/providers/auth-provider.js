export const TOKEN_KEY = "dealeredge-session-token";
export const authProvider = {
    register: async (values) => {
        if (values) {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(values),
                });
                const data = await response.json();
                if (!response.ok) {
                    return {
                        success: false,
                        error: {
                            name: "RegisterError",
                            message: data.message,
                            statusCode: data.statusCode,
                        },
                    };
                }
                return {
                    success: true,
                    successNotification: {
                        message: "Registration Successful",
                        description: "Your application has been submitted successfully.",
                    },
                };
            }
            catch (error) {
                return {
                    success: false,
                    error: {
                        name: "RegisterError",
                        message: "An unexpected error occurred",
                    },
                };
            }
        }
        return {
            success: false,
            error: {
                name: "RegisterError",
                message: "Failed to register",
            },
        };
    },
    login: async ({ email, password }) => {
        if (!email || !password) {
            return {
                success: false,
                error: {
                    name: "LoginError",
                    message: "Email and password are required",
                },
            };
        }
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password: password.trim(),
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                return {
                    success: false,
                    error: {
                        name: "LoginError",
                        message: data.message || "Authentication failed",
                    },
                };
            }
            if (!data?.access_token || !data?.user?.role) {
                return {
                    success: false,
                    error: {
                        name: "LoginError",
                        message: "Invalid response from server",
                    },
                };
            }
            // Validate user status from login response
            if (data.user.status === "BLOCKED") {
                return {
                    success: false,
                    error: {
                        name: "Account Blocked",
                        message: "Your account has been blocked by your administrator. Please contact your admin for more information.",
                    },
                };
            }
            if (data.user.status === "INACTIVE") {
                return {
                    success: false,
                    error: {
                        name: "Account Deleted",
                        message: "Your account has been deleted from your organization. Please contact your admin if you believe this is a mistake.",
                    },
                };
            }
            localStorage.setItem(TOKEN_KEY, data.access_token);
            const roleBasedRedirects = {
                DEALER_EDGE_SUPER_ADMIN: "/dealerships",
                DEALER_EDGE_STAFF_USER: "/claims",
                DEALERSHIP_OWNER: "/claims",
                DEALERSHIP_STAFF_USER: "/claims",
            };
            return {
                success: true,
                redirectTo: roleBasedRedirects[data.user.role] || "/",
            };
        }
        catch (error) {
            console.error("Login error:", error);
            return {
                success: false,
                error: {
                    name: "LoginError",
                    message: "Network error or server unavailable",
                },
            };
        }
    },
    logout: async () => {
        // Clear the authentication token
        localStorage.removeItem(TOKEN_KEY);
        // Clear all other stored preferences for security
        // This includes theme preferences, user settings, cached data, etc.
        localStorage.removeItem("colorMode");
        // Clear any session storage
        sessionStorage.clear();
        // Optionally clear other localStorage items while preserving essential ones
        // We keep only essential items and clear everything else for security
        const keysToKeep = [
        // Add any keys that should be preserved across logout sessions
        // Currently keeping none for maximum security
        ];
        const localStorageKeys = Object.keys(localStorage);
        localStorageKeys.forEach((key) => {
            if (!keysToKeep.includes(key)) {
                localStorage.removeItem(key);
            }
        });
        return {
            success: true,
            redirectTo: "/login",
        };
    },
    check: async () => {
        try {
            const token = localStorage.getItem(TOKEN_KEY);
            if (!token) {
                return {
                    authenticated: false,
                };
            }
            const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) {
                // Try to parse error message from backend
                let errorMessage = "Not Authorized";
                try {
                    const data = await response.json();
                    errorMessage = data?.message || errorMessage;
                }
                catch (e) {
                    // ignore JSON parse error
                }
                // List of known auth guard error messages
                const authErrorMessages = [
                    "No token provided",
                    "Invalid token format",
                    "Authentication configuration error",
                    "Invalid token type for password setup",
                    "Invalid token type for this operation",
                    "Dealership not found",
                    "Dealership is blocked",
                    "User not found",
                    "User is blocked",
                    "Token has expired",
                    "Invalid token",
                    "Not Authorized",
                ];
                // If error message matches any known auth error, force logout
                if (response.status === 401 ||
                    response.status === 403 ||
                    authErrorMessages.some((msg) => errorMessage.includes(msg))) {
                    localStorage.removeItem(TOKEN_KEY);
                    return {
                        authenticated: false,
                        redirectTo: "/login",
                    };
                }
                // For other errors, treat as not authenticated
                return {
                    authenticated: false,
                };
            }
            return {
                authenticated: true,
            };
        }
        catch (err) {
            localStorage.removeItem(TOKEN_KEY);
            return {
                authenticated: false,
                redirectTo: "/login",
            };
        }
    },
    getPermissions: async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    return data.user.permissions;
                }
            }
            catch (error) {
                console.error("Error fetching permissions:", error);
            }
        }
        return null;
    },
    getIdentity: async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            try {
                // Fetch both user profile and auth info in parallel
                const [userResponse, authResponse] = await Promise.all([
                    fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
                if (userResponse.ok && authResponse.ok) {
                    const userData = await userResponse.json();
                    const authData = await authResponse.json();
                    return {
                        id: userData.id,
                        name: `${userData.firstName} ${userData.lastName}`,
                        email: userData.email,
                        avatar: userData.avatar,
                        bio: userData.bio,
                        phoneNumber: userData.phoneNumber,
                        role: userData.role?.name,
                        dealershipId: userData.dealershipId,
                        dealershipName: userData.dealership?.name,
                        // Get permissions from auth endpoint
                        permissions: authData.user.permissions,
                        // Include notification settings if available
                        settings: userData.settings,
                    };
                }
            }
            catch (error) {
                console.error("Error fetching user identity:", error);
            }
        }
        return null;
    },
    onError: async (error) => {
        console.error(error);
        return { error };
    },
    updatePassword: async ({ token, password, confirmPassword }) => {
        if (password && confirmPassword) {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/setup-password`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ password, confirmPassword }),
                });
                const data = await response.json();
                if (!response.ok) {
                    return {
                        success: false,
                        error: {
                            name: "UpdatePasswordError",
                            message: data.message,
                        },
                    };
                }
                return {
                    success: true,
                    successNotification: {
                        message: "Password Updated",
                        description: "Your password has been updated successfully.",
                    },
                    redirectTo: "/login",
                };
            }
            catch (error) {
                return {
                    success: false,
                    error: {
                        name: "UpdatePasswordError",
                        message: "An unexpected error occurred",
                    },
                };
            }
        }
        return {
            success: false,
            error: {
                name: "UpdatePasswordError",
                message: "Failed to update password",
            },
        };
    },
    forgotPassword: async ({ email }) => {
        if (email) {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/forgot-password`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ email }),
                });
                const data = await response.json();
                if (!response.ok) {
                    return {
                        success: false,
                        error: {
                            name: "ForgotPasswordError",
                            message: data.message,
                        },
                    };
                }
                return {
                    success: true,
                    successNotification: {
                        message: "Reset Email Sent",
                        description: "If an account exists with this email, you will receive password reset instructions.",
                    },
                };
            }
            catch (error) {
                return {
                    success: false,
                    error: {
                        name: "ForgotPasswordError",
                        message: "An unexpected error occurred",
                    },
                };
            }
        }
        return {
            success: false,
            error: {
                name: "ForgotPasswordError",
                message: "Failed to process forgot password request",
            },
        };
    },
};
