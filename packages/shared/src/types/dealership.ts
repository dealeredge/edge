import type { OEMBrandData } from './oem';

/**
 * Dealership approval status
 */
export enum DealershipStatus {
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  BLOCKED = 'BLOCKED',
}

/**
 * Monthly processed warranty claims range
 */
export enum MonthlyProcessedWarrantyClaims {
  LESS_THAN_100 = 'LESS_THAN_100',
  BETWEEN_100_AND_500 = 'BETWEEN_100_AND_500',
  BETWEEN_500_AND_1000 = 'BETWEEN_500_AND_1000',
  MORE_THAN_1000 = 'MORE_THAN_1000',
}

/**
 * Admin user information
 */
export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
}

/**
 * Dealership location
 */
export interface DealershipLocation {
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

/**
 * Dealership data
 */
export interface DealershipData {
  id: string;
  name: string;
  externalId?: string;
  oems: OEMBrandData[];
  location?: DealershipLocation;
  adminUser?: AdminUser;
  createdAt: string;
  status: DealershipStatus;
}
