/**
 * Comment user reference
 */
export interface CommentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

/**
 * Comment data
 */
export interface Comment {
  id: string;
  content: string;
  mentions: string[];
  parentId?: string;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  userId: string;
  claimId: string;
  user: CommentUser;
  mentionedUsers: CommentUser[];
}

/**
 * Create comment request
 */
export interface CreateCommentRequest {
  content: string;
  parentId?: string;
}

/**
 * Update comment request
 */
export interface UpdateCommentRequest {
  content?: string;
}

/**
 * Mention user for autocomplete
 */
export interface MentionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}
