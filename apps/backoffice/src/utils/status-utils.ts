import { UserRole } from "@/types/users";

import { getStatusColorConfig } from "@/constants/colors";

import { isAdmin, isDealershipUser } from "./role-utils";

// Status mapping based on user role
const STATUS_LABELS = {
  DEALEREDGE: {
    PENDING: "Pending",
    REJECTION_RISK: "Needs Review",
    READY_TO_SEND: "Ready to Send",
    IN_PROGRESS: "In Progress",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  },
  DEALERSHIP: {
    PENDING: "Pending",
    REJECTION_RISK: "Needs Review",
    READY_TO_SEND: "Sending to OEM",
    IN_PROGRESS: "OEM Processing",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  },
} as const;

/**
 * Get user-friendly status label based on user role
 */
export const getStatusLabel = (
  status: string,
  userRole?: UserRole | string
): string => {
  if (!status) return "Unknown";

  // Determine user type based on role
  if (userRole && isAdmin(userRole)) {
    return (
      STATUS_LABELS.DEALEREDGE[
        status as keyof typeof STATUS_LABELS.DEALEREDGE
      ] || status
    );
  } else if (userRole && isDealershipUser(userRole)) {
    return (
      STATUS_LABELS.DEALERSHIP[
        status as keyof typeof STATUS_LABELS.DEALERSHIP
      ] || status
    );
  }

  // Default to dealeredge labels if role is unknown
  return (
    STATUS_LABELS.DEALEREDGE[status as keyof typeof STATUS_LABELS.DEALEREDGE] ||
    status
  );
};

/**
 * Get all available status labels for a specific user role
 */
export const getStatusLabelsForRole = (userRole?: UserRole | string) => {
  if (userRole && isAdmin(userRole)) {
    return STATUS_LABELS.DEALEREDGE;
  } else if (userRole && isDealershipUser(userRole)) {
    return STATUS_LABELS.DEALERSHIP;
  }

  // Default to dealeredge labels
  return STATUS_LABELS.DEALEREDGE;
};

/**
 * Get status color configuration (remains the same regardless of role)
 * Now uses the centralized color constants
 */
export const getStatusConfig = (status: string) => {
  return getStatusColorConfig(status);
};
