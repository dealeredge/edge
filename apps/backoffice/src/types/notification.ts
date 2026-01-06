export enum NotificationType {
  NEW_COMMENT = "NEW_COMMENT",
  STATUS_UPDATE = "STATUS_UPDATE",
  MAINTENANCE = "MAINTENANCE",
  AUDIT_FLAG = "AUDIT_FLAG",
  COMMENT_MENTION = "COMMENT_MENTION",
}

export interface NotificationAction {
  type: "navigate" | "external" | "modal";
  route?: string;
  params?: Record<string, any>;
  url?: string;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  userId: string;
  claimId?: string;
  action?: NotificationAction;
}

export interface NotificationFilters {
  isRead?: boolean;
  type?: NotificationType;
  startDate?: string;
  endDate?: string;
}

export interface NotificationPaginatedResponse {
  data: Notification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationIconMapping {
  [key: string]: {
    icon: React.ComponentType;
    color: string;
    label: string;
  };
}
