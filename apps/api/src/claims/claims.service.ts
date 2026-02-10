import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';
import { Queue } from 'bull';
import { addDays, format, subDays } from 'date-fns';

import { InjectQueue } from '@nestjs/bull';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { Claim, ClaimRejectionRisk, DealershipStatus, Prisma, RejectionRiskLevel, RoleName } from '@prisma/client';

import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { StorageService, UploadResult } from '../storage/storage.service';
import { ClaimsProcessor } from './claims.processor';
import { CLAIMS_QUEUE } from './constants';
import { CreateClaimDto } from './dto/create-claim.dto';
import { FindAllClaimsDto } from './dto/find-all-claims.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimAttachmentDto, CreateAttachmentDto, UpdateAttachmentDto } from './dto/claim-attachment.dto';
import { ProcessJobResponseDto } from './dto/process-job-response.dto';
import { JobsStatusResponseDto } from './dto/jobs-status-response.dto';
import { JobStatusDto } from './dto/job-status.dto';
import { JobStatus } from './dto/job-status.enum';
import { v4 as uuidv4 } from 'uuid';

export interface DealershipDateRangeJobData {
  dealership: any; // Complete dealership object with relations
  startDate: string; // ISO date string (YYYY-MM-DD)
  endDate: string; // ISO date string (YYYY-MM-DD)
  batchId?: string; // Batch ID for tracking related jobs
  priority?: number; // Job priority level
}

interface JobMetadata {
  id: string;
  batchId: string;
  dealershipId: string;
  status: JobStatus;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  errorMessage?: string;
  jobType: string;
  priority: number;
  metadata?: Record<string, unknown>;
}

interface BatchMetadata {
  batchId: string;
  jobIds: string[];
  totalJobs: number;
  createdAt: Date;
  estimatedCompletionTime?: Date;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class ClaimsService {
  private readonly logger = new Logger(ClaimsService.name);

  // In-memory storage for job and batch metadata
  // In production, this should be moved to Redis or a database
  private readonly jobMetadataStore = new Map<string, JobMetadata>();
  private readonly batchMetadataStore = new Map<string, BatchMetadata>();

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(CLAIMS_QUEUE)
    private readonly claimsQueue: Queue<DealershipDateRangeJobData>,
    private readonly claimsProcessor: ClaimsProcessor,
    private readonly storageService: StorageService,
  ) {}

  public async create(
    createClaimDto: CreateClaimDto,
    user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(
      `Creating new claim for user: ${user.id}, dealership: ${createClaimDto.dealershipId}`,
    );

    const { dealershipId, oemId, ...claimData } = createClaimDto;

    const claim = await this.prisma.claim.create({
      data: {
        ...claimData,
        user: {
          connect: {
            id: user.id,
          },
        },
        dealership: {
          connect: {
            id: dealershipId,
          },
        },
        oem: {
          connect: {
            id: oemId,
          },
        },
        createdBy: user.id,
      },
    });

    this.logger.debug(`Successfully created claim with id: ${claim.id}`);

    return claim;
  }

  public async findAll(
    query: FindAllClaimsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<Claim>> {
    this.logger.debug(
      `Finding all claims for dealership: ${user.dealershipId}`,
    );

    // Allow SUPER_ADMIN and STAFF_ADMIN to see all claims
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (!isAdmin && !user.dealershipId) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      ...filters
    } = query;

    // Ensure page and limit are positive numbers
    const validatedPage = Math.max(1, Number(page));
    const validatedLimit = Math.max(1, Number(limit));
    const skip = (validatedPage - 1) * validatedLimit;

    // Define sort field mapping to handle relation-based sorting
    const sortFieldMap: Record<string, any> = {
      'make': { oem: { name: sortOrder } },
      'dealership': { dealership: { name: sortOrder } },
      'createdAt': { createdAt: sortOrder },
      'updatedAt': { updatedAt: sortOrder },
      'submittedAt': { submittedAt: sortOrder },
      'status': { status: sortOrder },
      'amount': { amount: sortOrder },
      'r0Number': { r0Number: sortOrder },
      'r0Type': { r0Type: sortOrder },
      'model': { model: sortOrder },
      'year': { year: sortOrder },
      'vin': { vin: sortOrder },
    };

    // Validate and get orderBy - default to createdAt if invalid
    const validSortBy = sortFieldMap.hasOwnProperty(sortBy) ? sortBy : 'createdAt';
    const orderBy = sortFieldMap[validSortBy];

    // Build the where clause properly
    const where: Prisma.ClaimWhereInput = {};

    // Handle dealership filtering based on role and permissions
    if (isAdmin && filters.dealershipId) {
      // Admin users can filter by specific dealership
      where.dealershipId = filters.dealershipId;
    } else if (!isAdmin && user.dealershipId) {
      // Non-admin users see only their dealership
      where.dealershipId = user.dealershipId;
    }

    // Add filters only if they are defined
    if (filters.status) where.status = filters.status;

    if (filters.updatedAt) where.updatedAt = filters.updatedAt;

    if (filters.submittedAt) where.submittedAt = filters.submittedAt;

    if (filters.oemId) where.oemId = filters.oemId;

    if (filters.model) where.model = filters.model;

    if (filters.r0Type) where.r0Type = filters.r0Type;

    if (filters.amount !== undefined) where.amount = filters.amount;

    if (filters.r0Number) {
      where.r0Number = { contains: filters.r0Number, mode: 'insensitive' };
    }

    // Filter out archived claims unless includeArchived is true AND user is admin
    if (!filters.includeArchived || !isAdmin) {
      where.isArchived = false;
    }

    // First, let's check if there are any dealerships for this organization
    const dealerships = await this.prisma.dealership.findMany({
      where: {
        ...(user.dealershipId ? { id: user.dealershipId } : {}),
      },
      select: {
        id: true,
        name: true,
      },
    });

    this.logger.debug(
      `Found ${dealerships.length} dealerships for dealership: ${user.dealershipId}`,
    );

    const [total, data] = await Promise.all([
      this.prisma.claim.count({ where }),
      this.prisma.claim.findMany({
        where,
        skip,
        take: validatedLimit,
        orderBy,
        include: {
          user: true,
          dealership: {
            select: {
              id: true,
              name: true,
            },
          },
          oem: true,
          rejectionRisks: {
            orderBy: {
              detectedAt: 'desc',
            },
          },
        },
      }),
    ]);

    this.logger.debug(
      `Found ${total} claims for dealership: ${user.dealershipId}`,
    );

    return {
      data,
      total,
      page: validatedPage,
      limit: validatedLimit,
    };
  }

  public async findOne(id: string, user: CurrentUserData): Promise<Claim> {
    this.logger.debug(`Finding claim with id: ${id}`);

    // Allow SUPER_ADMIN and STAFF_ADMIN to see all claims
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (!isAdmin && !user.dealershipId) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    const claim = await this.prisma.claim.findUnique({
      where: {
        id,
      },
      include: {
        user: true,
        dealership: true,
        oem: true,
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    if (!claim) {
      this.logger.debug(`Claim ${id} not found`);

      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    return claim;
  }

  public async update(
    id: string,
    updateClaimDto: UpdateClaimDto,
    user: CurrentUserData,
  ): Promise<Claim> {
    this.logger.debug(`Updating claim with id: ${id}`);

    const claim = await this.findOne(id, user);

    if (!claim) {
      this.logger.debug(`Claim ${id} not found or access denied`);

      throw new ForbiddenException('Claim not found or access denied');
    }

    const data: Prisma.ClaimUpdateInput = {
      ...updateClaimDto,
      ...(updateClaimDto.amount && {
        amount: Number(updateClaimDto.amount),
      }),
    };

    const updatedClaim = await this.prisma.claim.update({
      where: {
        id,
      },
      data,
      include: {
        user: true,
        dealership: true,
        oem: true,
      },
    });

    this.logger.debug(`Successfully updated claim ${id}`);

    return updatedClaim;
  }

  public async remove(id: string, user: CurrentUserData): Promise<void> {
    this.logger.debug(`Removing claim with id: ${id}`);

    const claim = await this.findOne(id, user);

    if (!claim) {
      this.logger.debug(`Claim ${id} not found or access denied`);

      throw new ForbiddenException('Claim not found or access denied');
    }

    await this.prisma.claim.delete({
      where: { id },
    });

    this.logger.debug(`Successfully removed claim ${id}`);
  }

  public async syncIndividualClaim(
    id: string,
    user: CurrentUserData,
  ): Promise<{ message: string; hasChanges: boolean; changesSummary?: string }> {
    this.logger.debug(`Syncing individual claim ${id} for user: ${user.id}`);

    // Find the claim and validate permissions
    const claim = await this.findOne(id, user);

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    // Validate claim status - only PENDING or REJECTION_RISK claims can be synced
    if (!['PENDING', 'REJECTION_RISK'].includes(claim.status)) {
      throw new BadRequestException(
        `Claim cannot be synced. Only claims with PENDING or REJECTION_RISK status can be synced. Current status: ${claim.status}`,
      );
    }

    // Validate user permissions - only dealership users can sync
    if (
      user.role.name !== RoleName.DEALERSHIP_OWNER &&
      user.role.name !== RoleName.DEALERSHIP_STAFF_USER
    ) {
      throw new ForbiddenException(
        'Only dealership owners and staff can sync claims',
      );
    }

    try {
      // Use the claims processor to sync the individual claim
      const syncResult = await this.claimsProcessor.syncSingleClaim(claim);

      this.logger.log(
        `Individual claim sync completed for ${id}. Changes detected: ${syncResult.hasChanges}`,
      );

      return {
        message: syncResult.hasChanges
          ? 'Claim synced successfully with updates from Motive Retail'
          : 'Claim synced successfully - no changes detected',
        hasChanges: syncResult.hasChanges,
        changesSummary: syncResult.changesSummary,
      };
    } catch (error) {
      this.logger.error(
        `Error syncing individual claim ${id}:`,
        error.message || error,
      );

      throw new BadRequestException(
        `Failed to sync claim with Motive Retail: ${error.message || 'Unknown error'}`,
      );
    }
  }

  /**
   * Queue jobs for all active dealerships with comprehensive tracking
   */
  public async queueClaimsProcessing(): Promise<ProcessJobResponseDto> {
    const startTime = Date.now();
    const batchId = uuidv4();
    const createdAt = new Date();

    this.logger.log(`🚀 Queuing claims processing jobs with batch ID: ${batchId}`);

    try {
      this.logger.log('📋 Fetching active dealerships...');

      const activeDealerships = await this.getActiveDealerships();

      this.logger.log(
        `✅ Found ${activeDealerships.length} active dealerships to queue`,
      );

      // Add detailed logging for each dealership
      if (activeDealerships.length > 0) {
        activeDealerships.forEach((dealership, index) => {
          this.logger.log(
            `  ${index + 1}. Dealership: ${dealership.name} (ID: ${dealership.id}, ExternalId: ${dealership.externalId})`,
          );
        });
      }

      if (activeDealerships.length === 0) {
        this.logger.warn(
          '⚠️  No active dealerships found. Processing skipped.',
        );

        // Return empty response for no dealerships
        return {
          success: true,
          message: 'No active dealerships found for processing',
          jobIds: [],
          totalJobs: 0,
          estimatedCompletionTime: null,
          metadata: {
            batchId,
            reason: 'no_active_dealerships',
          },
          createdAt,
        };
      }

      // Generate date chunks for parallel processing (last 60 days)
      const endDate = new Date();
      const totalStartDate = subDays(endDate, 60);
      const maxDaysPerChunk = 7;

      const dateChunks = this.generateDateChunks(
        totalStartDate,
        endDate,
        maxDaysPerChunk,
      );

      this.logger.log(
        `📅 Generated ${dateChunks.length} date chunks for parallel processing (${maxDaysPerChunk}-day chunks)`,
      );

      // Queue individual jobs for each dealership + date chunk combination
      const queuePromises: Promise<any>[] = [];
      const jobIds: string[] = [];

      for (const dealership of activeDealerships) {
        this.logger.log(
          `📤 Queueing ${dateChunks.length} jobs for dealership: ${dealership.name}`,
        );

        for (const dateChunk of dateChunks) {
          const startDateStr = format(dateChunk.startDate, 'yyyy-MM-dd');
          const endDateStr = format(dateChunk.endDate, 'yyyy-MM-dd');

          const jobData: DealershipDateRangeJobData = {
            dealership,
            startDate: startDateStr,
            endDate: endDateStr,
            batchId,
            priority: 5, // Default priority
          };

          const queuePromise = this.claimsQueue
            .add('process-dealership-claims', jobData, {
              removeOnComplete: 10,
              removeOnFail: 5,
              attempts: 3,
              backoff: {
                type: 'exponential',
                delay: 5000,
              },
              priority: 5,
            })
            .then((job) => {
              const jobId = `job_${job.id}`;

              jobIds.push(jobId);

              // Store job metadata
              const jobMetadata: JobMetadata = {
                id: jobId,
                batchId,
                dealershipId: dealership.id,
                status: JobStatus.WAITING,
                progress: 0,
                createdAt,
                updatedAt: createdAt,
                jobType: 'process-dealership-claims',
                priority: 5,
                metadata: {
                  dealershipName: dealership.name,
                  dealershipExternalId: dealership.externalId,
                  startDate: startDateStr,
                  endDate: endDateStr,
                  bullJobId: job.id,
                },
              };

              this.jobMetadataStore.set(jobId, jobMetadata);

              this.logger.debug(
                `✅ Job queued: ${jobId} (Bull ID: ${job.id}) for dealership: ${dealership.name}`,
              );

              return job;
            });

          queuePromises.push(queuePromise);
        }
      }

      const totalJobs = activeDealerships.length * dateChunks.length;

      this.logger.log(
        `🚀 Queueing ${totalJobs} parallel jobs (${activeDealerships.length} dealerships × ${dateChunks.length} date chunks)`,
      );

      await Promise.all(queuePromises);

      // Calculate estimated completion time (rough estimate: 2 minutes per job)
      const estimatedMinutes = Math.ceil(totalJobs * 2);
      const estimatedCompletionTime = new Date(createdAt.getTime() + estimatedMinutes * 60 * 1000);

      // Store batch metadata
      const batchMetadata: BatchMetadata = {
        batchId,
        jobIds: [...jobIds],
        totalJobs,
        createdAt,
        estimatedCompletionTime,
        metadata: {
          dealershipsProcessed: activeDealerships.length,
          dateChunks: dateChunks.length,
          startDate: format(totalStartDate, 'yyyy-MM-dd'),
          endDate: format(endDate, 'yyyy-MM-dd'),
          maxDaysPerChunk,
        },
      };

      this.batchMetadataStore.set(batchId, batchMetadata);

      const endTime = Date.now();
      const duration = endTime - startTime;

      this.logger.log(
        `✅ Successfully queued ${totalJobs} parallel processing jobs in ${duration}ms. Batch ID: ${batchId}`,
      );

      return {
        success: true,
        message: `Successfully queued ${totalJobs} claims processing jobs`,
        jobIds,
        totalJobs,
        estimatedCompletionTime,
        metadata: {
          batchId,
          dealershipsProcessed: activeDealerships.length,
          dateChunks: dateChunks.length,
          processingDuration: duration,
        },
        createdAt,
      };

    } catch (error) {
      this.logger.error('💥 Fatal error during job queuing:', error);

      // Return error response
      return {
        success: false,
        message: `Failed to queue claims processing jobs: ${error.message || 'Unknown error'}`,
        jobIds: [],
        totalJobs: 0,
        estimatedCompletionTime: null,
        metadata: {
          batchId,
          error: error.message || 'Unknown error',
          errorStack: error.stack,
        },
        createdAt,
      };
    }
  }

  /**
   * Get status of all jobs in a batch
   */
  public async getJobsStatus(batchId: string): Promise<JobsStatusResponseDto> {
    this.logger.debug(`Getting status for batch: ${batchId}`);

    const batchMetadata = this.batchMetadataStore.get(batchId);

    if (!batchMetadata) {
      throw new NotFoundException(`Batch with ID ${batchId} not found`);
    }

    const jobs: JobStatusDto[] = [];
    const notFound: string[] = [];

    // Get Bull queue information for real-time status
    const waitingJobs = await this.claimsQueue.getWaiting();
    const activeJobs = await this.claimsQueue.getActive();
    const completedJobs = await this.claimsQueue.getCompleted();
    const failedJobs = await this.claimsQueue.getFailed();

    // Create maps for quick lookup by Bull job ID
    const bullJobStatusMap = new Map<string, { status: JobStatus; progress: number; errorMessage?: string }>();

    // Map Bull jobs to our job status
    waitingJobs.forEach(job => {
      bullJobStatusMap.set(job.id.toString(), { status: JobStatus.WAITING, progress: 0 });
    });

    activeJobs.forEach(job => {
      const progress = job.progress() as number || 0;

      bullJobStatusMap.set(job.id.toString(), { status: JobStatus.ACTIVE, progress });
    });

    completedJobs.forEach(job => {
      bullJobStatusMap.set(job.id.toString(), { status: JobStatus.COMPLETED, progress: 100 });
    });

    failedJobs.forEach(job => {
      const errorMessage = job.failedReason || 'Job failed with unknown reason';

      bullJobStatusMap.set(job.id.toString(), {
        status: JobStatus.FAILED,
        progress: 0,
        errorMessage
      });
    });

    // Process each job in the batch
    for (const jobId of batchMetadata.jobIds) {
      const jobMetadata = this.jobMetadataStore.get(jobId);

      if (!jobMetadata) {
        notFound.push(jobId);

        continue;
      }

      // Get real-time status from Bull queue
      const bullJobId = jobMetadata.metadata?.bullJobId as string;
      const bullStatus = bullJobStatusMap.get(bullJobId?.toString());

      // Update job metadata with real-time status
      if (bullStatus) {
        jobMetadata.status = bullStatus.status;

        jobMetadata.progress = bullStatus.progress;

        jobMetadata.updatedAt = new Date();

        if (bullStatus.errorMessage) {
          jobMetadata.errorMessage = bullStatus.errorMessage;
        }

        if (bullStatus.status === JobStatus.COMPLETED) {
          jobMetadata.completedAt = new Date();
        }

        // Update stored metadata
        this.jobMetadataStore.set(jobId, jobMetadata);
      }

      const jobStatus: JobStatusDto = {
        id: jobMetadata.id,
        status: jobMetadata.status,
        progress: jobMetadata.progress,
        errorMessage: jobMetadata.errorMessage || null,
        metadata: jobMetadata.metadata || null,
        createdAt: jobMetadata.createdAt,
        updatedAt: jobMetadata.updatedAt,
        completedAt: jobMetadata.completedAt || null,
        jobType: jobMetadata.jobType,
        priority: jobMetadata.priority,
      };

      jobs.push(jobStatus);
    }

    // Calculate summary statistics
    const summary = this.calculateJobsSummary(jobs);

    // Calculate estimated completion time
    const estimatedCompletionTime = this.calculateEstimatedCompletionTime(jobs, batchMetadata);

    // Calculate aggregated metadata
    const aggregatedMetadata = {
      batchId,
      ...batchMetadata.metadata,
      averageProcessingTime: this.calculateAverageProcessingTime(jobs),
      successRate: jobs.length > 0 ? summary.completed / jobs.length : 0,
      activeJobsCount: summary.active,
      remainingJobs: summary.waiting + summary.active,
    };

    return {
      summary,
      jobs,
      estimatedCompletionTime,
      metadata: aggregatedMetadata,
      retrievedAt: new Date(),
      notFound: notFound.length > 0 ? notFound : undefined,
    };
  }

  /**
   * Get status of multiple specific jobs by their IDs
   */
  public async getMultipleJobsStatus(
    jobIds: string[],
    includeDetails: boolean = true,
  ): Promise<JobsStatusResponseDto> {
    this.logger.debug(`Getting status for ${jobIds.length} jobs. Include details: ${includeDetails}`);

    if (jobIds.length === 0) {
      throw new BadRequestException('At least one job ID must be provided');
    }

    const jobs: JobStatusDto[] = [];
    const notFound: string[] = [];

    // Get Bull queue information for real-time status if includeDetails is true
    const bullJobStatusMap = new Map<string, { status: JobStatus; progress: number; errorMessage?: string }>();

    if (includeDetails) {
      const waitingJobs = await this.claimsQueue.getWaiting();
      const activeJobs = await this.claimsQueue.getActive();
      const completedJobs = await this.claimsQueue.getCompleted();
      const failedJobs = await this.claimsQueue.getFailed();

      // Map Bull jobs to our job status
      waitingJobs.forEach(job => {
        bullJobStatusMap.set(job.id.toString(), { status: JobStatus.WAITING, progress: 0 });
      });

      activeJobs.forEach(job => {
        const progress = job.progress() as number || 0;

        bullJobStatusMap.set(job.id.toString(), { status: JobStatus.ACTIVE, progress });
      });

      completedJobs.forEach(job => {
        bullJobStatusMap.set(job.id.toString(), { status: JobStatus.COMPLETED, progress: 100 });
      });

      failedJobs.forEach(job => {
        const errorMessage = job.failedReason || 'Job failed with unknown reason';

        bullJobStatusMap.set(job.id.toString(), {
          status: JobStatus.FAILED,
          progress: 0,
          errorMessage
        });
      });
    }

    // Process each requested job
    for (const jobId of jobIds) {
      const jobMetadata = this.jobMetadataStore.get(jobId);

      if (!jobMetadata) {
        notFound.push(jobId);

        continue;
      }

      // Update with real-time status if details are requested
      if (includeDetails) {
        const bullJobId = jobMetadata.metadata?.bullJobId as string;
        const bullStatus = bullJobStatusMap.get(bullJobId?.toString());

        if (bullStatus) {
          jobMetadata.status = bullStatus.status;

          jobMetadata.progress = bullStatus.progress;

          jobMetadata.updatedAt = new Date();

          if (bullStatus.errorMessage) {
            jobMetadata.errorMessage = bullStatus.errorMessage;
          }

          if (bullStatus.status === JobStatus.COMPLETED) {
            jobMetadata.completedAt = new Date();
          }

          // Update stored metadata
          this.jobMetadataStore.set(jobId, jobMetadata);
        }
      }

      const jobStatus: JobStatusDto = {
        id: jobMetadata.id,
        status: jobMetadata.status,
        progress: jobMetadata.progress,
        errorMessage: jobMetadata.errorMessage || null,
        metadata: includeDetails ? jobMetadata.metadata || null : null,
        createdAt: jobMetadata.createdAt,
        updatedAt: jobMetadata.updatedAt,
        completedAt: jobMetadata.completedAt || null,
        jobType: jobMetadata.jobType,
        priority: jobMetadata.priority,
      };

      jobs.push(jobStatus);
    }

    // Calculate summary statistics
    const summary = this.calculateJobsSummary(jobs);

    // Calculate estimated completion time for active/waiting jobs
    const estimatedCompletionTime = this.calculateEstimatedCompletionTimeForJobs(jobs);

    // Calculate aggregated metadata
    const aggregatedMetadata = {
      requestedJobs: jobIds.length,
      foundJobs: jobs.length,
      notFoundJobs: notFound.length,
      includeDetails,
      averageProcessingTime: includeDetails ? this.calculateAverageProcessingTime(jobs) : null,
      successRate: jobs.length > 0 ? summary.completed / jobs.length : 0,
      batchIds: [...new Set(jobs.map(job => job.metadata?.batchId).filter(Boolean))], // Unique batch IDs
    };

    return {
      summary,
      jobs,
      estimatedCompletionTime,
      metadata: aggregatedMetadata,
      retrievedAt: new Date(),
      notFound: notFound.length > 0 ? notFound : undefined,
    };
  }

  // ========================================
  // SECURE ATTACHMENT MANAGEMENT METHODS
  // ========================================

  public async uploadSecureAttachment(
    claimId: string,
    file: Express.Multer.File,
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Uploading secure attachment for dealership ${dealershipId}, claim ${claimId} by user ${user.id}`);

    // Verify dealership and claim access with security validation
    await this.validateSecureClaimAccess(dealershipId, claimId, user);

    // Upload file to secure storage with dealership isolation
    const uploadResult = await this.storageService.uploadFile(file, {
      folder: `dealerships/${dealershipId}/claims/${claimId}/attachments`,
      generateUniqueKey: true,
    });

    // Create attachment object with dealership context
    const attachment = this.createSecureAttachmentObject(uploadResult, createAttachmentDto, user, dealershipId);

    // Update claim with new attachment
    await this.addAttachmentToClaim(claimId, attachment);

    this.logger.debug(`Successfully uploaded secure attachment ${attachment.id} for dealership ${dealershipId}, claim ${claimId}`);

    return attachment;
  }

  public async uploadSecureMultipleAttachments(
    claimId: string,
    files: Express.Multer.File[],
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Uploading ${files.length} secure attachments for dealership ${dealershipId}, claim ${claimId} by user ${user.id}`);

    // Verify dealership and claim access with security validation
    await this.validateSecureClaimAccess(dealershipId, claimId, user);

    // Upload all files to secure storage
    const uploadPromises = files.map((file) =>
      this.storageService.uploadFile(file, {
        folder: `dealerships/${dealershipId}/claims/${claimId}/attachments`,
        generateUniqueKey: true,
      }),
    );

    const uploadResults = await Promise.all(uploadPromises);

    // Create attachment objects with dealership context
    const attachments = uploadResults.map((uploadResult) =>
      this.createSecureAttachmentObject(uploadResult, createAttachmentDto, user, dealershipId),
    );

    // Update claim with new attachments
    await this.addAttachmentsToClaim(claimId, attachments);

    this.logger.debug(`Successfully uploaded ${attachments.length} secure attachments for dealership ${dealershipId}, claim ${claimId}`);

    return attachments;
  }

  public async getSecureAttachments(claimId: string, user: CurrentUserData): Promise<ClaimAttachmentDto[]> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Getting secure attachments for dealership ${dealershipId}, claim ${claimId} by user ${user.id}`);

    const claim = await this.validateSecureClaimAccess(dealershipId, claimId, user);

    // Parse attachments from JSON field
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    // Filter attachments to only include those belonging to this dealership
    const secureAttachments = attachments.filter((att: any) =>
      att.dealershipId === dealershipId ||
      this.isAdminUser(user) // Admin users can see all attachments
    );

    this.logger.debug(`Found ${secureAttachments.length} secure attachments for dealership ${dealershipId}, claim ${claimId}`);

    return secureAttachments;
  }

  public async getSecureFileUrl(
    claimId: string,
    attachmentId: string,
    user: CurrentUserData,
  ): Promise<{ url: string; expiresAt: Date }> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Getting secure file URL for dealership ${dealershipId}, claim ${claimId}, attachment ${attachmentId} by user ${user.id}`);

    const claim = await this.validateSecureClaimAccess(dealershipId, claimId, user);
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    const attachment = attachments.find((att: any) => att.id === attachmentId);

    if (!attachment) {
      throw new NotFoundException(`Attachment with ID ${attachmentId} not found`);
    }

    // Validate dealership access to this specific attachment
    if (attachment.dealershipId !== dealershipId && !this.isAdminUser(user)) {
      throw new ForbiddenException('Access denied to this attachment');
    }

    // Generate secure signed URL with 1-hour expiry
    const expiresIn = 3600; // 1 hour
    const url = await this.storageService.getFileUrl(attachment.fileKey, expiresIn);
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    this.logger.debug(`Generated secure file URL for attachment ${attachmentId}, expires at ${expiresAt}`);

    return { url, expiresAt };
  }

  public async updateSecureAttachment(
    claimId: string,
    attachmentId: string,
    updateAttachmentDto: UpdateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Updating secure attachment ${attachmentId} for dealership ${dealershipId}, claim ${claimId} by user ${user.id}`);

    const claim = await this.validateSecureClaimAccess(dealershipId, claimId, user);
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    const attachmentIndex = attachments.findIndex((att: any) => att.id === attachmentId);

    if (attachmentIndex === -1) {
      throw new NotFoundException(`Attachment with ID ${attachmentId} not found`);
    }

    const attachment = attachments[attachmentIndex];

    // Validate dealership access to this specific attachment
    if (attachment.dealershipId !== dealershipId && !this.isAdminUser(user)) {
      throw new ForbiddenException('Access denied to this attachment');
    }

    // Update attachment metadata
    attachments[attachmentIndex] = {
      ...attachment,
      displayName: updateAttachmentDto.displayName,
    };

    // Save updated attachments
    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: attachments },
    });

    this.logger.debug(`Successfully updated secure attachment ${attachmentId} for dealership ${dealershipId}, claim ${claimId}`);

    return attachments[attachmentIndex];
  }

  public async deleteSecureAttachment(
    claimId: string,
    attachmentId: string,
    user: CurrentUserData,
  ): Promise<void> {
    // Get dealership from user context
    const dealershipId = this.getDealershipFromUser(user);

    this.logger.debug(`Deleting secure attachment ${attachmentId} for dealership ${dealershipId}, claim ${claimId} by user ${user.id}`);

    const claim = await this.validateSecureClaimAccess(dealershipId, claimId, user);
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    const attachmentIndex = attachments.findIndex((att: any) => att.id === attachmentId);

    if (attachmentIndex === -1) {
      throw new NotFoundException(`Attachment with ID ${attachmentId} not found`);
    }

    const attachment = attachments[attachmentIndex];

    // Validate dealership access to this specific attachment
    if (attachment.dealershipId !== dealershipId && !this.isAdminUser(user)) {
      throw new ForbiddenException('Access denied to this attachment');
    }

    // Delete file from storage
    try {
      await this.storageService.deleteFile(attachment.fileKey);
    } catch (error) {
      this.logger.warn(`Failed to delete file from storage: ${error.message}`);
    }

    // Remove attachment from array
    attachments.splice(attachmentIndex, 1);

    // Save updated attachments
    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: attachments },
    });

    this.logger.debug(`Successfully deleted secure attachment ${attachmentId} for dealership ${dealershipId}, claim ${claimId}`);
  }

  // ========================================
  // LEGACY ATTACHMENT MANAGEMENT METHODS (DEPRECATED)
  // ========================================

  public async uploadAttachment(
    claimId: string,
    file: Express.Multer.File,
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    this.logger.debug(`Uploading attachment for claim ${claimId} by user ${user.id}`);

    // Verify claim exists and user has access
    await this.validateClaimAccess(claimId, user);

    // Upload file to storage
    const uploadResult = await this.storageService.uploadFile(file, {
      folder: createAttachmentDto.folder || `claims/${claimId}/attachments`,
      generateUniqueKey: true,
    });

    // Create attachment object
    const attachment = this.createAttachmentObject(uploadResult, createAttachmentDto, user);

    // Update claim with new attachment
    await this.addAttachmentToClaim(claimId, attachment);

    this.logger.debug(`Successfully uploaded attachment ${attachment.id} for claim ${claimId}`);

    return attachment;
  }

  public async uploadMultipleAttachments(
    claimId: string,
    files: Express.Multer.File[],
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto[]> {
    this.logger.debug(`Uploading ${files.length} attachments for claim ${claimId} by user ${user.id}`);

    // Verify claim exists and user has access
    await this.validateClaimAccess(claimId, user);

    // Upload all files
    const uploadPromises = files.map((file) =>
      this.storageService.uploadFile(file, {
        folder: createAttachmentDto.folder || `claims/${claimId}/attachments`,
        generateUniqueKey: true,
      }),
    );

    const uploadResults = await Promise.all(uploadPromises);

    // Create attachment objects
    const attachments = uploadResults.map((uploadResult) =>
      this.createAttachmentObject(uploadResult, createAttachmentDto, user),
    );

    // Update claim with new attachments
    await this.addAttachmentsToClaim(claimId, attachments);

    this.logger.debug(`Successfully uploaded ${attachments.length} attachments for claim ${claimId}`);

    return attachments;
  }

  public async getAttachments(claimId: string, user: CurrentUserData): Promise<ClaimAttachmentDto[]> {
    this.logger.debug(`Getting attachments for claim ${claimId} by user ${user.id}`);

    const claim = await this.validateClaimAccess(claimId, user);

    // Parse attachments from JSON field
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    this.logger.debug(`Found ${attachments.length} attachments for claim ${claimId}`);

    return attachments;
  }

  public async updateAttachment(
    claimId: string,
    attachmentId: string,
    updateAttachmentDto: UpdateAttachmentDto,
    user: CurrentUserData,
  ): Promise<ClaimAttachmentDto> {
    this.logger.debug(`Updating attachment ${attachmentId} for claim ${claimId} by user ${user.id}`);

    const claim = await this.validateClaimAccess(claimId, user);
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    const attachmentIndex = attachments.findIndex((att: any) => att.id === attachmentId);

    if (attachmentIndex === -1) {
      throw new NotFoundException(`Attachment with ID ${attachmentId} not found`);
    }

    // Update attachment metadata
    attachments[attachmentIndex] = {
      ...attachments[attachmentIndex],
      displayName: updateAttachmentDto.displayName,
    };

    // Save updated attachments
    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: attachments },
    });

    this.logger.debug(`Successfully updated attachment ${attachmentId} for claim ${claimId}`);

    return attachments[attachmentIndex];
  }

  public async deleteAttachment(
    claimId: string,
    attachmentId: string,
    user: CurrentUserData,
  ): Promise<void> {
    this.logger.debug(`Deleting attachment ${attachmentId} for claim ${claimId} by user ${user.id}`);

    const claim = await this.validateClaimAccess(claimId, user);
    const attachments = Array.isArray(claim.attachments) ? claim.attachments : [];

    const attachmentIndex = attachments.findIndex((att: any) => att.id === attachmentId);

    if (attachmentIndex === -1) {
      throw new NotFoundException(`Attachment with ID ${attachmentId} not found`);
    }

    const attachment = attachments[attachmentIndex];

    // Delete file from storage
    try {
      await this.storageService.deleteFile(attachment.fileKey);
    } catch (error) {
      this.logger.warn(`Failed to delete file from storage: ${error.message}`);
    }

    // Remove attachment from array
    attachments.splice(attachmentIndex, 1);

    // Save updated attachments
    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: attachments },
    });

    this.logger.debug(`Successfully deleted attachment ${attachmentId} for claim ${claimId}`);
  }

  // ========================================
  // JOB TRACKING HELPER METHODS
  // ========================================

  /**
   * Calculate summary statistics for a collection of jobs
   */
  private calculateJobsSummary(jobs: JobStatusDto[]): { total: number; waiting: number; active: number; completed: number; failed: number; stalled: number; overallProgress: number } {
    const summary = {
      total: jobs.length,
      waiting: 0,
      active: 0,
      completed: 0,
      failed: 0,
      stalled: 0,
      overallProgress: 0,
    };

    if (jobs.length === 0) {
      return summary;
    }

    let totalProgress = 0;

    jobs.forEach(job => {
      switch (job.status) {
        case JobStatus.WAITING:
          summary.waiting++;

          break;

        case JobStatus.ACTIVE:
          summary.active++;

          break;

        case JobStatus.COMPLETED:
          summary.completed++;

          break;

        case JobStatus.FAILED:
          summary.failed++;

          break;

        case JobStatus.STALLED:
          summary.stalled++;

          break;
      }

      totalProgress += job.progress;
    });

    summary.overallProgress = Math.round(totalProgress / jobs.length);

    return summary;
  }

  /**
   * Calculate estimated completion time for batch jobs
   */
  private calculateEstimatedCompletionTime(jobs: JobStatusDto[], batchMetadata: BatchMetadata): Date | null {
    const activeAndWaitingJobs = jobs.filter(job =>
      job.status === JobStatus.WAITING || job.status === JobStatus.ACTIVE
    );

    if (activeAndWaitingJobs.length === 0) {
      return null; // All jobs are completed or failed
    }

    // Base estimate: 2 minutes per job (can be refined based on historical data)
    const estimatedMinutesPerJob = 2;
    const estimatedMinutes = activeAndWaitingJobs.length * estimatedMinutesPerJob;

    return new Date(Date.now() + estimatedMinutes * 60 * 1000);
  }

  /**
   * Calculate estimated completion time for specific jobs
   */
  private calculateEstimatedCompletionTimeForJobs(jobs: JobStatusDto[]): Date | null {
    const activeAndWaitingJobs = jobs.filter(job =>
      job.status === JobStatus.WAITING || job.status === JobStatus.ACTIVE
    );

    if (activeAndWaitingJobs.length === 0) {
      return null; // All jobs are completed or failed
    }

    // For active jobs, estimate based on current progress
    let totalEstimatedMinutes = 0;

    activeAndWaitingJobs.forEach(job => {
      if (job.status === JobStatus.ACTIVE) {
        // Estimate remaining time based on progress
        const remainingProgress = 100 - job.progress;
        const estimatedRemaining = (remainingProgress / 100) * 2; // 2 minutes base time

        totalEstimatedMinutes += estimatedRemaining;
      } else if (job.status === JobStatus.WAITING) {
        // Full estimated time for waiting jobs
        totalEstimatedMinutes += 2;
      }
    });

    return new Date(Date.now() + totalEstimatedMinutes * 60 * 1000);
  }

  /**
   * Calculate average processing time for completed jobs
   */
  private calculateAverageProcessingTime(jobs: JobStatusDto[]): number | null {
    const completedJobs = jobs.filter(job =>
      job.status === JobStatus.COMPLETED && job.completedAt && job.createdAt
    );

    if (completedJobs.length === 0) {
      return null;
    }

    let totalProcessingTime = 0;

    completedJobs.forEach(job => {
      if (job.completedAt && job.createdAt) {
        const processingTime = job.completedAt.getTime() - job.createdAt.getTime();

        totalProcessingTime += processingTime;
      }
    });

    return Math.round(totalProcessingTime / completedJobs.length / 1000); // Return in seconds
  }

  /**
   * Update job progress and status
   */
  public updateJobProgress(jobId: string, progress: number, status?: JobStatus, errorMessage?: string): void {
    const jobMetadata = this.jobMetadataStore.get(jobId);

    if (!jobMetadata) {
      this.logger.warn(`Attempted to update non-existent job: ${jobId}`);

      return;
    }

    jobMetadata.progress = Math.max(0, Math.min(100, progress)); // Clamp between 0-100

    jobMetadata.updatedAt = new Date();

    if (status) {
      jobMetadata.status = status;
    }

    if (errorMessage) {
      jobMetadata.errorMessage = errorMessage;
    }

    if (status === JobStatus.COMPLETED) {
      jobMetadata.completedAt = new Date();

      jobMetadata.progress = 100;
    }

    this.jobMetadataStore.set(jobId, jobMetadata);

    this.logger.debug(`Updated job ${jobId}: progress=${progress}%, status=${status || jobMetadata.status}`);
  }

  /**
   * Job completion callback handler
   */
  public onJobCompleted(bullJobId: string, result: any): void {
    // Find our job ID by Bull job ID
    const jobEntry = Array.from(this.jobMetadataStore.entries()).find(
      ([, metadata]) => metadata.metadata?.bullJobId === bullJobId
    );

    if (jobEntry) {
      const [jobId, jobMetadata] = jobEntry;

      jobMetadata.status = JobStatus.COMPLETED;

      jobMetadata.progress = 100;

      jobMetadata.completedAt = new Date();

      jobMetadata.updatedAt = new Date();

      this.jobMetadataStore.set(jobId, jobMetadata);

      this.logger.log(`Job completed: ${jobId} (Bull ID: ${bullJobId})`);
    }
  }

  /**
   * Job failure callback handler
   */
  public onJobFailed(bullJobId: string, error: Error): void {
    // Find our job ID by Bull job ID
    const jobEntry = Array.from(this.jobMetadataStore.entries()).find(
      ([, metadata]) => metadata.metadata?.bullJobId === bullJobId
    );

    if (jobEntry) {
      const [jobId, jobMetadata] = jobEntry;

      jobMetadata.status = JobStatus.FAILED;

      jobMetadata.progress = 0;

      jobMetadata.errorMessage = error.message || 'Job failed with unknown error';

      jobMetadata.updatedAt = new Date();

      this.jobMetadataStore.set(jobId, jobMetadata);

      this.logger.error(`Job failed: ${jobId} (Bull ID: ${bullJobId}) - ${error.message}`);
    }
  }

  /**
   * Job progress callback handler
   */
  public onJobProgress(bullJobId: string, progress: number): void {
    // Find our job ID by Bull job ID
    const jobEntry = Array.from(this.jobMetadataStore.entries()).find(
      ([, metadata]) => metadata.metadata?.bullJobId === bullJobId
    );

    if (jobEntry) {
      const [jobId, jobMetadata] = jobEntry;

      jobMetadata.progress = Math.max(0, Math.min(100, progress));

      jobMetadata.updatedAt = new Date();

      this.jobMetadataStore.set(jobId, jobMetadata);

      this.logger.debug(`Job progress updated: ${jobId} (Bull ID: ${bullJobId}) - ${progress}%`);
    }
  }

  /**
   * Job started callback handler
   */
  public onJobStarted(bullJobId: string): void {
    // Find our job ID by Bull job ID
    const jobEntry = Array.from(this.jobMetadataStore.entries()).find(
      ([, metadata]) => metadata.metadata?.bullJobId === bullJobId
    );

    if (jobEntry) {
      const [jobId, jobMetadata] = jobEntry;

      jobMetadata.status = JobStatus.ACTIVE;

      jobMetadata.updatedAt = new Date();

      this.jobMetadataStore.set(jobId, jobMetadata);

      this.logger.debug(`Job started: ${jobId} (Bull ID: ${bullJobId})`);
    }
  }

  // ========================================
  // PRIVATE HELPER METHODS
  // ========================================

  private getDealershipFromUser(user: CurrentUserData): string {
    // For admin users, they might be accessing claims across dealerships
    // In this case, we need a mechanism to determine the target dealership
    // For now, admin users will use the user's dealershipId if available
    // or throw an error for proper dealership selection
    if (this.isAdminUser(user)) {
      // Admin users should have dealership context or use dealership-specific endpoints
      if (!user.dealershipId) {
        throw new BadRequestException('Admin users must specify dealership context for secure operations');
      }

      return user.dealershipId;
    }

    // Regular dealership users use their own dealership
    if (!user.dealershipId) {
      throw new UnauthorizedException('User is not associated with a dealership');
    }

    return user.dealershipId;
  }

  private async validateSecureClaimAccess(dealershipId: string, claimId: string, user: CurrentUserData): Promise<any> {
    // Validate dealership access first
    await this.validateDealershipAccess(dealershipId, user);

    // Get claim with dealership validation
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      select: {
        id: true,
        dealershipId: true,
        attachments: true,
      },
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    // Ensure claim belongs to the specified dealership
    if (claim.dealershipId !== dealershipId) {
      throw new ForbiddenException('Claim does not belong to the specified dealership');
    }

    // Additional dealership access validation for non-admin users
    if (!this.isAdminUser(user) && claim.dealershipId !== user.dealershipId) {
      throw new ForbiddenException('Access denied to this dealership\'s claims');
    }

    return claim;
  }

  private async validateDealershipAccess(dealershipId: string, user: CurrentUserData): Promise<void> {
    // Admin users can access any dealership
    if (this.isAdminUser(user)) {
      return;
    }

    // Regular dealership users can only access their own dealership
    if (user.dealershipId !== dealershipId) {
      throw new ForbiddenException('Access denied to this dealership');
    }

    // Verify dealership exists and is accessible
    const dealership = await this.prisma.dealership.findUnique({
      where: { id: dealershipId },
      select: { id: true, status: true },
    });

    if (!dealership) {
      throw new NotFoundException(`Dealership with ID ${dealershipId} not found`);
    }
  }

  private isAdminUser(user: CurrentUserData): boolean {
    return (
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER
    );
  }

  private createSecureAttachmentObject(
    uploadResult: UploadResult,
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
    dealershipId: string,
  ): ClaimAttachmentDto {
    return {
      id: uuidv4(),
      originalName: uploadResult.fileName,
      displayName: createAttachmentDto.displayName || uploadResult.fileName,
      fileKey: uploadResult.key,
      url: uploadResult.url,
      mimeType: uploadResult.mimeType,
      size: uploadResult.size,
      uploadedAt: new Date(),
      uploadedBy: user.id,
      dealershipId: dealershipId, // Add dealership context for security
    };
  }

  private async validateClaimAccess(claimId: string, user: CurrentUserData): Promise<any> {
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      select: {
        id: true,
        dealershipId: true,
        attachments: true,
      },
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    // Check access permissions
    if (!isAdmin && claim.dealershipId !== user.dealershipId) {
      throw new ForbiddenException('Access denied to this claim');
    }

    return claim;
  }

  private createAttachmentObject(
    uploadResult: UploadResult,
    createAttachmentDto: CreateAttachmentDto,
    user: CurrentUserData,
  ): ClaimAttachmentDto {
    return {
      id: uuidv4(),
      originalName: uploadResult.fileName,
      displayName: createAttachmentDto.displayName || uploadResult.fileName,
      fileKey: uploadResult.key,
      url: uploadResult.url,
      mimeType: uploadResult.mimeType,
      size: uploadResult.size,
      uploadedAt: new Date(),
      uploadedBy: user.id,
    };
  }

  private async addAttachmentToClaim(claimId: string, attachment: ClaimAttachmentDto): Promise<void> {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      select: { attachments: true },
    });

    const currentAttachments = Array.isArray(claim?.attachments) ? claim.attachments : [];
    const updatedAttachments = [...currentAttachments, attachment];

    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: updatedAttachments as any },
    });
  }

  private async addAttachmentsToClaim(claimId: string, attachments: ClaimAttachmentDto[]): Promise<void> {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      select: { attachments: true },
    });

    const currentAttachments = Array.isArray(claim?.attachments) ? claim.attachments : [];
    const updatedAttachments = [...currentAttachments, ...attachments];

    await this.prisma.claim.update({
      where: { id: claimId },
      data: { attachments: updatedAttachments as any },
    });
  }

  /**
   * Get all active dealerships with their DMS configurations
   */
  private async getActiveDealerships(): Promise<any[]> {
    this.logger.debug('🔍 Querying database for active dealerships...');

    const dealerships = await this.prisma.dealership.findMany({
      where: {
        status: DealershipStatus.APPROVED,
        externalId: {
          not: null,
        },
      },
      include: {
        supportedDMS: {
          include: {
            supportedDMS: true,
          },
        },
        oems: {
          include: {
            oem: true,
          },
        },
      },
    });

    this.logger.debug(
      `📋 Database query completed. Found ${dealerships.length} dealerships with status=APPROVED and externalId`,
    );

    dealerships.forEach((dealership, index) => {
      this.logger.debug(
        `  ${index + 1}. ${dealership.name} (ID: ${dealership.id}, ExternalId: ${dealership.externalId})`,
      );

      this.logger.debug(
        `     - DMS: ${dealership.supportedDMS.length} configured`,
      );

      this.logger.debug(`     - OEMs: ${dealership.oems.length} configured`);
    });

    return dealerships;
  }

  /**
   * Approve a claim
   * Only super admin and staff users can approve claims
   * Only claims with status IN_PROGRESS can be approved
   */
  public async approveClaim(id: string, user: CurrentUserData): Promise<Claim> {
    this.logger.debug(`Approving claim ${id} by user: ${user.id}`);

    // Check user permissions (controller also checks, but keep for API safety)
    const allowedRoles = [
      RoleName.DEALER_EDGE_SUPER_ADMIN,
      RoleName.DEALER_EDGE_STAFF_USER,
      RoleName.DEALERSHIP_OWNER,
      RoleName.DEALERSHIP_STAFF_USER,
    ];

    if (!allowedRoles.includes(user.role.name as any)) {
      throw new ForbiddenException('You do not have permission to approve claims');
    }

    // First, find the claim to ensure it exists and user has access
    const existingClaim = await this.findOne(id, user);

    if (!existingClaim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    // Check if claim is in the correct status to be approved
    if (existingClaim.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Only claims with status "IN_PROGRESS" can be approved');
    }

    // Update the claim status to APPROVED
    const updatedClaim = await this.prisma.claim.update({
      where: { id },
      data: {
        status: 'APPROVED',
        updatedAt: new Date(),
      },
      include: {
        user: true,
        dealership: true,
        oem: true,
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    this.logger.debug(`Claim ${id} approved successfully by user: ${user.id}`);

    return updatedClaim;
  }

  /**
   * Reject a claim with a reason
   * Only super admin and staff users can reject claims
   * Only claims with status IN_PROGRESS can be rejected
   */
  public async rejectClaim(id: string, reason: string, user: CurrentUserData): Promise<Claim> {
    this.logger.debug(`Rejecting claim ${id} by user: ${user.id} with reason: ${reason}`);

    // Check user permissions (controller also checks, but keep for API safety)
    const allowedRoles = [
      RoleName.DEALER_EDGE_SUPER_ADMIN,
      RoleName.DEALER_EDGE_STAFF_USER,
      RoleName.DEALERSHIP_OWNER,
      RoleName.DEALERSHIP_STAFF_USER,
    ];

    if (!allowedRoles.includes(user.role.name as any)) {
      throw new ForbiddenException('You do not have permission to reject claims');
    }

    // Validate reason
    if (!reason || reason.trim().length < 10) {
      throw new BadRequestException('Rejection reason must be at least 10 characters long');
    }

    // First, find the claim to ensure it exists and user has access
    const existingClaim = await this.findOne(id, user);

    if (!existingClaim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    // Check if claim is in the correct status to be rejected
    if (existingClaim.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Only claims with status "IN_PROGRESS" can be rejected');
    }

    // Update the claim status to REJECTED and store the rejection reason
    const updatedClaim = await this.prisma.claim.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionReason: reason.trim(),
        updatedAt: new Date(),
      },
      include: {
        user: true,
        dealership: true,
        oem: true,
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    this.logger.debug(`Claim ${id} rejected successfully by user: ${user.id}`);

    return updatedClaim;
  }

  /**
   * Archive a claim
   * Only super admin and staff users can archive claims
   */
  public async archiveClaim(id: string, user: CurrentUserData): Promise<Claim> {
    this.logger.debug(`Archiving claim ${id} by user: ${user.id}`);

    // Check user permissions
    const allowedRoles = [
      RoleName.DEALER_EDGE_SUPER_ADMIN,
      RoleName.DEALER_EDGE_STAFF_USER,
    ];

    if (!allowedRoles.includes(user.role.name as any)) {
      throw new ForbiddenException('You do not have permission to archive claims');
    }

    // First, find the claim to ensure it exists
    const existingClaim = await this.findOne(id, user);

    if (!existingClaim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    // Check if claim is already archived
    if (existingClaim.isArchived) {
      throw new BadRequestException('Claim is already archived');
    }

    // Update the claim to archived
    const updatedClaim = await this.prisma.claim.update({
      where: { id },
      data: {
        isArchived: true,
        archivedAt: new Date(),
        archivedById: user.id,
        updatedAt: new Date(),
      },
      include: {
        user: true,
        dealership: true,
        oem: true,
        archivedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    this.logger.debug(`Claim ${id} archived successfully by user: ${user.id}`);

    return updatedClaim;
  }

  /**
   * Unarchive a claim
   * Only super admin and staff users can unarchive claims
   */
  public async unarchiveClaim(id: string, user: CurrentUserData): Promise<Claim> {
    this.logger.debug(`Unarchiving claim ${id} by user: ${user.id}`);

    // Check user permissions
    const allowedRoles = [
      RoleName.DEALER_EDGE_SUPER_ADMIN,
      RoleName.DEALER_EDGE_STAFF_USER,
    ];

    if (!allowedRoles.includes(user.role.name as any)) {
      throw new ForbiddenException('You do not have permission to unarchive claims');
    }

    // First, find the claim to ensure it exists (need to include archived claims)
    const existingClaim = await this.prisma.claim.findUnique({
      where: { id },
      include: {
        user: true,
        dealership: true,
        oem: true,
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    if (!existingClaim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    // Check if claim is not archived
    if (!existingClaim.isArchived) {
      throw new BadRequestException('Claim is not archived');
    }

    // Update the claim to unarchive
    const updatedClaim = await this.prisma.claim.update({
      where: { id },
      data: {
        isArchived: false,
        archivedAt: null,
        archivedById: null,
        updatedAt: new Date(),
      },
      include: {
        user: true,
        dealership: true,
        oem: true,
        rejectionRisks: {
          orderBy: {
            detectedAt: 'desc',
          },
        },
      },
    });

    this.logger.debug(`Claim ${id} unarchived successfully by user: ${user.id}`);

    return updatedClaim;
  }

  /**
   * Generate date chunks for parallel processing using date-fns
   */
  private generateDateChunks(
    startDate: Date,
    endDate: Date,
    maxDaysPerChunk: number,
  ): Array<{ startDate: Date; endDate: Date }> {
    const chunks: Array<{ startDate: Date; endDate: Date }> = [];
    let currentStart = startDate;

    while (currentStart < endDate) {
      const chunkEnd = addDays(currentStart, maxDaysPerChunk - 1);
      const actualEnd = chunkEnd > endDate ? endDate : chunkEnd;

      chunks.push({
        startDate: new Date(currentStart),
        endDate: actualEnd,
      });

      currentStart = addDays(currentStart, maxDaysPerChunk);
    }

    return chunks;
  }

  /**
   * Process claims daily at midnight using Bull queue
   * Cron pattern: runs at 00:00 every day
   */
  @Cron('0 0 0 * * *')
  public async scheduleClaimsProcessing(): Promise<void> {
    this.logger.log('🕐 Scheduled claims processing triggered');

    try {
      const result = await this.queueClaimsProcessing();

      if (result.success) {
        this.logger.log(
          `✅ Scheduled claims processing completed successfully. ` +
          `Queued ${result.totalJobs} jobs in batch ${result.metadata?.batchId}`
        );
      } else {
        this.logger.error(
          `❌ Scheduled claims processing failed: ${result.message}`
        );
      }
    } catch (error) {
      this.logger.error('💥 Error in scheduled claims processing:', error);
    }
  }

  /**
   * Resolve a specific rejection risk
   */
  public async resolveRejectionRisk(
    claimId: string,
    riskId: string,
    userId: string,
  ): Promise<ClaimRejectionRisk> {
    this.logger.debug(`Resolving rejection risk ${riskId} for claim ${claimId} by user: ${userId}`);

    // First, verify the risk exists and belongs to the claim
    const existingRisk = await this.prisma.claimRejectionRisk.findFirst({
      where: {
        id: riskId,
        claimId: claimId,
      },
    });

    if (!existingRisk) {
      throw new NotFoundException(`Rejection risk with ID ${riskId} not found for claim ${claimId}`);
    }

    if (existingRisk.isResolved) {
      throw new BadRequestException('Rejection risk is already resolved');
    }

    // Update the risk as resolved
    const resolvedRisk = await this.prisma.claimRejectionRisk.update({
      where: { id: riskId },
      data: {
        isResolved: true,
        resolvedAt: new Date(),
        resolvedBy: userId,
        updatedAt: new Date(),
      },
    });

    this.logger.debug(`Rejection risk ${riskId} resolved successfully by user: ${userId}`);

    return resolvedRisk;
  }

  /**
   * Resolve all rejection risks for a claim
   */
  public async resolveAllRejectionRisks(
    claimId: string,
    userId: string,
  ): Promise<{ count: number }> {
    this.logger.debug(`Resolving all rejection risks for claim ${claimId} by user: ${userId}`);

    // First, verify the claim exists
    const existingClaim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      select: { id: true },
    });

    if (!existingClaim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    // Update all unresolved risks for this claim
    const result = await this.prisma.claimRejectionRisk.updateMany({
      where: {
        claimId: claimId,
        isResolved: false,
      },
      data: {
        isResolved: true,
        resolvedAt: new Date(),
        resolvedBy: userId,
        updatedAt: new Date(),
      },
    });

    this.logger.debug(`Resolved ${result.count} rejection risks for claim ${claimId} by user: ${userId}`);

    return { count: result.count };
  }

  /**
   * Update claim rejection risks (used by AI checklist)
   */
  public async updateClaimRejectionRisks(
    claimId: string,
    risks: Array<{
      riskLevel: RejectionRiskLevel;
      motive: string;
      description?: string;
    }>,
  ): Promise<void> {
    this.logger.debug(`Updating rejection risks for claim ${claimId}. New risks count: ${risks.length}`);

    // Clear existing unresolved risks (preserve resolved ones)
    await this.prisma.claimRejectionRisk.deleteMany({
      where: {
        claimId: claimId,
        isResolved: false,
      },
    });

    // Create new risks
    if (risks.length > 0) {
      await this.prisma.claimRejectionRisk.createMany({
        data: risks.map(risk => ({
          claimId: claimId,
          riskLevel: risk.riskLevel,
          motive: risk.motive,
          description: risk.description,
          isResolved: false,
          detectedAt: new Date(),
        })),
      });
    }

    this.logger.debug(`Updated rejection risks for claim ${claimId} successfully`);
  }
}
