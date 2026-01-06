import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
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
import { CommentsService } from './comments.service';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { FindAllCommentsDto } from './dto/find-all-comments.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@ApiTags('Comments')
@ApiBearerAuth()
@Controller()
export class CommentsController {
  private readonly logger = new Logger(CommentsController.name);

  constructor(private readonly commentsService: CommentsService) {}

  @Post('claims/:claimId/comments')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:create')
  @ApiOperation({
    summary: 'Create a new comment on a claim',
    description:
      'Creates a new comment on the specified claim. Supports @mentions of users within the same dealership.',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: CreateCommentDto,
    description: 'The comment data to create',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Comment created successfully.',
    type: CommentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data provided.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to this claim.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim not found.',
  })
  public async create(
    @Param('claimId') claimId: string,
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(
      `Creating comment on claim ${claimId} for user: ${user.id}`,
    );

    const response = await this.commentsService.create(
      claimId,
      createCommentDto,
      user,
    );

    this.logger.debug(
      `Successfully created comment ${response.id} on claim ${claimId} for user: ${user.id}`,
    );

    return response;
  }

  @Get('claims/:claimId/comments/threads')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:read')
  @ApiOperation({
    summary: 'Get top-level comments with reply counts for a claim',
    description: 'Retrieves only top-level comments (not replies) with their reply counts.',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ type: FindAllCommentsDto })
  @ApiPaginatedResponse(CommentResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to this claim.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim not found.',
  })
  public async getThreads(
    @Param('claimId') claimId: string,
    @Query() query: FindAllCommentsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding comment threads for claim ${claimId} by user: ${user.id}`);

    const response = await this.commentsService.findThreads(claimId, query, user);

    this.logger.debug(
      `Found ${response.total} comment threads for claim ${claimId} by user: ${user.id}`,
    );

    return response;
  }

  @Get('claims/:claimId/comments')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:read')
  @ApiOperation({
    summary: 'Get all comments for a claim',
    description:
      'Retrieves a paginated list of comments for the specified claim.',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ type: FindAllCommentsDto })
  @ApiPaginatedResponse(CommentResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to this claim.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim not found.',
  })
  public async findAll(
    @Param('claimId') claimId: string,
    @Query() query: FindAllCommentsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding comments for claim ${claimId} by user: ${user.id}`);

    const response = await this.commentsService.findAll(claimId, query, user);

    this.logger.debug(
      `Found ${response.total} comments for claim ${claimId} by user: ${user.id}`,
    );

    return response;
  }

  @Get('comments/:id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:read')
  @ApiOperation({
    summary: 'Get a comment by ID',
    description: 'Retrieves a specific comment by its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the comment',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the comment.',
    type: CommentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Comment not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to this comment.',
  })
  public async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(`Finding comment ${id} for user: ${user.id}`);

    const response = await this.commentsService.findOne(id, user);

    this.logger.debug(`Found comment ${id} for user: ${user.id}`);

    return response;
  }

  @Patch('comments/:id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:update')
  @ApiOperation({
    summary: 'Update a comment',
    description:
      'Updates an existing comment. Only the comment author can update their comment.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the comment to update',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateCommentDto,
    description: 'The data to update the comment with',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Comment updated successfully.',
    type: CommentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Comment not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User can only update their own comments.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data provided.',
  })
  public async update(
    @Param('id') id: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<CommentResponseDto> {
    this.logger.debug(`Updating comment ${id} for user: ${user.id}`);

    const response = await this.commentsService.update(id, updateCommentDto, user);

    this.logger.debug(`Successfully updated comment ${id} for user: ${user.id}`);

    return response;
  }

  @Delete('comments/:id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:delete')
  @ApiOperation({
    summary: 'Delete a comment',
    description:
      'Permanently deletes a comment. Only the comment author can delete their comment.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the comment to delete',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Comment deleted successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Comment not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User can only delete their own comments.',
  })
  public async remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    this.logger.debug(`Removing comment ${id} for user: ${user.id}`);

    await this.commentsService.remove(id, user);

    this.logger.debug(`Successfully removed comment ${id} for user: ${user.id}`);
  }

  @Get('comments/:parentId/replies')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('comments:read')
  @ApiOperation({
    summary: 'Get replies for a specific comment',
    description: 'Retrieves all direct replies to a specific comment.',
  })
  @ApiParam({
    name: 'parentId',
    description: 'The unique identifier of the parent comment',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ type: FindAllCommentsDto })
  @ApiPaginatedResponse(CommentResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to this comment.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Parent comment not found.',
  })
  public async getReplies(
    @Param('parentId') parentId: string,
    @Query() query: FindAllCommentsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<CommentResponseDto>> {
    this.logger.debug(`Finding replies for comment ${parentId} by user: ${user.id}`);

    const response = await this.commentsService.findReplies(parentId, query, user);

    this.logger.debug(
      `Found ${response.total} replies for comment ${parentId} by user: ${user.id}`,
    );

    return response;
  }

}