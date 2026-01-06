import { ClaimStatus } from '../types';

/**
 * Claim status display labels
 */
export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  [ClaimStatus.PENDING]: 'Pending',
  [ClaimStatus.IN_PROGRESS]: 'In Progress',
  [ClaimStatus.APPROVED]: 'Approved',
  [ClaimStatus.REJECTED]: 'Rejected',
  [ClaimStatus.REJECTION_RISK]: 'Rejection Risk',
  [ClaimStatus.READY_TO_SEND]: 'Ready to Send',
};

/**
 * Claim status colors for UI
 */
export const CLAIM_STATUS_COLORS: Record<ClaimStatus, string> = {
  [ClaimStatus.PENDING]: '#FFA726',
  [ClaimStatus.IN_PROGRESS]: '#42A5F5',
  [ClaimStatus.APPROVED]: '#66BB6A',
  [ClaimStatus.REJECTED]: '#EF5350',
  [ClaimStatus.REJECTION_RISK]: '#FF7043',
  [ClaimStatus.READY_TO_SEND]: '#AB47BC',
};

/**
 * Default pagination values
 */
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE = 1;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
