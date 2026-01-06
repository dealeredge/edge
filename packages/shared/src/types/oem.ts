/**
 * OEM Portal information
 */
export interface OEMPortalData {
  id: string;
  name: string;
  internalName: string;
  description?: string;
  baseUrl: string;
  authUrl?: string;
  claimsUrl?: string;
  requiresVPN: boolean;
  requiresOTP: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * OEM Brand information
 */
export interface OEMBrandData {
  id: string;
  name: string;
  internalName: string;
  description?: string;
  isIntegrated: boolean;
  createdAt: string;
  updatedAt: string;
  portal?: OEMPortalData;
}

/**
 * Metadata key-value item
 */
export interface MetadataItem {
  key: string;
  value: string;
}

/**
 * OEM Connection (credentials and settings)
 */
export interface OEMConnection {
  id: string;
  oemId: string;
  oemName: string;
  dealershipId: string;
  username: string;
  password?: string;
  metadata?: MetadataItem[];
  createdAt: string;
  updatedAt: string;
}

/**
 * OEM credentials for portal authentication
 */
export interface OemCredentials {
  username: string;
  password: string;
  portalUrl: string;
  loginUrl: string;
  oemName: string;
}
