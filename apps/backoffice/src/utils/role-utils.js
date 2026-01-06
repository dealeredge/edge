import { UserRole } from "../types/users";
/**
 * Check if the user has super admin privileges
 */
export const isSuperAdmin = (role) => {
    return role === UserRole.DEALER_EDGE_SUPER_ADMIN;
};
/**
 * Check if the user has staff admin privileges
 */
export const isStaffAdmin = (role) => {
    return role === UserRole.DEALER_EDGE_STAFF_USER;
};
/**
 * Check if the user has dealership owner privileges
 */
export const isDealershipOwner = (role) => {
    return role === UserRole.DEALERSHIP_OWNER;
};
/**
 * Check if the user has dealership staff privileges
 */
export const isDealershipStaff = (role) => {
    return role === UserRole.DEALERSHIP_STAFF_USER;
};
/**
 * Check if the user has admin privileges (super admin or staff admin)
 */
export const isAdmin = (role) => {
    return isSuperAdmin(role) || isStaffAdmin(role);
};
/**
 * Check if the user has dealership privileges (dealership owner or staff)
 */
export const isDealershipUser = (role) => {
    return isDealershipOwner(role) || isDealershipStaff(role);
};
/**
 * Check if the user can manage OEM connections
 */
export const canManageOemConnections = (role) => {
    return isSuperAdmin(role);
};
/**
 * Check if the user can see notifications
 */
export const canSeeNotifications = (role) => {
    return true; // All users can see notifications
};
/**
 * Check if the user can see profile menu
 */
export const canSeeProfileMenu = (role) => {
    return true; // All users can now see the profile menu
};
/**
 * Check if the user can see footer items
 */
export const canSeeFooterItems = (role) => {
    return !isAdmin(role);
};
/**
 * Check if the user can see the app version
 */
export const canSeeAppVersion = (role) => {
    return true; // All users can see the app version
};
