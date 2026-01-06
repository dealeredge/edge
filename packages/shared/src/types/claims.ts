/**
 * Warranty claim status
 */
export enum ClaimStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REJECTION_RISK = 'REJECTION_RISK',
  READY_TO_SEND = 'READY_TO_SEND',
}

/**
 * Background job processing status
 */
export enum JobStatus {
  WAITING = 'WAITING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  STALLED = 'STALLED',
}

/**
 * Vehicle information
 */
export interface VehicleInfo {
  vin: string;
  year: string;
  make: string;
  model: string;
  mileage: string;
}

/**
 * Customer information
 */
export interface CustomerInfo {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: string;
}

/**
 * Part information for repairs
 */
export interface PartInfo {
  partNumber: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Repair information
 */
export interface RepairInfo {
  description: string;
  laborHours: number;
  laborRate: number;
  parts: PartInfo[];
  totalAmount: number;
}

/**
 * Complete claim data structure
 */
export interface ClaimData {
  id: string;
  vin: string;
  r0Number: string;
  vehicle: VehicleInfo;
  customer: CustomerInfo;
  repair: RepairInfo;
  dealerCode: string;
  claimType?: string;
  claimDate?: string;
}

/**
 * Claims statistics item
 */
export interface ClaimsStatsItem {
  name: string;
  count: number;
  amount: number;
  growthPercentage?: number;
}

/**
 * Overall claims statistics
 */
export interface ClaimsStats {
  total: ClaimsStatsItem;
  approved: ClaimsStatsItem;
  rejected: ClaimsStatsItem;
  pending: ClaimsStatsItem;
}
