export enum UserRole {
  DEALER_EDGE_SUPER_ADMIN = "DEALER_EDGE_SUPER_ADMIN",
  DEALER_EDGE_STAFF_USER = "DEALER_EDGE_STAFF_USER",
  DEALERSHIP_OWNER = "DEALERSHIP_OWNER",
  DEALERSHIP_STAFF_USER = "DEALERSHIP_STAFF_USER",
}

export interface UserIdentity {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dealershipId?: string;
  dealershipName?: string;
  permissions?: string[];
  avatar?: string;
  bio?: string;
  phoneNumber?: string;
  settings?: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    inAppNotifications: boolean;
    notificationFrequency: "INSTANT" | "DAILY" | "WEEKLY";
    language: "ENGLISH";
  };
}
