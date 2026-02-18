import { MotiveRetailService, RepairOrder, Source } from '@libs/motive-retail';
import { PrismaService } from '@libs/prisma';
import { Job } from 'bull';
import { format } from 'date-fns';

import {
  OnQueueActive,
  OnQueueCompleted,
  OnQueueFailed,
  OnQueueStalled,
  Process,
  Processor,
} from '@nestjs/bull';
import { Logger, OnModuleInit } from '@nestjs/common';

import { ClaimStatus } from '@prisma/client';

import { CLAIMS_QUEUE } from './constants';

export interface DealershipDateRangeJobData {
  dealership: any; // Complete dealership object with relations
  startDate: string; // ISO date string (YYYY-MM-DD)
  endDate: string; // ISO date string (YYYY-MM-DD)
  batchId?: string; // Batch ID for tracking related jobs
  priority?: number; // Job priority level
}

@Processor(CLAIMS_QUEUE)
export class ClaimsProcessor implements OnModuleInit {
  private readonly logger = new Logger(ClaimsProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly motiveRetailService: MotiveRetailService,
  ) {}

  onModuleInit() {
    this.logger.log(
      'ClaimsProcessor initialized and registered for queue: ' + CLAIMS_QUEUE,
    );
  }

  @OnQueueActive()
  onActive(job: Job<DealershipDateRangeJobData>) {
    this.logger.log(
      `[Queue] Job ${job.id} started - dealership: ${job.data.dealership?.name} (${job.data.startDate} to ${job.data.endDate})`,
    );
  }

  @OnQueueCompleted()
  onCompleted(job: Job<DealershipDateRangeJobData>, result: number) {
    this.logger.log(
      `[Queue] Job ${job.id} completed - dealership: ${job.data.dealership?.name} - created ${result} claims`,
    );
  }

  @OnQueueFailed()
  onFailed(job: Job<DealershipDateRangeJobData>, error: Error) {
    this.logger.error(
      `[Queue] Job ${job.id} failed - dealership: ${job.data.dealership?.name} - error: ${error.message}`,
      error.stack,
    );
  }

  @OnQueueStalled()
  onStalled(job: Job<DealershipDateRangeJobData>) {
    this.logger.warn(
      `[Queue] Job ${job.id} stalled - dealership: ${job.data.dealership?.name} (${job.data.startDate} to ${job.data.endDate})`,
    );
  }

  @Process({
    name: 'process-dealership-claims',
    concurrency: 2,
  })
  public async processDealershipClaims(
    job: Job<DealershipDateRangeJobData>,
  ): Promise<number> {
    const { dealership, startDate, endDate } = job.data;
    const startTime = Date.now();

    this.logger.log(
      `🏪 [Job ${job.id}] Processing dealership: ${dealership.name} for date range: ${startDate} to ${endDate}`,
    );

    try {
      // Update job progress
      await job.progress(10);

      // Use dealership data passed from the job (no need to re-fetch)
      if (!dealership || !startDate || !endDate) {
        throw new Error(
          `Missing required job data: dealership, startDate, or endDate`,
        );
      }

      await job.progress(20);

      // Process claims for this dealership and date range
      const claimsCreated = await this.processDealershipDateRange(
        dealership,
        startDate,
        endDate,
      );

      await job.progress(100);

      const endTime = Date.now();
      const duration = endTime - startTime;

      this.logger.log(
        `✅ [Job ${job.id}] Completed processing dealership: ${dealership.name} (${startDate} to ${endDate}) - Created ${claimsCreated} claims in ${duration}ms`,
      );

      return claimsCreated;
    } catch (error) {
      this.logger.error(
        `❌ [Job ${job.id}] Failed to process dealership: ${dealership.name} (${startDate} to ${endDate})`,
        error,
      );

      throw error; // Re-throw to mark job as failed
    }
  }

  /**
   * Process claims for a specific dealership and date range
   */
  private async processDealershipDateRange(
    dealership: any,
    startDate: string,
    endDate: string,
  ): Promise<number> {
    this.logger.log(
      `🏪 Processing claims for dealership: ${dealership.name} (ExternalId: ${dealership.externalId}) for ${startDate} to ${endDate}`,
    );

    try {
      // Skip if no DMS configured
      if (!dealership.supportedDMS || dealership.supportedDMS.length === 0) {
        this.logger.warn(
          `⚠️  No DMS configured for dealership: ${dealership.name} - Skipping`,
        );

        return 0;
      }

      // Skip if no OEMs configured
      if (!dealership.oems || dealership.oems.length === 0) {
        this.logger.warn(
          `⚠️  No OEMs configured for dealership: ${dealership.name} - Skipping`,
        );

        return 0;
      }

      // Get the first DMS (assuming single DMS per dealership for now)
      const dmsConfig = dealership.supportedDMS[0];

      this.logger.debug(
        `🔧 DMS Configuration: ${dmsConfig.supportedDMS.name} (${dmsConfig.supportedDMS.internalName})`,
      );

      const dmsSource = this.mapDmsToSource(
        dmsConfig.supportedDMS.internalName,
      );

      if (!dmsSource) {
        this.logger.warn(
          `❌ Unsupported DMS: ${dmsConfig.supportedDMS.internalName} for dealership: ${dealership.name} - Skipping`,
        );

        return 0;
      }

      this.logger.log(`✅ Using DMS source: ${dmsSource}`);

      this.logger.log(
        `📅 Fetching repair orders for date range: ${startDate} to ${endDate}`,
      );

      // Convert string dates to Date objects
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      // ⏱️ TIMING: Network API Call
      const networkStart = Date.now();

      // Fetch repair orders from Motive Retail API for this specific date range
      const repairOrders = await this.fetchRepairOrdersForDateRange(
        dmsSource,
        dealership.externalId,
        startDateObj,
        endDateObj,
      );

      const networkEnd = Date.now();
      const networkDuration = networkEnd - networkStart;

      this.logger.log(
        `🌐 NETWORK TIMING: Motive Retail API call took ${networkDuration}ms for ${repairOrders.length} repair orders`,
      );

      this.logger.log(
        `Found ${repairOrders.length} open repair orders for dealership: ${dealership.name}`,
      );

      // Process all repair orders in optimized batch operations
      this.logger.log(
        `🚀 Processing ${repairOrders.length} repair orders in batch operations`,
      );

      // ⏱️ TIMING: Database Operations
      const databaseStart = Date.now();

      const claimsCreated = await this.processRepairOrdersBatch(
        repairOrders,
        dealership,
      );

      const databaseEnd = Date.now();
      const databaseDuration = databaseEnd - databaseStart;

      this.logger.log(
        `🗄️ DATABASE TIMING: Batch processing took ${databaseDuration}ms for ${claimsCreated} claims created`,
      );

      this.logger.log(
        `✅ Completed processing ${dealership.name}: Created ${claimsCreated} new claims from ${repairOrders.length} repair orders`,
      );

      // ⏱️ PERFORMANCE SUMMARY
      const totalTime = networkDuration + databaseDuration;
      const networkPercent = ((networkDuration / totalTime) * 100).toFixed(1);
      const databasePercent = ((databaseDuration / totalTime) * 100).toFixed(1);

      this.logger.log(
        `📊 PERFORMANCE BREAKDOWN for ${dealership.name} (${startDate} to ${endDate}):`,
      );

      this.logger.log(
        `   🌐 Network: ${networkDuration}ms (${networkPercent}%)`,
      );

      this.logger.log(
        `   🗄️ Database: ${databaseDuration}ms (${databasePercent}%)`,
      );

      this.logger.log(`   📈 Total Core Operations: ${totalTime}ms`);

      return claimsCreated;
    } catch (error) {
      this.logger.error(
        `💥 Error processing dealership ${dealership.name} (${startDate} to ${endDate}):`,
        error,
      );

      throw error;
    }
  }

  /**
   * Fetch repair orders from Motive Retail API for a specific date range (≤7 days)
   */
  private async fetchRepairOrdersForDateRange(
    source: Source,
    dealerCode: string,
    startDate: Date,
    endDate: Date,
  ): Promise<RepairOrder[]> {
    this.logger.debug(`🌐 Calling Motive Retail API...`);

    this.logger.debug(`   - Source: ${source}`);

    this.logger.debug(`   - Dealer Code: ${dealerCode}`);

    this.logger.debug(
      `   - Date Range: ${format(startDate, 'yyyy-MM-dd')} to ${format(endDate, 'yyyy-MM-dd')}`,
    );

    this.logger.debug(`   - Status: open`);

    try {
      const startTime = Date.now();

      const response = await this.motiveRetailService.getRepairOrders(
        source,
        dealerCode,
        {
          status: 'open',
          repairOrderStartOpenDate: format(startDate, 'yyyy-MM-dd'),
          repairOrderEndOpenDate: format(endDate, 'yyyy-MM-dd'),
        },
      );

      const endTime = Date.now();
      const duration = endTime - startTime;

      this.logger.debug(
        `✅ Motive Retail API response received in ${duration}ms`,
      );

      this.logger.debug(
        `📊 API Status: ${response.status} ${response.statusText}`,
      );

      this.logger.debug(
        `📋 Repair Orders Count: ${response.data?.length || 0}`,
      );

      return response.data || [];
    } catch (error) {
      this.logger.error(
        `❌ Error fetching repair orders for dealer ${dealerCode}:`,
        error?.response?.status
          ? `HTTP ${error.response.status}: ${error.response.statusText}`
          : error.message || error,
      );

      if (error?.response?.data) {
        this.logger.error('📄 API Error Details:', error.response.data);
      }

      return [];
    }
  }

  /**
   * Filter repair orders to only include warranty job types with completed status
   */
  private filterWarrantyRepairOrders(
    repairOrders: RepairOrder[],
  ): RepairOrder[] {
    return repairOrders.filter((ro) => {
      // Check if repair order has warranty jobs
      if (!ro.job || ro.job.length === 0) {
        return false;
      }

      // Filter out null/undefined jobs first
      const validJobs = ro.job.filter((job) => job != null);

      if (validJobs.length === 0) {
        return false;
      }

      // Check if any job has warranty type AND completed status
      const hasCompletedWarrantyJob = validJobs.some(
        (job) =>
          job.jobType?.trim().toLowerCase() === 'warranty' &&
          job.jobStatusCode?.trim().toLowerCase() === 'completed',
      );

      if (hasCompletedWarrantyJob) {
        this.logger.debug(
          `✅ Repair order ${ro.repairOrderNumber} has completed warranty job(s)`,
        );
      }

      return hasCompletedWarrantyJob;
    });
  }

  /**
   * Format OEM name: lowercase + first letter uppercase
   */
  private formatOemName(name: string): string {
    if (!name) return 'Unknown';

    const cleaned = name.trim();

    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  }

  /**
   * Find or create OEM matching vehicle make
   */
  private async findOrCreateOem(tx: any, vehicleMake: string): Promise<any> {
    if (!vehicleMake) {
      throw new Error('Vehicle make is required to find/create OEM');
    }

    const formattedName = this.formatOemName(vehicleMake);
    const internalName = formattedName.toLowerCase().replace(/\s+/g, '_');

    // Try to find existing OEM
    let oem = await tx.oEM.findUnique({
      where: { internalName },
    });

    if (!oem) {
      this.logger.debug(
        `🏭 Creating new OEM: ${formattedName} (${internalName})`,
      );

      // Create new OEM
      oem = await tx.oEM.create({
        data: {
          name: formattedName,
          internalName,
          description: `Auto-created OEM for ${formattedName}`,
          isIntegrated: false,
          createdBy: 'system',
        },
      });

      this.logger.log(`✅ Created new OEM: ${formattedName} (ID: ${oem.id})`);
    } else {
      this.logger.debug(
        `🔍 Found existing OEM: ${formattedName} (ID: ${oem.id})`,
      );
    }

    return oem;
  }

  /**
   * Process repair orders in optimized batch operations
   */
  private async processRepairOrdersBatch(
    repairOrders: RepairOrder[],
    dealership: any,
  ): Promise<number> {
    if (repairOrders.length === 0) return 0;

    try {
      // Filter to only warranty repair orders
      const warrantyRepairOrders =
        this.filterWarrantyRepairOrders(repairOrders);

      this.logger.log(
        `🔍 Filtered ${repairOrders.length} repair orders to ${warrantyRepairOrders.length} warranty repair orders`,
      );

      if (warrantyRepairOrders.length === 0) {
        this.logger.warn('No warranty repair orders found');

        return 0;
      }

      // Extract repair order numbers for batch lookup
      const repairOrderNumbers = warrantyRepairOrders
        .filter(
          (ro) =>
            ro.repairOrderNumber &&
            ro.repairOrderVehicleLineItem?.vehicle?.vehicleId,
        )
        .map((ro) => ro.repairOrderNumber!);

      if (repairOrderNumbers.length === 0) {
        this.logger.warn(
          'No valid warranty repair orders found (missing essential data)',
        );

        return 0;
      }

      this.logger.debug(
        `🔍 Batch checking ${repairOrderNumbers.length} repair order numbers`,
      );

      // ⏱️ TIMING: Database Query - Existing Claims Lookup
      const queryStart = Date.now();

      // Batch check existing claims
      const existingClaims = await this.prisma.claim.findMany({
        where: {
          r0Number: { in: repairOrderNumbers },
          dealershipId: dealership.id,
        },
        select: {
          id: true,
          r0Number: true,
          repairOrder: true,
        },
      });

      const queryEnd = Date.now();
      const queryDuration = queryEnd - queryStart;

      this.logger.debug(
        `🗄️ DB QUERY TIMING: Existing claims lookup took ${queryDuration}ms for ${existingClaims.length} results`,
      );

      const existingClaimMap = new Map(
        existingClaims.map((claim) => [claim.r0Number, claim]),
      );

      this.logger.debug(
        `📊 Found ${existingClaims.length} existing claims out of ${repairOrderNumbers.length} repair orders`,
      );

      // Separate into create and update groups
      const toCreate: RepairOrder[] = [];
      const toUpdate: Array<{ claimId: string; repairOrder: RepairOrder }> = [];

      for (const repairOrder of warrantyRepairOrders) {
        if (
          !repairOrder.repairOrderNumber ||
          !repairOrder.repairOrderVehicleLineItem?.vehicle?.vehicleId
        ) {
          continue; // Skip invalid repair orders
        }

        const existingClaim = existingClaimMap.get(
          repairOrder.repairOrderNumber,
        );

        if (!existingClaim) {
          toCreate.push(repairOrder);
        } else {
          // Check if repair order data has changed
          const hasChanged = this.hasRepairOrderChanged(
            existingClaim.repairOrder as any,
            repairOrder,
          );

          if (hasChanged) {
            toUpdate.push({ claimId: existingClaim.id, repairOrder });
          }
        }
      }

      this.logger.debug(
        `📝 Batch operations: ${toCreate.length} to create, ${toUpdate.length} to update`,
      );

      let createdCount = 0;
      let updatedCount = 0;

      // Execute batch operations in transaction
      if (toCreate.length > 0 || toUpdate.length > 0) {
        // ⏱️ TIMING: Database Transaction Operations
        const transactionStart = Date.now();

        await this.prisma.$transaction(async (tx) => {
          // Batch create new claims
          if (toCreate.length > 0) {
            const createStart = Date.now();

            createdCount = await this.batchCreateClaims(
              tx,
              toCreate,
              dealership,
            );

            const createDuration = Date.now() - createStart;

            this.logger.debug(
              `🗄️ DB CREATE TIMING: Batch create took ${createDuration}ms for ${createdCount} claims`,
            );
          }

          // Batch update existing claims
          if (toUpdate.length > 0) {
            const updateStart = Date.now();

            updatedCount = await this.batchUpdateClaims(tx, toUpdate);

            const updateDuration = Date.now() - updateStart;

            this.logger.debug(
              `🗄️ DB UPDATE TIMING: Batch update took ${updateDuration}ms for ${updatedCount} claims`,
            );
          }
        });

        const transactionEnd = Date.now();
        const transactionDuration = transactionEnd - transactionStart;

        this.logger.debug(
          `🗄️ DB TRANSACTION TIMING: Complete transaction took ${transactionDuration}ms (${createdCount} created, ${updatedCount} updated)`,
        );
      }

      this.logger.debug(
        `✅ Batch processing completed: ${createdCount} created, ${updatedCount} updated`,
      );

      return createdCount;
    } catch (error) {
      this.logger.error('💥 Error in batch repair order processing:', error);

      return 0;
    }
  }

  /**
   * Calculate total amount from repair order warranty jobs only.
   * Warranty claims are submitted to the OEM to get reimbursed for parts and labor
   * spent fixing a customer's vehicle under warranty. The claim amount must reflect
   * the actual costs from warranty jobs only (not customer pay jobs).
   */
  private calculateTotalAmount(repairOrder: RepairOrder): number {
    let total = 0;

    if (!repairOrder.job) {
      return total;
    }

    // Filter to warranty jobs only
    const warrantyJobs = repairOrder.job.filter(
      (job) =>
        job != null && job.jobType?.trim().toLowerCase() === 'warranty',
    );

    for (const job of warrantyJobs) {
      // 1. Sum parts costs from warranty jobs
      if (job.serviceParts) {
        for (const part of job.serviceParts) {
          if (part.pricing && part.itemQuantity) {
            // Use ListPrice for OEM warranty claims (standard price)
            // Fallback to UnitCost if ListPrice not available
            // Note: ListPrice exists in actual API data but may not be in type definition
            const listPrice = part.pricing.find(
              (p) => (p.priceCode as string) === 'ListPrice',
            );
            const unitCost = part.pricing.find(
              (p) => p.priceCode === 'UnitCost',
            );
            const pricePerUnit =
              listPrice?.chargeAmount ?? unitCost?.chargeAmount ?? 0;
            total += pricePerUnit * part.itemQuantity;
          }
        }
      }

      // 2. Sum labor costs from warranty jobs
      if (job.serviceLabor) {
        for (const labor of job.serviceLabor) {
          if (labor.pricing) {
            // Use TotalPrice if available, otherwise calculate from rate * hours
            const totalPrice = labor.pricing.find(
              (p) => p.priceCode === 'TotalPrice',
            );
            const laborPrice = labor.pricing.find(
              (p) => p.priceCode === 'Labor',
            );

            if (totalPrice) {
              total += totalPrice.chargeAmount;
            } else if (laborPrice) {
              total += laborPrice.chargeAmount;
            } else if (labor.laborRateAmount && labor.laborActualHoursNumeric) {
              // Calculate from rate * actual hours
              total += labor.laborRateAmount * labor.laborActualHoursNumeric;
            }
          }
        }
      }

      // 3. Sum sublet costs within warranty jobs
      if (job.serviceLabor) {
        for (const labor of job.serviceLabor) {
          if (labor.sublet) {
            for (const sublet of labor.sublet) {
              if (sublet.pricing) {
                const totalPrice = sublet.pricing.find(
                  (p) => p.priceCode === 'TotalPrice',
                );
                if (totalPrice) {
                  total += totalPrice.chargeAmount;
                }
              }
            }
          }
        }
      }
    }

    return total;
  }

  /**
   * Map DMS internal name to Motive Retail Source
   */
  private mapDmsToSource(dmsInternalName: string): Source | null {
    const dmsMapping: Record<string, Source> = {
      automate: 'automate',
      autosoft: 'autosoft',
      dealertrack: 'dealertrack',
      dominion: 'dominion',
      pbs: 'pbs',
      quorum: 'quorum',
      tekion: 'tekion',
      cdk: 'cdk',
    };

    return dmsMapping[dmsInternalName.toLowerCase()] || null;
  }

  /**
   * Check if repair order data has changed compared to existing claim
   */
  private hasRepairOrderChanged(existingRo: any, newRo: RepairOrder): boolean {
    if (!existingRo || !newRo) return true;

    // Compare key fields that might change
    const fieldsToCompare = [
      'repairOrderOpenedDateTime',
      'repairOrderClosedDateTime',
      'departmentType',
      'repairOrderVehicleLineItem.vehicle.model',
      'repairOrderVehicleLineItem.vehicle.vehicleId',
    ];

    for (const field of fieldsToCompare) {
      const existingValue = this.getNestedProperty(existingRo, field);
      const newValue = this.getNestedProperty(newRo, field);

      if (existingValue !== newValue) {
        return true;
      }
    }

    // Compare total amount
    const existingAmount = existingRo.amount || 0;
    const newAmount = this.calculateTotalAmount(newRo);

    return Math.abs(existingAmount - newAmount) > 0.01; // Allow for small floating point differences
  }

  /**
   * Get nested property value from object using dot notation
   */
  private getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }

  /**
   * Batch create new claims in transaction (optimized for warranty claims)
   */
  private async batchCreateClaims(
    tx: any,
    repairOrders: RepairOrder[],
    dealership: any,
  ): Promise<number> {
    if (repairOrders.length === 0) return 0;

    // Step 1: Filter valid repair orders and collect unique vehicle makes
    const vehicleMakes = new Set<string>();
    const validRepairOrders = repairOrders.filter((ro) => {
      const vehicle = ro.repairOrderVehicleLineItem?.vehicle;

      if (!vehicle?.make || !ro.repairOrderNumber) {
        this.logger.warn(
          `⚠️ Skipping repair order ${ro.repairOrderNumber}: missing vehicle make or RO number`,
        );

        return false;
      }

      vehicleMakes.add(vehicle.make);

      return true;
    });

    if (validRepairOrders.length === 0) {
      this.logger.warn('No valid warranty repair orders to create');

      return 0;
    }

    // Step 2: Ensure all required OEMs exist (batch OEM creation)
    const oemMap = new Map<string, any>();

    for (const vehicleMake of vehicleMakes) {
      const oem = await this.findOrCreateOem(tx, vehicleMake);

      oemMap.set(vehicleMake, oem);
    }

    // Step 3: Prepare all claim data for efficient batch insert
    const claimsData = validRepairOrders.map((repairOrder) => {
      const vehicle = repairOrder.repairOrderVehicleLineItem!.vehicle!;
      const oem = oemMap.get(vehicle.make!)!;
      const totalAmount = this.calculateTotalAmount(repairOrder);

      return {
        r0Number: repairOrder.repairOrderNumber!,
        r0Type: 'Warranty',
        vin: vehicle.vehicleId || 'UNKNOWN',
        model: vehicle.model || 'Unknown',
        year: vehicle.modelYear ? vehicle.modelYear.toString() : null,
        amount: totalAmount,
        status: ClaimStatus.PENDING, // Always PENDING for warranty claims
        submittedAt: null, // Always null/empty for warranty claims
        repairOrder: repairOrder as any,
        userId: null, // No user for system-created claims
        dealershipId: dealership.id,
        oemId: oem.id, // Use the found/created OEM
        dmsId: dealership.supportedDMS[0]?.supportedDMSId || null,
        createdBy: 'system', // Always 'system' for worker job
      };
    });

    // Step 4: Use createMany for efficient batch insert
    const result = await tx.claim.createMany({
      data: claimsData,
      skipDuplicates: true,
    });

    const createdCount = result.count;

    this.logger.debug(
      `✅ Batch created ${createdCount} warranty claims using createMany (${validRepairOrders.length} processed)`,
    );

    return createdCount;
  }

  /**
   * Batch update existing claims in transaction
   */
  private async batchUpdateClaims(
    tx: any,
    updates: Array<{ claimId: string; repairOrder: RepairOrder }>,
  ): Promise<number> {
    if (updates.length === 0) return 0;

    let updatedCount = 0;

    // Process updates individually since Prisma doesn't support batch updates with different data
    for (const { claimId, repairOrder } of updates) {
      try {
        const vehicle = repairOrder.repairOrderVehicleLineItem?.vehicle;
        const totalAmount = this.calculateTotalAmount(repairOrder);

        // Find or create OEM if vehicle make has changed
        let oemId: string | undefined;

        if (vehicle?.make) {
          const oem = await this.findOrCreateOem(tx, vehicle.make);

          oemId = oem.id;
        }

        const updateData: any = {
          r0Type: repairOrder.departmentType || 'Service',
          vin: vehicle?.vehicleId || 'UNKNOWN',
          model: vehicle?.model || 'Unknown',
          year: vehicle?.modelYear ? vehicle.modelYear.toString() : null,
          amount: totalAmount,
          status: ClaimStatus.PENDING, // Always PENDING for warranty claims
          submittedAt: null, // Always null for warranty claims
          repairOrder: repairOrder as any,
          updatedAt: new Date(),
        };

        // Only update OEM if we found one
        if (oemId) {
          updateData.oemId = oemId;
        }

        await tx.claim.update({
          where: { id: claimId },
          data: updateData,
        });

        updatedCount++;

        this.logger.debug(
          `✅ Updated warranty claim ${claimId} for RO ${repairOrder.repairOrderNumber}`,
        );
      } catch (error) {
        this.logger.error(
          `❌ Failed to update claim ${claimId} for repair order ${repairOrder.repairOrderNumber}:`,
          error,
        );
      }
    }

    this.logger.debug(`✅ Batch updated ${updatedCount} warranty claims`);

    return updatedCount;
  }

  /**
   * Sync a single claim with Motive Retail API
   */
  public async syncSingleClaim(claim: any): Promise<{
    hasChanges: boolean;
    changesSummary?: string;
  }> {
    this.logger.log(`🔄 Starting individual sync for claim ${claim.id} (RO: ${claim.r0Number})`);

    try {
      // Get the dealership with its DMS configuration
      const dealership = await this.prisma.dealership.findUnique({
        where: { id: claim.dealershipId },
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

      if (!dealership) {
        throw new Error(`Dealership not found for claim ${claim.id}`);
      }

      // Skip if no DMS configured
      if (!dealership.supportedDMS || dealership.supportedDMS.length === 0) {
        throw new Error(`No DMS configured for dealership: ${dealership.name}`);
      }

      // Get the DMS source
      const dmsConfig = dealership.supportedDMS[0];
      const dmsSource = this.mapDmsToSource(dmsConfig.supportedDMS.internalName);

      if (!dmsSource) {
        throw new Error(`Unsupported DMS: ${dmsConfig.supportedDMS.internalName}`);
      }

      this.logger.debug(`🔧 Using DMS source: ${dmsSource} for claim ${claim.id}`);

      // Check sync throttling - prevent syncing if claim was updated within the last 2 minutes
      const now = new Date();
      const lastUpdate = new Date(claim.updatedAt);
      const timeDiffMinutes = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);

      if (timeDiffMinutes < 2) {
        const waitTime = Math.ceil(2 - timeDiffMinutes);

        throw new Error(
          `Claim was recently updated. Please wait ${waitTime} minute(s) before syncing again.`,
        );
      }

      this.logger.debug(`🌐 Fetching repair order ${claim.r0Number} directly from Motive Retail API`);

      // Use direct repair order lookup by number (more efficient than date range)
      let repairOrderResponse;

      try {
        repairOrderResponse = await this.motiveRetailService.getRepairOrderByNumber(
          dmsSource,
          parseInt(claim.r0Number, 10),
          dealership.externalId!,
        );
      } catch (error) {
        this.logger.warn(`⚠️ Failed to fetch repair order ${claim.r0Number}: ${error.message}`);

        return {
          hasChanges: false,
          changesSummary: `Unable to fetch repair order from Motive Retail: ${error.message}`,
        };
      }

      const matchingRepairOrder = repairOrderResponse.data;

      if (!matchingRepairOrder) {
        this.logger.warn(`⚠️ No repair order found for claim ${claim.id} (RO: ${claim.r0Number})`);

        return {
          hasChanges: false,
          changesSummary: 'Repair order not found in Motive Retail API',
        };
      }

      this.logger.debug(`✅ Found repair order for claim ${claim.id}`);

      // Check if the repair order data has changed
      const hasChanged = this.hasRepairOrderChanged(claim.repairOrder, matchingRepairOrder);

      if (!hasChanged) {
        this.logger.debug(`📋 No changes detected for claim ${claim.id}`);

        return {
          hasChanges: false,
          changesSummary: 'Repair order data is up to date',
        };
      }

      this.logger.log(`🔄 Changes detected for claim ${claim.id}. Updating...`);

      // Update the claim with new repair order data
      const vehicle = matchingRepairOrder.repairOrderVehicleLineItem?.vehicle;
      const totalAmount = this.calculateTotalAmount(matchingRepairOrder);

      // Find or create OEM if vehicle make has changed
      let oemId = claim.oemId;

      if (vehicle?.make && vehicle.make !== claim.oem?.name) {
        await this.prisma.$transaction(async (tx) => {
          const oem = await this.findOrCreateOem(tx, vehicle.make!);

          oemId = oem.id;
        });
      }

      const updateData: any = {
        vin: vehicle?.vehicleId || claim.vin,
        model: vehicle?.model || claim.model,
        year: vehicle?.modelYear ? vehicle.modelYear.toString() : claim.year,
        amount: totalAmount,
        repairOrder: matchingRepairOrder as any,
        updatedAt: new Date(),
      };

      // Only update OEM if it changed
      if (oemId !== claim.oemId) {
        updateData.oemId = oemId;
      }

      await this.prisma.claim.update({
        where: { id: claim.id },
        data: updateData,
      });

      // Generate a summary of changes
      const changes: string[] = [];

      if (vehicle?.vehicleId !== claim.vin) changes.push('VIN updated');

      if (vehicle?.model !== claim.model) changes.push('Model updated');

      if (vehicle?.modelYear?.toString() !== claim.year) changes.push('Year updated');

      if (Math.abs(totalAmount - (claim.amount || 0)) > 0.01) changes.push('Amount updated');

      if (oemId !== claim.oemId) changes.push('OEM updated');

      const changesSummary = changes.length > 0
        ? `Updated: ${changes.join(', ')}`
        : 'Repair order data refreshed';

      this.logger.log(`✅ Successfully updated claim ${claim.id}: ${changesSummary}`);

      return {
        hasChanges: true,
        changesSummary,
      };
    } catch (error) {
      this.logger.error(`❌ Error syncing claim ${claim.id}:`, error.message || error);

      throw error;
    }
  }
}
