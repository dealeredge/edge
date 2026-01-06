import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Logger,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Notification, RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { FindAllNotificationsDto } from './dto/find-all-notifications.dto';
import { NotificationDto } from './dto/notification.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('notifications:read')
  @ApiOperation({
    summary: 'Get all notifications with filters and pagination',
    description:
      'Retrieves a paginated list of notifications for the current user.',
  })
  @ApiQuery({ type: FindAllNotificationsDto })
  @ApiPaginatedResponse(NotificationDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllNotificationsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<Notification>> {
    return this.notificationsService.findAll(query, user);
  }

  @Get('badge')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('notifications:read')
  @ApiOperation({
    summary: 'Get unread notifications count',
    description:
      'Retrieves the total count of unread notifications for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the count of unread notifications',
    type: Number,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  public async getUnreadCount(
    @CurrentUser() user: CurrentUserData,
  ): Promise<number> {
    this.logger.debug(`Getting unread notification count for user: ${user.id}`);

    const count = await this.notificationsService.getUnreadCount(user.id);

    this.logger.debug(
      `Found ${count} unread notifications for user: ${user.id}`,
    );

    return count;
  }

  @Post('mark-all-read')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('notifications:update')
  @ApiOperation({
    summary: 'Mark all notifications as read',
    description: 'Marks all unread notifications as read for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the count of notifications marked as read',
    type: Number,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  public async markAllAsRead(
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ count: number }> {
    this.logger.debug(`Marking all notifications as read for user: ${user.id}`);

    const count = await this.notificationsService.markAllAsRead(user.id);

    this.logger.debug(
      `Successfully marked ${count} notifications as read for user: ${user.id}`,
    );

    return { count };
  }

  @Post(':id/read')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('notifications:update')
  @ApiOperation({
    summary: 'Mark notification as read',
    description: 'Marks a specific notification as read for the current user',
  })
  @ApiParam({
    name: 'id',
    description: 'The UUID of the notification to mark as read',
    type: String,
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated notification',
    type: NotificationDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found',
  })
  public async markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Notification> {
    this.logger.debug(
      `Marking notification ${id} as read for user: ${user.id}`,
    );

    const response = await this.notificationsService.markAsRead(id, user);

    this.logger.debug(
      `Successfully marked notification ${id} as read for user: ${user.id}`,
    );

    return response;
  }



  @Delete(':id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('notifications:delete')
  @ApiOperation({
    summary: 'Delete a notification',
    description: 'Deletes a specific notification for the current user',
  })
  @ApiParam({
    name: 'id',
    description: 'The UUID of the notification to delete',
    type: String,
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'The notification has been successfully deleted',
    type: NotificationDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found',
  })
  public async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Notification> {
    this.logger.debug(`Removing notification ${id} for user: ${user.id}`);

    const response = await this.notificationsService.remove(id, user);

    this.logger.debug(
      `Successfully removed notification ${id} for user: ${user.id}`,
    );

    return response;
  }
}
