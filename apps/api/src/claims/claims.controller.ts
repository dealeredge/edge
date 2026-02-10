import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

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
  Query,
  UploadedFile,
  UploadedFiles,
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

import { Claim, RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DocumentUpload, ImagesUpload } from '../storage/decorators/file-upload.decorator';
import { ClaimsService } from './claims.service';
import { ClaimResponseDto } from './dto/claim-response.dto';
import { ClaimRejectionRiskDto } from './dto/claim-rejection-risk.dto';
import { FindAllClaimsDto } from './dto/find-all-claims.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimAttachmentDto, CreateAttachmentDto, UpdateAttachmentDto } from './dto/claim-attachment.dto';
import {
  ProcessJobResponseDto,
  ProcessJobStatusDto,
  ProcessMultipleJobsStatusDto,
  JobsStatusResponseDto
} from './dto';

@ApiTags('Claims')
@ApiBearerAuth()
@Controller('claims')
export class ClaimsController {
  private readonly logger = new Logger(ClaimsController.name);

  constructor(
    private readonly claimsService: ClaimsService,
  ) {}

  @Get()
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get all claims with filters and pagination',
    description:
      'Retrieves a paginated list of claims based on provided filters and user permissions.',
  })
  @ApiQuery({ type: FindAllClaimsDto })
  @ApiPaginatedResponse(ClaimResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllClaimsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<Claim>> {
    this.logger.debug(`Finding all claims for user: ${user.id}`);

    const response = await this.claimsService.findAll(query, user);

    this.logger.debug(`Found ${response.total} claims for user: ${user.id}`);

    return response;
  }

  @Get(':id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get a claim by id',
    description: 'Retrieves a specific claim by its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the claim.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Finding claim with id: ${id} for user: ${user.id}`);

    const claim = await this.claimsService.findOne(id, user);

    if (!claim) {
      this.logger.debug(`Claim ${id} not found for user: ${user.id}`);

      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    this.logger.debug(`Found claim ${id} for user: ${user.id}`);

    return claim;
  }

  @Patch(':id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Update a claim',
    description: 'Updates an existing claim with the provided data.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to update',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateClaimDto,
    description: 'The data to update the claim with',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully updated.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data provided.',
  })
  public async update(
    @Param('id') id: string,
    @Body() updateClaimDto: UpdateClaimDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Updating claim ${id} for user: ${user.id}`);

    const response = await this.claimsService.update(id, updateClaimDto, user);

    this.logger.debug(`Successfully updated claim ${id} for user: ${user.id}`);

    return response;
  }

  @Delete(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('claims:delete')
  @ApiOperation({
    summary: 'Delete a claim',
    description: 'Permanently deletes a claim from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to delete',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    this.logger.debug(`Removing claim ${id} for user: ${user.id}`);

    await this.claimsService.remove(id, user);

    this.logger.debug(`Successfully removed claim ${id} for user: ${user.id}`);
  }

  @Post('process')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Manually trigger claims processing',
    description:
      'Manually triggers the claims processing workflow using Bull queue for better scalability.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Claims processing jobs have been queued successfully.',
    type: ProcessJobResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async processClaims(
    @CurrentUser() user: CurrentUserData,
  ): Promise<ProcessJobResponseDto> {
    this.logger.log(`Manual claims processing triggered by user: ${user.id}`);

    const result = await this.claimsService.queueClaimsProcessing();

    return result;
  }

  @Post(':id/sync')
  @Roles(RoleName.DEALERSHIP_OWNER, RoleName.DEALERSHIP_STAFF_USER)
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Sync individual claim with Motive Retail',
    description:
      'Syncs a single claim with Motive Retail to fetch updated repair order data. Only available for claims that are pending submission with risk of rejection.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to sync',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Claim synced successfully.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        hasChanges: { type: 'boolean' },
        changesSummary: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Claim is not eligible for sync (must be PENDING or REJECTION_RISK status).',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async syncClaim(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ message: string; hasChanges: boolean; changesSummary?: string }> {
    this.logger.log(`Syncing claim ${id} triggered by user: ${user.id}`);

    const result = await this.claimsService.syncIndividualClaim(id, user);

    this.logger.log(`Sync completed for claim ${id}. Changes detected: ${result.hasChanges}`);

    return result;
  }

  @Get('process/:batchId/status')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get status of claims processing jobs',
    description:
      'Retrieves the current status of a batch of claims processing jobs by batch ID.',
  })
  @ApiParam({
    name: 'batchId',
    description: 'The batch ID of the processing jobs to check',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved job status.',
    type: JobsStatusResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Batch ID not found or no jobs associated with it.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async getJobsStatus(
    @Param('batchId') batchId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<JobsStatusResponseDto> {
    this.logger.debug(`Getting job status for batch ${batchId} by user: ${user.id}`);

    const result = await this.claimsService.getJobsStatus(batchId);

    this.logger.debug(`Retrieved status for batch ${batchId}: ${result.summary.total} jobs`);

    return result;
  }

  @Post('process/status')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get status of multiple jobs',
    description:
      'Retrieves the current status of multiple specific jobs by their IDs.',
  })
  @ApiBody({
    type: ProcessMultipleJobsStatusDto,
    description: 'The job IDs to check status for',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved jobs status.',
    type: JobsStatusResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid job IDs provided.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async getMultipleJobsStatus(
    @Body() getStatusDto: ProcessMultipleJobsStatusDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<JobsStatusResponseDto> {
    this.logger.debug(`Getting status for ${getStatusDto.jobIds.length} jobs by user: ${user.id}`);

    const result = await this.claimsService.getMultipleJobsStatus(getStatusDto.jobIds, getStatusDto.includeDetails);

    this.logger.debug(`Retrieved status for ${getStatusDto.jobIds.length} jobs`);

    return result;
  }

  // ========================================
  // ATTACHMENT MANAGEMENT ENDPOINTS
  // ========================================

  @Post(':id/attachments/upload/document')
  @DocumentUpload('document')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Upload a document attachment for a claim',
    description: 'Uploads a document (PDF, DOC, DOCX, TXT) as an attachment to a specific claim.'
  })
  @ApiResponse({
    status: 201,
    description: 'Document attachment uploaded successfully',
    type: ClaimAttachmentDto,
  })
  public async uploadDocument(
    @Param('id') claimId: string,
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

  @Post(':id/attachments/upload/images')
  @ImagesUpload('images', 10) // Max 10 images
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Upload image attachments for a claim',
    description: 'Uploads multiple image files as attachments to a specific claim (max 10 images).'
  })
  @ApiResponse({
    status: 201,
    description: 'Image attachments uploaded successfully',
    type: [ClaimAttachmentDto],
  })
  public async uploadImages(
    @Param('id') claimId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() createAttachmentDto: CreateAttachmentDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return await this.claimsService.uploadSecureMultipleAttachments(
      claimId,
      files,
      createAttachmentDto,
      user,
    );
  }

  @Get(':id/attachments')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get all attachments for a claim',
    description: 'Retrieves all attachments associated with a specific claim.'
  })
  @ApiResponse({
    status: 200,
    description: 'Attachments retrieved successfully',
    type: [ClaimAttachmentDto],
  })
  public async getAttachments(
    @Param('id') claimId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    return await this.claimsService.getSecureAttachments(claimId, user);
  }

  @Get(':id/attachments/:attachmentId/download')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:read')
  @ApiOperation({
    summary: 'Get secure download URL for an attachment',
    description: 'Generates a time-limited secure download URL for a specific attachment.'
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
  public async getSecureDownloadUrl(
    @Param('id') claimId: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ url: string; expiresAt: Date }> {
    return await this.claimsService.getSecureFileUrl(claimId, attachmentId, user);
  }

  @Patch(':id/attachments/:attachmentId')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Update attachment metadata',
    description: 'Updates the display name and other metadata for a specific attachment.'
  })
  @ApiResponse({
    status: 200,
    description: 'Attachment updated successfully',
    type: ClaimAttachmentDto,
  })
  public async updateAttachment(
    @Param('id') claimId: string,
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

  @Delete(':id/attachments/:attachmentId')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:delete')
  @ApiOperation({
    summary: 'Delete an attachment',
    description: 'Permanently deletes an attachment from a claim and removes the file from storage.'
  })
  @ApiResponse({
    status: 200,
    description: 'Attachment deleted successfully',
  })
  public async deleteAttachment(
    @Param('id') claimId: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ message: string }> {
    await this.claimsService.deleteSecureAttachment(claimId, attachmentId, user);

    return { message: 'Attachment deleted successfully' };
  }

  @Patch(':id/approve')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Approve a claim',
    description: 'Approves an in-progress claim. Only available to super admin, staff users, dealership owners, and dealership staff.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to approve',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully approved.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Claim is not in a state that can be approved.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async approveClaim(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Approving claim ${id} by user: ${user.id}`);

    const claim = await this.claimsService.approveClaim(id, user);

    this.logger.debug(`Claim ${id} approved by user: ${user.id}`);

    return claim;
  }

  @Patch(':id/reject')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Reject a claim',
    description: 'Rejects an in-progress claim with a reason. Only available to super admin, staff users, dealership owners, and dealership staff.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to reject',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    description: 'The rejection reason',
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: 'The reason for rejecting the claim',
          example: 'Insufficient documentation provided',
          minLength: 10,
        },
      },
      required: ['reason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully rejected.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Claim is not in a state that can be rejected or reason is invalid.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async rejectClaim(
    @Param('id') id: string,
    @Body() body: { reason: string },
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Rejecting claim ${id} by user: ${user.id} with reason: ${body.reason}`);

    if (!body.reason || body.reason.trim().length < 10) {
      throw new BadRequestException('Rejection reason must be at least 10 characters long');
    }

    const claim = await this.claimsService.rejectClaim(id, body.reason.trim(), user);

    this.logger.debug(`Claim ${id} rejected by user: ${user.id}`);

    return claim;
  }

  @Patch(':id/rejection-risks/:riskId/resolve')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Resolve a specific rejection risk',
    description: 'Mark a specific rejection risk as resolved. Only available to super admin, staff users, dealership owners, and dealership staff.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the claim',
    type: 'string',
  })
  @ApiParam({
    name: 'riskId',
    description: 'The ID of the rejection risk to resolve',
    type: 'string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The rejection risk has been successfully resolved.',
    type: ClaimRejectionRiskDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim or rejection risk with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Rejection risk is already resolved.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  public async resolveRejectionRisk(
    @Param('id') claimId: string,
    @Param('riskId') riskId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimRejectionRiskDto> {
    this.logger.debug(`Resolving rejection risk ${riskId} for claim ${claimId} by user: ${user.id}`);

    const resolvedRisk = await this.claimsService.resolveRejectionRisk(claimId, riskId, user.id);

    this.logger.debug(`Rejection risk ${riskId} resolved successfully by user: ${user.id}`);

    return resolvedRisk;
  }

  @Patch(':id/archive')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALER_EDGE_STAFF_USER)
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Archive a claim',
    description: 'Archives a claim to hide it from the default list view. Only available to DealerEdge super admin and staff users.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to archive',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully archived.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Claim is already archived.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async archiveClaim(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Archiving claim ${id} by user: ${user.id}`);

    const claim = await this.claimsService.archiveClaim(id, user);

    this.logger.debug(`Claim ${id} archived by user: ${user.id}`);

    return claim;
  }

  @Patch(':id/unarchive')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALER_EDGE_STAFF_USER)
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Unarchive a claim',
    description: 'Unarchives a previously archived claim to make it visible in the default list view. Only available to DealerEdge super admin and staff users.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the claim to unarchive',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The claim has been successfully unarchived.',
    type: ClaimResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Claim is not archived.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async unarchiveClaim(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Unarchiving claim ${id} by user: ${user.id}`);

    const claim = await this.claimsService.unarchiveClaim(id, user);

    this.logger.debug(`Claim ${id} unarchived by user: ${user.id}`);

    return claim;
  }

  @Patch(':id/rejection-risks/resolve-all')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALER_EDGE_STAFF_USER,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('claims:update')
  @ApiOperation({
    summary: 'Resolve all rejection risks for a claim',
    description: 'Mark all unresolved rejection risks as resolved. Only available to super admin, staff users, dealership owners, and dealership staff.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the claim',
    type: 'string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All rejection risks have been successfully resolved.',
    schema: {
      type: 'object',
      properties: {
        count: {
          type: 'number',
          description: 'Number of risks resolved',
          example: 3,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Claim with the specified ID was not found.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  public async resolveAllRejectionRisks(
    @Param('id') claimId: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ count: number }> {
    this.logger.debug(`Resolving all rejection risks for claim ${claimId} by user: ${user.id}`);

    const result = await this.claimsService.resolveAllRejectionRisks(claimId, user.id);

    this.logger.debug(`Resolved ${result.count} rejection risks for claim ${claimId} by user: ${user.id}`);

    return result;
  }
}
