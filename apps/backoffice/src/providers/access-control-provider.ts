import { AccessControlProvider } from "@refinedev/core";

import { authProvider } from "./auth-provider";

// Map Refine actions to backend permissions
const mapActionToPermission = (action?: string): string => {
  const actionMap: Record<string, string> = {
    show: "read",
    list: "read",
    create: "create",
    edit: "update",
    delete: "delete",
  };

  return actionMap[action || ""] || action || "read";
};

export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource, action }) => {
    const identity: any = await authProvider?.getIdentity?.();

    const permissions: string[] = identity?.permissions || [];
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
