import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { RequireDealershipAccess } from '../auth/decorators/dealership-access.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DocumentUpload, ImagesUpload } from '../storage/decorators/file-upload.decorator';
import { ClaimsService } from '../claims/claims.service';
import { ClaimAttachmentDto, CreateAttachmentDto, UpdateAttachmentDto } from '../claims/dto/claim-attachment.dto';

@ApiTags('Dealership Claim Attachments')
@ApiBearerAuth()
@RequireDealershipAccess()
@Controller('dealerships/:dealershipId/claims/:claimId/attachments')
export class DealershipClaimAttachmentsController {
  private readonly logger = new Logger(DealershipClaimAttachmentsController.name);

  constructor(
    private readonly claimsService: ClaimsService,
  ) {}

  @Post('upload/document')
  @DocumentUpload('document')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Upload a document attachment for a dealership claim',
    description: 'Uploads a document (PDF, DOC, DOCX, TXT) as an attachment to a specific claim within a dealership context.'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 201,
    description: 'Document attachment uploaded successfully',
    type: ClaimAttachmentDto,
  })
  @ApiResponse({
    status: 400,
    description: 'No file provided or invalid dealership/claim',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership or claim not found',
  })
  public async uploadDocument(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() createAttachmentDto: CreateAttachmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return await this.claimsService.uploadSecureAttachment(
      claimId,
      file,
      createAttachmentDto,
      user,
    );
  }

  @Post('upload/images')
  @ImagesUpload('images', 10) // Max 10 images
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Upload image attachments for a dealership claim',
    description: 'Uploads multiple image files as attachments to a specific claim within a dealership context (max 10 images).'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 201,
    description: 'Image attachments uploaded successfully',
    type: [ClaimAttachmentDto],
  })
  @ApiResponse({
    status: 400,
    description: 'No files provided or invalid dealership/claim',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership or claim not found',
  })
  public async uploadImages(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() createAttachmentDto: CreateAttachmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return await this.claimsService.uploadMultipleAttachments(
      claimId,
      files,
      createAttachmentDto,
      user,
    );
  }

  @Get()
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get all attachments for a dealership claim',
    description: 'Retrieves all attachments associated with a specific claim within a dealership context.'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Attachments retrieved successfully',
    type: [ClaimAttachmentDto],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership or claim not found',
  })
  public async getAttachments(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    return await this.claimsService.getSecureAttachments(claimId, user);
  }

  @Get(':attachmentId/download')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get secure download URL for an attachment',
    description: 'Generates a time-limited secure download URL for a specific attachment within a dealership context.'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'attachmentId',
    description: 'The unique identifier of the attachment',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Secure download URL generated successfully',
    schema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Time-limited secure download URL' },
        expiresAt: { type: 'string', format: 'date-time', description: 'URL expiration timestamp' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership, claim, or attachment not found',
  })
  public async getSecureDownloadUrl(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ url: string; expiresAt: Date }> {
    return await this.claimsService.getSecureFileUrl(claimId, attachmentId, user);
  }

  @Patch(':attachmentId')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Update attachment metadata',
    description: 'Updates the display name and other metadata for a specific attachment within a dealership context.'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'attachmentId',
    description: 'The unique identifier of the attachment',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Attachment updated successfully',
    type: ClaimAttachmentDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership, claim, or attachment not found',
  })
  public async updateAttachment(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @Param('attachmentId') attachmentId: string,
    @Body() updateAttachmentDto: UpdateAttachmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    return await this.claimsService.updateSecureAttachment(
      claimId,
      attachmentId,
      updateAttachmentDto,
      user,
    );
  }

  @Delete(':attachmentId')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:delete')
  @ApiOperation({
    summary: 'Delete an attachment',
    description: 'Permanently deletes an attachment from a claim and removes the file from storage within a dealership context.'
  })
  @ApiParam({
    name: 'dealershipId',
    description: 'The unique identifier of the dealership',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'claimId',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'attachmentId',
    description: 'The unique identifier of the attachment',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Attachment deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions to access this dealership',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership, claim, or attachment not found',
  })
  public async deleteAttachment(
    @Param('dealershipId') dealershipId: string,
    @Param('claimId') claimId: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ message: string }> {
    await this.claimsService.deleteSecureAttachment(claimId, attachmentId, user);

    return { message: 'Attachment deleted successfully' };
  }
}