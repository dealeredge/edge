import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';
import * as bcrypt from 'bcrypt';

import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Prisma, RoleName, UserStatus } from '@prisma/client';

import { AuthService } from '../auth/auth.service';
import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RolesService } from '../roles/roles.service';
import { CreateUserDto } from './dto/create-user.dto';
import { FindAllUsersDto } from './dto/find-all-users.dto';
import { FindMentionUsersDto } from './dto/find-mention-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMentionResponseDto } from './dto/user-mention-response.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly rolesService: RolesService,
    private readonly mailService: MailService,
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  public async create(
    createUserDto: CreateUserDto,
    user: CurrentUserData,
  ): Promise<UserResponseDto | UserResponseDto[]> {
    if (
      !user.dealershipId &&
      user.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN
    ) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    // Determine role to assign
    let assignedRoleName: RoleName;
    let inviteType = '';

    if (user.role.name === RoleName.DEALERSHIP_OWNER) {
      assignedRoleName = RoleName.DEALERSHIP_STAFF_USER;

      inviteType = 'dealership';
    } else if (user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN) {
      assignedRoleName = RoleName.DEALER_EDGE_STAFF_USER;

      inviteType = 'staff';
    } else {
      throw new ForbiddenException(
        'You do not have permission to create users',
      );
    }

    const assignedRole = await this.rolesService.findByName(assignedRoleName);

    if (!assignedRole) {
      throw new NotFoundException(`Role ${assignedRoleName} not found`);
    }

    // Bulk creation
    if (createUserDto.emails && Array.isArray(createUserDto.emails)) {
      const results: UserResponseDto[] = [];

      for (const email of createUserDto.emails) {
        const {
          password,
          firstName,
          lastName,
          phoneNumber,
          status,
          dealershipId,
        } = createUserDto;

        let hashedPassword: string | null = null;

        if (password) {
          hashedPassword = await bcrypt.hash(password, 10);
        }

        // Default status to PENDING
        const userStatus = status || UserStatus.PENDING;
        // Default firstName to first part of email if not provided
        const userFirstName = firstName || (email ? email.split('@')[0] : '');

        const newUser = await this.prisma.user.create({
          data: {
            email: email || '',
            password: hashedPassword || '',
            firstName: userFirstName,
            lastName: lastName || '',
            phoneNumber: phoneNumber || '',
            status: userStatus,
            roleId: assignedRole.id,
            dealershipId: dealershipId || user.dealershipId,
            createdBy: user.id,
          },
          include: {
            role: true,
            dealership: true,
          },
        });

        await this.sendInviteEmail(newUser, user, inviteType);

        results.push(this.mapToUserResponse(newUser));
      }

      return results;
    }

    // Single user creation (original logic)
    this.logger.debug(`Creating new user with email: ${createUserDto.email}`);

    let hashedPassword: string | null = null;

    if (createUserDto.password) {
      hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    }

    // Default status to PENDING
    const userStatus = createUserDto.status || UserStatus.PENDING;
    // Default firstName to first part of email if not provided
    const userFirstName =
      createUserDto.firstName ||
      (createUserDto.email ? createUserDto.email.split('@')[0] : '');

    const newUser = await this.prisma.user.create({
      data: {
        email: createUserDto.email || '',
        password: hashedPassword || '',
        firstName: userFirstName,
        lastName: createUserDto.lastName || '',
        phoneNumber: createUserDto.phoneNumber || '',
        dealershipId: user.dealershipId,
        createdBy: user.id,
        roleId: assignedRole.id,
        status: userStatus,
      },
      include: {
        role: true,
        dealership: true,
      },
    });

    await this.sendInviteEmail(newUser, user, inviteType);

    this.logger.debug(`Successfully created user with id: ${newUser.id}`);

    return this.mapToUserResponse(newUser);
  }

  public async findMentionUsers(
    query: FindMentionUsersDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<UserMentionResponseDto>> {
    this.logger.debug(
      `Finding mention users - User: ${user.id}, Role: ${user.role.name}, Query dealership: ${query.dealershipId}`,
    );

    // Check user permissions for cross-dealership communication
    const isSuperAdmin = user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN;
    const isDealerEdgeStaff = user.role.name === RoleName.DEALER_EDGE_STAFF_USER;
    const canAccessCrossDealership = isSuperAdmin || isDealerEdgeStaff;

    // For regular users, ensure they're associated with a dealership
    if (!canAccessCrossDealership && !user.dealershipId) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    // Validate dealership access for cross-dealership queries
    if (query.dealershipId && !canAccessCrossDealership) {
      throw new ForbiddenException(
        'Insufficient permissions for cross-dealership user search',
      );
    }

    const { page = 1, limit = 10, dealershipId: queryDealershipId, ...filters } = query;
    const pageNumber = Math.max(1, page);
    const skip = (pageNumber - 1) * limit;

    // Determine which dealership to filter by
    let targetDealershipId: string | undefined;

    if (queryDealershipId && canAccessCrossDealership) {
      // Cross-dealership search requested by authorized user
      targetDealershipId = queryDealershipId;
    } else if (!canAccessCrossDealership) {
      // Regular users are restricted to their own dealership
      targetDealershipId = user.dealershipId || undefined;
    }
    // For Super Admins/DealerEdge Staff without specific dealership query, search all dealerships

    const where: Prisma.UserWhereInput = {
      // Apply dealership filter if specified
      ...(targetDealershipId && {
        dealershipId: targetDealershipId,
      }),
      // Only active users can be mentioned
      status: UserStatus.ACTIVE,
      NOT: {
        id: user.id,
      },
      // Apply search filters
      ...(filters.firstName && {
        firstName: {
          contains: filters.firstName,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...(filters.lastName && {
        lastName: {
          contains: filters.lastName,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...(filters.email && {
        email: {
          contains: filters.email,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
    };

    const [total, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      }),
    ]);

    this.logger.debug(
      `Found ${total} mention users for dealership: ${user.dealershipId}`,
    );

    return {
      data: data.map((user) => this.mapToUserMentionResponse(user)),
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findAll(
    query: FindAllUsersDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const isSuperAdmin = user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN;

    const { page = 1, limit = 10, sortBy, sortOrder, ...filters } = query;
    const pageNumber = Math.max(1, page);
    const skip = (pageNumber - 1) * limit;

    const role = await this.rolesService.findByName(
      isSuperAdmin
        ? RoleName.DEALER_EDGE_STAFF_USER
        : RoleName.DEALERSHIP_STAFF_USER,
    );

    if (!role) {
      throw new NotFoundException('role not found');
    }

    let newFilters: Prisma.UserWhereInput = {};

    if (isSuperAdmin) {
      newFilters = {
        ...(filters.email && {
          email: {
            contains: filters.email,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.firstName && {
          firstName: {
            contains: filters.firstName,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.lastName && {
          lastName: {
            contains: filters.lastName,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.isActive !== undefined && {
          isActive: filters.isActive,
        }),
        ...(filters.status && {
          status: filters.status,
        }),
      };
    } else {
      newFilters = {
        ...(filters.email && {
          email: {
            contains: filters.email,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.firstName && {
          firstName: {
            contains: filters.firstName,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.lastName && {
          lastName: {
            contains: filters.lastName,
            mode: Prisma.QueryMode.insensitive,
          },
        }),
        ...(filters.isActive !== undefined && { isActive: filters.isActive }),
        ...(filters.roleId && { roleId: filters.roleId }),
        ...(filters.dealershipId && { dealershipId: filters.dealershipId }),
        ...(filters.status && { status: filters.status }),
      };
    }

    const where: Prisma.UserWhereInput = {
      roleId: role.id,
      ...newFilters,
    };

    const [total, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortBy ? { [sortBy]: sortOrder || 'asc' } : undefined,
        include: {
          role: true,
          dealership: true,
        },
      }),
    ]);

    return {
      data: data.map(this.mapToUserResponse),
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findOne(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    this.logger.debug(`Finding user with id: ${id}`);

    const foundUser = await this.prisma.user.findUnique({
      where: {
        id,
      },
      include: {
        role: true,
        dealership: true,
        settings: true,
      },
    });

    if (!foundUser) {
      this.logger.debug(`User ${id} not found`);

      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Check if user has cross-dealership access (Super Admin or Staff Admin)
    const isSuperAdmin = user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN;
    const isDealerEdgeStaff = user.role.name === RoleName.DEALER_EDGE_STAFF_USER;
    const canAccessCrossDealership = isSuperAdmin || isDealerEdgeStaff;

    // Only restrict dealership access for non-admin users
    if (!canAccessCrossDealership && foundUser.dealershipId !== user.dealershipId) {
      this.logger.debug(`User ${user.id} does not have access to user ${id}`);

      throw new ForbiddenException('You do not have access to this user');
    }

    return this.mapToUserResponse(foundUser);
  }

  public async update(
    id: string,
    updateUserDto: UpdateUserDto,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    this.logger.debug(`Updating user with id: ${id}`);

    await this.findOne(id, user);

    // Separate user data from notification settings
    const {
      isEmailNotificationsEnabled,
      isSmsNotificationsEnabled,
      isInAppNotificationsEnabled,
      notificationFrequency,
      language,
      ...userDataOnly
    } = updateUserDto;

    const userData: any = {
      ...userDataOnly,
    };

    if (updateUserDto.password) {
      this.logger.debug(`Updating password for user ${id}`);

      userData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // Update user data
    const updatedUser = await this.prisma.user.update({
      where: {
        id,
      },
      data: userData,
      include: {
        role: true,
        dealership: true,
        settings: true,
      },
    });

    // Update notification settings if any notification fields are provided
    const hasNotificationSettings = isEmailNotificationsEnabled !== undefined ||
      isSmsNotificationsEnabled !== undefined ||
      isInAppNotificationsEnabled !== undefined ||
      notificationFrequency !== undefined ||
      language !== undefined;

    if (hasNotificationSettings) {
      this.logger.debug(`Updating notification settings for user ${id}`);

      const settingsDto = {
        ...(isEmailNotificationsEnabled !== undefined && { isEmailNotificationsEnabled }),
        ...(isSmsNotificationsEnabled !== undefined && { isSmsNotificationsEnabled }),
        ...(isInAppNotificationsEnabled !== undefined && { isInAppNotificationsEnabled }),
        ...(notificationFrequency !== undefined && { notificationFrequency }),
        ...(language !== undefined && { language }),
      };

      try {
        await this.notificationsService.updateUserSettings(settingsDto, { ...user, id });
      } catch (error) {
        // If settings don't exist, create them first
        if (error.name === 'NotFoundException') {
          this.logger.debug(`Creating notification settings for user ${id}`);

          await this.notificationsService.createDefaultSettings(id);

          await this.notificationsService.updateUserSettings(settingsDto, { ...user, id });
        } else {
          throw error;
        }
      }

      // Fetch updated user with settings
      const userWithUpdatedSettings = await this.prisma.user.findUnique({
        where: { id },
        include: {
          role: true,
          dealership: true,
          settings: true,
        },
      });

      this.logger.debug(`Successfully updated user ${id} with notification settings`);

      return this.mapToUserResponse(userWithUpdatedSettings);
    }

    this.logger.debug(`Successfully updated user ${id}`);

    return this.mapToUserResponse(updatedUser);
  }

  public async remove(id: string, user: CurrentUserData): Promise<void> {
    this.logger.debug(`Removing user with id: ${id}`);

    await this.findOne(id, user);

    await this.prisma.user.delete({
      where: {
        id,
      },
    });

    this.logger.debug(`Successfully removed user ${id}`);
  }

  public async blockUser(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    await this.findOne(id, user);

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.BLOCKED },
      include: { role: true, dealership: true },
    });

    return this.mapToUserResponse(updatedUser);
  }

  public async unblockUser(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    await this.findOne(id, user);

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.ACTIVE },
      include: { role: true, dealership: true },
    });

    return this.mapToUserResponse(updatedUser);
  }

  public async restoreUser(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    await this.findOne(id, user);

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.ACTIVE },
      include: { role: true, dealership: true },
    });

    return this.mapToUserResponse(updatedUser);
  }

  public async softDeleteUser(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    await this.findOne(id, user);

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.INACTIVE },
      include: { role: true, dealership: true },
    });

    return this.mapToUserResponse(updatedUser);
  }

  public async resendInvite(
    id: string,
    user: CurrentUserData,
  ): Promise<UserResponseDto> {
    const foundUser = await this.findOne(id, user);

    await this.sendInviteEmail(foundUser, user, 'staff');

    return foundUser;
  }

  private async sendInviteEmail(
    newUser: any,
    creator: CurrentUserData,
    inviteType: string,
  ) {
    let subject = '';
    let template = '';

    const inviterName = creator.email || 'Someone';

    const setupToken = await this.authService.generateSetupToken(newUser.id);
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const setupPasswordUrl = `${frontendUrl}/update-password?token=${setupToken}&isFirstLogin=true`;

    let context: Record<string, any> = {
      firstName: newUser.firstName,
      inviterName,
      setupPasswordUrl,
    };

    if (inviteType === 'dealership') {
      subject = `${inviterName} is inviting you to join Dealership ${newUser.dealership?.name || ''} in DealerEdge`;

      template = 'dealership-invite';

      context = {
        ...context,
        dealershipName: newUser.dealership?.name || '',
      };
    } else {
      subject = `${inviterName} is inviting you to join as Staff in DealerEdge`;

      template = 'staff-invite';
    }

    await this.mailService.sendBulkEmail([
      {
        to: newUser.email,
        subject,
        template,
        context,
      },
    ]);
  }

  private mapToUserResponse(user: any): UserResponseDto {
    const { password: _, settings, ...userWithoutPassword } = user;

    const response: UserResponseDto = {
      ...userWithoutPassword,
    };

    // Include settings if they exist
    if (settings) {
      response.settings = {
        isEmailNotificationsEnabled: settings.isEmailNotificationsEnabled,
        isSmsNotificationsEnabled: settings.isSmsNotificationsEnabled,
        isInAppNotificationsEnabled: settings.isInAppNotificationsEnabled,
        notificationFrequency: settings.notificationFrequency,
        language: settings.language,
      };
    }

    return response;
  }

  private mapToUserMentionResponse(user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  }): UserMentionResponseDto {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    };
  }
}
