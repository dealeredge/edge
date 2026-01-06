export interface OEMPortalData {
  id: string;
  name: string;
  internalName: string;
  description: string;
  baseUrl: string;
  authUrl: string;
  claimsUrl: string;
  requiresVPN: boolean;
  requiresOTP: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface OEMBrandData {
  id: string;
  name: string;
  internalName: string;
  description: string;
  isIntegrated: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  portal?: OEMPortalData;
}

export interface CreateOEMBrandData {
  name: string;
  internalName: string;
  description?: string;
  portal: {
    name: string;
    internalName: string;
    description?: string;
    baseUrl: string;
    authUrl: string;
    claimsUrl: string;
    requiresVPN?: boolean;
    requiresOTP?: boolean;
  };
}
