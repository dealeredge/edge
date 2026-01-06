import { DealershipStatus, RoleName, UserStatus } from '@prisma/client';

export type SeedOEM = {
  name: string;
  internalName: string;
  description: string;
  isIntegrated: boolean;
  portal: {
    name: string;
    internalName: string;
    description: string;
    baseUrl: string;
    authUrl: string;
    claimsUrl: string;
    isVPNRequired: boolean;
    isOTPRequired: boolean;
  };
};

export type SeedDMS = {
  name: string;
  internalName: string;
  description: string;
  isIntegrated: boolean;
};

export type SeedRole = {
  name: RoleName;
  description: string;
  permissions: string[];
};

export type SeedUser = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  roleName: RoleName;
  status: UserStatus;
  dealershipName: string;
};

export type SeedDealership = {
  name: string;
  location: string;
  oemNames: string[];
  dmsName: string;
  externalId?: string;
  status: DealershipStatus;
};
