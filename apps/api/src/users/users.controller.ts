import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { FindAllUsersDto } from './dto/find-all-users.dto';
import { FindMentionUsersDto } from './dto/find-mention-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMentionResponseDto } from './dto/user-mention-response.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';
import { StorageService } from '../storage/storage.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:create')
  @ApiOperation({
    summary: 'Create a new user',
    description:
      'Creates a new user in the system. Only accessible by SUPER_ADMIN users.',
  })
  @ApiResponse({
    status: 201,
    description: 'User successfully created.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data provided.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  public async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto | UserResponseDto[]> {
    return await this.usersService.create(createUserDto, user);
  }

  @Get()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:read')
  @ApiOperation({
    summary: 'Get all users with filters and pagination',
    description:
      'Retrieves a paginated list of users based on provided filters.',
  })
  @ApiQuery({ type: FindAllUsersDto })
  @ApiPaginatedResponse(UserResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllUsersDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    return await this.usersService.findAll(query, user);
  }

  @Get('mentions')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('users:read:mentions')
  @ApiOperation({
    summary: 'Get users for @mention autocomplete',
    description:
      'Retrieves a list of users for @mention functionality. Super Admin and DealerEdge Staff can search across dealerships by passing dealershipId parameter.',
  })
  @ApiQuery({ type: FindMentionUsersDto })
  @ApiPaginatedResponse(UserMentionResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async getMentionUsers(
    @Query() query: FindMentionUsersDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<UserMentionResponseDto>> {
    return await this.usersService.findMentionUsers(query, user);
  }

  @Get('me')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('users:read:own')
  @ApiOperation({
    summary: 'Get current user profile',
    description:
      'Retrieves the profile information of the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the current user profile.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User not authenticated.',
  })
  public async getCurrentUser(
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.findOne(user.id, user);
  }

  @Get(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:read')
  @ApiOperation({
    summary: 'Get a user by ID',
    description:
      'Retrieves detailed information about a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the user',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the user information.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  public async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.findOne(id, user);
  }

  @Patch('me')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('users:update:own')
  @ApiOperation({
    summary: 'Update current user profile',
    description:
      'Updates the profile information of the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile successfully updated.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data provided.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User not authenticated.',
  })
  public async updateCurrentUser(
    @CurrentUser() user: CurrentUserData,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return await this.usersService.update(user.id, updateUserDto, user);
  }

  @Post('me/avatar')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('users:update:own')
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload avatar for current user',
    description: 'Uploads and sets a new avatar image for the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Avatar successfully uploaded and user profile updated.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid file format or size.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User not authenticated.',
  })
  public async uploadAvatar(
    @CurrentUser() user: CurrentUserData,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UserResponseDto> {
    if (!file) {
      throw new Error('No file provided');
    }

    // Upload file to storage
    const uploadResult = await this.storageService.uploadFile(
      file,
      { folder: `avatars/${user.id}` },
    );

    // Update user with new avatar URL
    const updateUserDto: UpdateUserDto = { avatar: uploadResult.url };

    return await this.usersService.update(user.id, updateUserDto, user);
  }

  @Patch(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Update a user',
    description:
      'Updates the information of a specific user. Only accessible by SUPER_ADMIN users.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the user to update',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully updated.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data provided.',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  public async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.update(id, updateUserDto, user);
  }

  @Patch(':id/block')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Block a user',
    description: 'Blocks a user (sets status to BLOCKED).',
  })
  @ApiResponse({
    status: 200,
    description: 'User blocked successfully.',
    type: UserResponseDto,
  })
  public async blockUser(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.blockUser(id, user);
  }

  @Patch(':id/unblock')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Unblock a user',
    description: 'Unblocks a user (sets status to ACTIVE).',
  })
  @ApiResponse({
    status: 200,
    description: 'User unblocked successfully.',
    type: UserResponseDto,
  })
  public async unblockUser(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.unblockUser(id, user);
  }

  @Patch(':id/restore')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Restore a user',
    description: 'Restores a user (sets status to ACTIVE).',
  })
  @ApiResponse({
    status: 200,
    description: 'User restored successfully.',
    type: UserResponseDto,
  })
  public async restoreUser(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.restoreUser(id, user);
  }

  @Patch(':id/delete')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:delete')
  @ApiOperation({
    summary: 'Soft delete a user',
    description: 'Marks a user as INACTIVE (soft delete).',
  })
  @ApiResponse({
    status: 200,
    description: 'User marked as inactive.',
    type: UserResponseDto,
  })
  public async softDeleteUser(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.softDeleteUser(id, user);
  }

  @Patch(':id/invite')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Resend invite to user',
    description: 'Resends invitation email to the user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Invitation email resent.',
    type: UserResponseDto,
  })
  public async resendInvite(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<UserResponseDto> {
    return await this.usersService.resendInvite(id, user);
  }

  @Delete('me')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('users:delete:own')
  @ApiOperation({
    summary: 'Delete current user account',
    description: 'Deletes the account of the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'User account successfully deleted.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User not authenticated.',
  })
  public async removeCurrentUser(
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    return await this.usersService.remove(user.id, user);
  }

  @Delete(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('users:delete')
  @ApiOperation({
    summary: 'Delete a user',
    description:
      'Deletes a specific user from the system. Only accessible by SUPER_ADMIN users.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the user to delete',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully deleted.',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  public async remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    return await this.usersService.remove(id, user);
  }
}
