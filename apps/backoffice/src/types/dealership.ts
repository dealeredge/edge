import { DMSData } from "./dms";

export enum DealershipStatus {
  PENDING_APPROVAL = "PENDING_APPROVAL",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  BLOCKED = "BLOCKED",
}

export interface OEMData {
  id: string;
  name: string;
  description?: string;
}

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

export type DealershipData = {
  id: string;
  name: string;
  externalId: string;
  oems: OEMData[];
  location: string;
  adminUser: AdminUser;
  createdAt: string;
  status: DealershipStatus;
  phone?: string;
  email?: string;
  dms?: DMSData;
};
