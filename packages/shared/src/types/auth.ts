/**
 * User roles for role-based access control
 */
export enum UserRole {
  DEALER_EDGE_SUPER_ADMIN = 'DEALER_EDGE_SUPER_ADMIN',
  DEALER_EDGE_STAFF_USER = 'DEALER_EDGE_STAFF_USER',
  DEALERSHIP_OWNER = 'DEALERSHIP_OWNER',
  DEALERSHIP_STAFF_USER = 'DEALERSHIP_STAFF_USER',
}

/**
 * User account status
 */
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BLOCKED = 'BLOCKED',
  PENDING = 'PENDING',
}

/**
 * User notification frequency preferences
 */
export enum NotificationFrequency {
  INSTANT = 'INSTANT',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  NEVER = 'NEVER',
}

/**
 * Supported languages
 */
export enum Language {
  EN = 'EN',
  ES = 'ES',
}

/**
 * Base user identity information
 */
export interface UserIdentity {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  dealershipId?: string;
  dealershipName?: string;
}

/**
 * Authentication response
 */
export interface AuthResponse {
  accessToken: string;
  user: UserIdentity;
}
