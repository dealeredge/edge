/**
 * Notification types
 */
export enum NotificationType {
  NEW_COMMENT = 'NEW_COMMENT',
  STATUS_UPDATE = 'STATUS_UPDATE',
  MAINTENANCE = 'MAINTENANCE',
  AUDIT_FLAG = 'AUDIT_FLAG',
  COMMENT_MENTION = 'COMMENT_MENTION',
}

/**
 * Notification action types
 */
export type NotificationActionType = 'navigate' | 'external' | 'modal';

/**
 * Notification action
 */
export interface NotificationAction {
  type: NotificationActionType;
  route?: string;
  params?: Record<string, string>;
  url?: string;
}

/**
 * Notification data
 */
export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  userId: string;
  claimId?: string;
  action?: NotificationAction;
}

/**
 * Notification filters
 */
export interface NotificationFilters {
  isRead?: boolean;
  type?: NotificationType;
  startDate?: string;
  endDate?: string;
}
