export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Comment {
  id: string;
  content: string;
  mentions: string[];
  parentId?: string;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  userId: string;
  claimId: string;
  user: User;
  mentionedUsers: User[];
}

export interface CreateCommentRequest {
  content: string;
  parentId?: string;
}

export interface UpdateCommentRequest {
  content?: string;
}

export interface CommentPaginatedResponse {
  data: Comment[];
  total: number;
  page: number;
  limit: number;
}

export interface CommentFilters {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface MentionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface MentionUsersPaginatedResponse {
  data: MentionUser[];
  total: number;
  page: number;
  limit: number;
}

export interface MentionUsersFilters {
  firstName?: string;
  lastName?: string;
  email?: string;
  dealershipId?: string;
  page?: number;
  limit?: number;
}
