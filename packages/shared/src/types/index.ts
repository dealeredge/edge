// Auth types
export {
  UserRole,
  UserStatus,
  NotificationFrequency,
  Language,
  type UserIdentity,
  type AuthResponse,
} from './auth';

// Claims types
export {
  ClaimStatus,
  JobStatus,
  type VehicleInfo,
  type CustomerInfo,
  type PartInfo,
  type RepairInfo,
  type ClaimData,
  type ClaimsStatsItem,
  type ClaimsStats,
} from './claims';

// OEM types
export {
  type OEMPortalData,
  type OEMBrandData,
  type MetadataItem,
  type OEMConnection,
  type OemCredentials,
} from './oem';

// Extension types
export {
  WorkflowStage,
  ExternalEventType,
  InternalEventType,
  type WorkflowStatus,
  type ErrorCategory,
  type SendClaimPayload,
  type StageEvent,
  type WorkflowEvent,
  type OtpRequiredEvent,
  type SessionInfo,
  type ActiveSubmission,
  type FieldError,
  type AdapterConfig,
} from './extension';

// Dealership types
export {
  DealershipStatus,
  MonthlyProcessedWarrantyClaims,
  type AdminUser,
  type DealershipLocation,
  type DealershipData,
} from './dealership';

// Notification types
export {
  NotificationType,
  type NotificationActionType,
  type NotificationAction,
  type Notification,
  type NotificationFilters,
} from './notification';

// Comment types
export {
  type CommentUser,
  type Comment,
  type CreateCommentRequest,
  type UpdateCommentRequest,
  type MentionUser,
} from './comment';

// DMS types
export {
  DMSIntegrationStatus,
  type DMSData,
  type DMSConnection,
} from './dms';

// Common types
export {
  type PaginationParams,
  type PaginatedResponse,
  type ApiResponse,
  type SortDirection,
  type SortParams,
  type DateRangeFilter,
} from './common';
