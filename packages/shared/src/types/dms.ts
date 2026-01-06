/**
 * DMS (Dealer Management System) data
 */
export interface DMSData {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * DMS integration status
 */
export enum DMSIntegrationStatus {
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  PENDING = 'PENDING',
  ERROR = 'ERROR',
}

/**
 * DMS connection configuration
 */
export interface DMSConnection {
  id: string;
  dmsId: string;
  dmsName: string;
  dealershipId: string;
  status: DMSIntegrationStatus;
  lastSyncAt?: string;
  createdAt: string;
  updatedAt: string;
}
