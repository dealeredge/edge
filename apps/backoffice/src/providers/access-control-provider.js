import { authProvider } from "./auth-provider";
// Map Refine actions to backend permissions
const mapActionToPermission = (action) => {
    const actionMap = {
        show: "read",
        list: "read",
        create: "create",
        edit: "update",
        delete: "delete",
    };
    return actionMap[action || ""] || action || "read";
};
export const accessControlProvider = {
    can: async ({ resource, action }) => {
        const identity = await authProvider?.getIdentity?.();
        const permissions = identity?.permissions || [];
        const mappedAction = mapActionToPermission(action);
        const permissionKey = `${resource}:${mappedAction}`;
        if (permissions.includes(permissionKey)) {
            return {
                can: true,
            };
        }
        return {
            can: false,
            reason: "You don't have permission to access this resource",
        };
    },
};
