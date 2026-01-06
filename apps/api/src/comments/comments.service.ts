import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { Comment, NotificationType, Prisma, RoleName } from '@prisma/client';

import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { FindAllCommentsDto } from './dto/find-all-comments.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
  ) {}

  public async create(
    claimId: string,
    createCommentDto: CreateCommentDto,
    user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(
      `Creating comment for claim ${claimId} by user ${user.id}`,
    );

    // Verify user has access to this claim
    const claim = await this.validateClaimAccess(claimId, user);

    // Validate parent comment if replying
    if (createCommentDto.parentId) {
      await this.validateParentComment(createCommentDto.parentId, claimId, user);
    }

    // Parse mentions from comment content
    const mentionedUserIds = await this.parseMentions(
      createCommentDto.content,
      claim.dealershipId,
    );

    // Create the comment
    const comment = await this.prisma.comment.create({
      data: {
        content: createCommentDto.content,
        mentions: mentionedUserIds,
        parentId: createCommentDto.parentId,
        userId: user.id,
        claimId,
        createdBy: user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // Update parent comment reply count if this is a reply
    if (createCommentDto.parentId) {
      await this.prisma.comment.update({
        where: { id: createCommentDto.parentId },
        data: { replyCount: { increment: 1 } },
      });
    }

    // Get full user details for notifications
    const authorUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    // Create notifications
    if (authorUser) {
      await this.createNotifications(comment, claim, mentionedUserIds, authorUser);
    }

    this.logger.debug(`Successfully created comment ${comment.id}`);

    return this.mapToCommentResponse(comment, mentionedUserIds);
  }

  public async findAll(
    claimId: string,
    query: FindAllCommentsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding all comments for claim ${claimId}`);

    // Verify user has access to this claim
    await this.validateClaimAccess(claimId, user);

    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'asc' } = query;
    const pageNumber = Math.max(1, page);
    const skip = (pageNumber - 1) * limit;

    const where: Prisma.CommentWhereInput = {
      claimId,
      // Include all comments (top-level and replies) for backward compatibility
    };

    const [total, data] = await Promise.all([
      this.prisma.comment.count({ where }),
      this.prisma.comment.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Map comments to response DTOs with mentioned users
    const commentsWithMentions = await Promise.all(
      data.map(async (comment) => {
        const mentionedUserIds = Array.isArray(comment.mentions)
          ? comment.mentions as string[]
          : [];

        return this.mapToCommentResponse(comment, mentionedUserIds);
      }),
    );

    this.logger.debug(`Found ${total} comments for claim ${claimId}`);

    return {
      data: commentsWithMentions,
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findOne(
    id: string,
    user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(`Finding comment ${id}`);

    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        claim: {
          select: {
            id: true,
            dealershipId: true,
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    // Verify user has access to this comment via claim
    await this.validateClaimAccess(comment.claimId, user);

    const mentionedUserIds = Array.isArray(comment.mentions)
      ? comment.mentions as string[]
      : [];

    return this.mapToCommentResponse(comment, mentionedUserIds);
  }

  public async update(
    id: string,
    updateCommentDto: UpdateCommentDto,
    user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(`Updating comment ${id}`);

    const comment = await this.findOne(id, user);

    // Only comment author can update
    if (comment.userId !== user.id) {
      throw new ForbiddenException('You can only update your own comments');
    }

    // If content is being updated, reparse mentions
    let mentionedUserIds = Array.isArray(comment.mentions)
      ? comment.mentions as string[]
      : [];

    if (updateCommentDto.content) {
      // Get claim info to validate mentions within dealership
      const claim = await this.prisma.claim.findUnique({
        where: { id: comment.claimId },
        select: { dealershipId: true },
      });

      if (claim) {
        mentionedUserIds = await this.parseMentions(
          updateCommentDto.content,
          claim.dealershipId,
        );
      }
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: {
        ...(updateCommentDto.content && {
          content: updateCommentDto.content,
          mentions: mentionedUserIds,
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    this.logger.debug(`Successfully updated comment ${id}`);

    return this.mapToCommentResponse(updatedComment, mentionedUserIds);
  }

  public async remove(id: string, user: CurrentUserData): Promise<void> {
    this.logger.debug(`Removing comment ${id}`);

    const comment = await this.findOne(id, user);

    // Only comment author can delete
    if (comment.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.comment.delete({
      where: { id },
    });

    this.logger.debug(`Successfully removed comment ${id}`);
  }

  private async validateClaimAccess(
    claimId: string,
    user: CurrentUserData,
  ): Promise<{
    id: string;
    dealershipId: string;
    r0Number?: string;
    dealership?: { id: string; name: string };
  }> {
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (!isAdmin && !user.dealershipId) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        dealership: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    // For non-admin users, ensure they can only access their dealership's claims
    if (!isAdmin && claim.dealershipId !== user.dealershipId) {
      throw new ForbiddenException('You cannot access this claim');
    }

    return claim;
  }

  private async parseMentions(
    content: string,
    dealershipId: string,
  ): Promise<string[]> {
    // Extract @mentions from content - support both emails and name patterns
    // Patterns: @john.doe@example.com (email) or @John Doe (name with space)
    const emailMentionPattern = /@([a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    const nameMentionPattern = /@([A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)*)/g;
    const legacyEmailPattern = /@([a-zA-Z0-9._-]+)/g;

    const emailMentions = content.match(emailMentionPattern) || [];
    const nameMentions = content.match(nameMentionPattern) || [];
    const legacyMentions = content.match(legacyEmailPattern) || [];

    if (emailMentions.length === 0 && nameMentions.length === 0 && legacyMentions.length === 0) {
      return [];
    }

    const userIds = new Set<string>();

    // Handle email mentions
    if (emailMentions.length > 0) {
      const emails = emailMentions.map(mention => mention.substring(1));
      const emailUsers = await this.prisma.user.findMany({
        where: {
          email: { in: emails },
          dealershipId,
          status: 'ACTIVE',
        },
        select: { id: true },
      });

      emailUsers.forEach(user => userIds.add(user.id));
    }

    // Handle name mentions (First Last format)
    if (nameMentions.length > 0) {
      const names = nameMentions.map(mention => mention.substring(1).trim());

      for (const fullName of names) {
        const nameParts = fullName.split(' ');

        if (nameParts.length >= 2) {
          const firstName = nameParts[0];
          const lastName = nameParts.slice(1).join(' ');

          const nameUsers = await this.prisma.user.findMany({
            where: {
              firstName: { equals: firstName, mode: 'insensitive' },
              lastName: { equals: lastName, mode: 'insensitive' },
              dealershipId,
              status: 'ACTIVE',
            },
            select: { id: true },
          });

          nameUsers.forEach(user => userIds.add(user.id));
        }
      }
    }

    // Handle legacy email mentions (for backward compatibility)
    if (legacyMentions.length > 0) {
      const legacyEmails = legacyMentions
        .map(mention => mention.substring(1))
        .filter(email =>
          // Only process if it looks like an email and wasn't already processed
          email.includes('@') ||
          (!emailMentions.some(em => em.includes(email)) &&
           !nameMentions.some(nm => nm.includes(email)))
        );

      if (legacyEmails.length > 0) {
        const legacyUsers = await this.prisma.user.findMany({
          where: {
            email: { in: legacyEmails },
            dealershipId,
            status: 'ACTIVE',
          },
          select: { id: true },
        });

        legacyUsers.forEach(user => userIds.add(user.id));
      }
    }

    return Array.from(userIds);
  }

  private async createNotifications(
    comment: { id: string; content: string; claimId: string },
    claim: { id: string; dealershipId: string; r0Number?: string; dealership?: { name?: string } },
    mentionedUserIds: string[],
    author: { id: string; firstName: string; lastName: string; email: string },
  ): Promise<void> {
    this.logger.debug(
      `Creating notifications for comment ${comment.id} with ${mentionedUserIds.length} mentions`,
    );

    // Find dealership admin (DEALERSHIP_OWNER)
    const dealershipAdmin = await this.prisma.user.findFirst({
      where: {
        dealershipId: claim.dealershipId,
        role: {
          name: RoleName.DEALERSHIP_OWNER,
        },
        status: 'ACTIVE',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    // Collect all users to notify (admin + mentioned users, excluding author)
    const usersToNotify = new Set<string>();

    // Always notify dealership admin if they're not the author
    if (dealershipAdmin && dealershipAdmin.id !== author.id) {
      usersToNotify.add(dealershipAdmin.id);
    }

    // Add mentioned users (excluding author)
    mentionedUserIds.forEach((userId) => {
      if (userId !== author.id) {
        usersToNotify.add(userId);
      }
    });

    // Create database notifications
    const notificationPromises = Array.from(usersToNotify).map(async (userId) => {
      const isMentioned = mentionedUserIds.includes(userId);

      const notificationType = isMentioned
        ? NotificationType.COMMENT_MENTION
        : NotificationType.NEW_COMMENT;

      const title = isMentioned
        ? `You were mentioned in a comment`
        : `New comment on claim ${claim.r0Number}`;

      const description = isMentioned
        ? `${author.firstName} ${author.lastName} mentioned you in a comment on claim ${claim.r0Number}`
        : `${author.firstName} ${author.lastName} added a comment to claim ${claim.r0Number}`;

      return this.prisma.notification.create({
        data: {
          title,
          description,
          type: notificationType,
          userId,
          claimId: claim.id,
          createdBy: author.id,
        },
      });
    });

    // Create all notifications
    await Promise.all(notificationPromises);

    // Send email notifications
    await this.sendEmailNotifications(
      claim,
      comment,
      author,
      dealershipAdmin,
      mentionedUserIds,
    );

    this.logger.debug(
      `Successfully created ${usersToNotify.size} notifications for comment ${comment.id}`,
    );
  }

  private async sendEmailNotifications(
    claim: { id: string; r0Number?: string; dealership?: { name?: string } },
    comment: { id: string; content: string },
    author: { id: string; firstName: string; lastName: string; email: string },
    dealershipAdmin: { id: string; firstName: string; lastName: string; email: string } | null,
    mentionedUserIds: string[],
  ): Promise<void> {
    const emailPromises: Promise<void>[] = [];

    // Send email to dealership admin if they're not the author
    if (dealershipAdmin && dealershipAdmin.id !== author.id) {
      emailPromises.push(
        this.mailService.sendBulkEmail([
          {
            to: dealershipAdmin.email,
            subject: `New comment on claim ${claim.r0Number}`,
            template: 'comment-notification',
            context: {
              firstName: dealershipAdmin.firstName,
              authorName: `${author.firstName} ${author.lastName}`,
              claimR0Number: claim.r0Number,
              commentContent: comment.content,
              dealershipName: claim.dealership?.name || 'Your Dealership',
            },
          },
        ]),
      );
    }

    // Send mention emails to mentioned users (excluding author and admin if already notified)
    if (mentionedUserIds.length > 0) {
      const mentionedUsers = await this.prisma.user.findMany({
        where: {
          id: {
            in: mentionedUserIds.filter(
              (id) =>
                id !== author.id &&
                id !== dealershipAdmin?.id, // Admin already gets general notification
            ),
          },
          status: 'ACTIVE',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      });

      const mentionEmails = mentionedUsers.map((user) => ({
        to: user.email,
        subject: `You were mentioned in a comment on claim ${claim.r0Number}`,
        template: 'mention-notification',
        context: {
          firstName: user.firstName,
          authorName: `${author.firstName} ${author.lastName}`,
          claimR0Number: claim.r0Number,
          commentContent: comment.content,
          dealershipName: claim.dealership?.name || 'Your Dealership',
        },
      }));

      if (mentionEmails.length > 0) {
        emailPromises.push(this.mailService.sendBulkEmail(mentionEmails));
      }
    }

    // Send all emails
    await Promise.all(emailPromises);

    this.logger.debug(
      `Sent ${emailPromises.length} email notification batches for comment ${comment.id}`,
    );
  }

  private async mapToCommentResponse(
    comment: {
      id: string;
      content: string;
      parentId: string | null;
      replyCount?: number;
      createdAt: Date;
      updatedAt: Date;
      createdBy: string;
      userId: string;
      claimId: string;
      user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
      };
    },
    mentionedUserIds: string[],
  ): Promise<CommentResponseDto> {
    // Get mentioned users details
    const mentionedUsers = mentionedUserIds.length > 0
      ? await this.prisma.user.findMany({
          where: {
            id: { in: mentionedUserIds },
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        })
      : [];

    return {
      id: comment.id,
      content: comment.content,
      mentions: mentionedUserIds,
      parentId: comment.parentId || undefined,
      replyCount: comment.replyCount || 0,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      createdBy: comment.createdBy,
      userId: comment.userId,
      claimId: comment.claimId,
      user: {
        id: comment.user.id,
        firstName: comment.user.firstName,
        lastName: comment.user.lastName,
        email: comment.user.email,
      },
      mentionedUsers: mentionedUsers.map((user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      })),
    };
  }

  public async findReplies(
    parentId: string,
    query: FindAllCommentsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding replies for comment ${parentId}`);

    // First, validate that the parent comment exists and user has access
    const parentComment = await this.findOne(parentId, user);

    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'asc' } = query;
    const pageNumber = Math.max(1, page);
    const skip = (pageNumber - 1) * limit;

    const where: Prisma.CommentWhereInput = {
      parentId,
    };

    const [total, data] = await Promise.all([
      this.prisma.comment.count({ where }),
      this.prisma.comment.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Map comments to response DTOs with mentioned users
    const repliesWithMentions = await Promise.all(
      data.map(async (comment) => {
        const mentionedUserIds = Array.isArray(comment.mentions)
          ? comment.mentions as string[]
          : [];

        return this.mapToCommentResponse(comment, mentionedUserIds);
      }),
    );

    this.logger.debug(`Found ${total} replies for comment ${parentId}`);

    return {
      data: repliesWithMentions,
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findThreads(
    claimId: string,
    query: FindAllCommentsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding comment threads for claim ${claimId}`);

    // Verify user has access to this claim
    await this.validateClaimAccess(claimId, user);

    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'asc' } = query;
    const pageNumber = Math.max(1, page);
    const skip = (pageNumber - 1) * limit;

    const where: Prisma.CommentWhereInput = {
      claimId,
      parentId: null, // Only top-level comments
    };

    const [total, data] = await Promise.all([
      this.prisma.comment.count({ where }),
      this.prisma.comment.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Map comments to response DTOs with mentioned users
    const threadsWithMentions = await Promise.all(
      data.map(async (comment) => {
        const mentionedUserIds = Array.isArray(comment.mentions)
          ? comment.mentions as string[]
          : [];

        return this.mapToCommentResponse(comment, mentionedUserIds);
      }),
    );

    this.logger.debug(`Found ${total} comment threads for claim ${claimId}`);

    return {
      data: threadsWithMentions,
      total,
      page: pageNumber,
      limit,
    };
  }

  private async validateParentComment(
    parentId: string,
    claimId: string,
    user: CurrentUserData,
  ): Promise<void> {
    const parentComment = await this.prisma.comment.findUnique({
      where: { id: parentId },
      select: {
        id: true,
        claimId: true,
        parentId: true,
      },
    });

    if (!parentComment) {
      throw new NotFoundException(`Parent comment with ID ${parentId} not found`);
    }

    if (parentComment.claimId !== claimId) {
      throw new ForbiddenException('Parent comment does not belong to this claim');
    }

    if (parentComment.parentId !== null) {
      throw new ForbiddenException('Cannot reply to a reply. Maximum nesting depth is 1 level.');
    }

    // Verify user has access to this comment via claim validation
    await this.validateClaimAccess(claimId, user);
  }
}