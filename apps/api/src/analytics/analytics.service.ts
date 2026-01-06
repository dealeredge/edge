import { PrismaService } from '@libs/prisma';

import { Injectable, Logger } from '@nestjs/common';

import { ClaimStatus, RoleName } from '@prisma/client';

import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import {
  AnalyticsQueryDto,
  ClaimOverviewDto,
  ClaimsStatsDto,
  ProcessTimelinesDto,
  RejectionAnalysisDto,
  StatusBreakdownDto,
} from './dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async getClaimOverview(
    query: AnalyticsQueryDto,
    user: CurrentUserData,
  ): Promise<ClaimOverviewDto> {
    this.logger.debug(
      `Getting claim overview for user: ${user.id}, dealership: ${user.dealershipId}`,
    );

    const dealershipId = this.getDealershipFilter(query, user);
    const dateFilter = this.getDateFilter(query);

    const [submitted, approved, rejected, totalCount] = await Promise.all([
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...dateFilter,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...dateFilter,
          status: ClaimStatus.APPROVED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...dateFilter,
          status: ClaimStatus.REJECTED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.count({
        where: {
          ...dealershipId,
          ...dateFilter,
        },
      }),
    ]);

    return {
      overview: [
        {
          type: 'submitted',
          amount: submitted._sum.amount || 0,
          count: submitted._count,
          color: '#1976d2', // Blue
        },
        {
          type: 'approved',
          amount: approved._sum.amount || 0,
          count: approved._count,
          color: '#388e3c', // Green - matches claims status
        },
        {
          type: 'rejected',
          amount: rejected._sum.amount || 0,
          count: rejected._count,
          color: '#d32f2f', // Red - matches claims status
        },
      ],
      totalClaimsSubmitted: totalCount,
      totalApprovedAmount: approved._sum.amount || 0,
    };
  }

  public async getStatusBreakdown(
    query: AnalyticsQueryDto,
    user: CurrentUserData,
  ): Promise<StatusBreakdownDto> {
    this.logger.debug(
      `Getting status breakdown for user: ${user.id}, dealership: ${user.dealershipId}`,
    );

    const dealershipId = this.getDealershipFilter(query, user);
    const dateFilter = this.getDateFilter(query);

    const statusData = await this.prisma.claim.groupBy({
      by: ['status'],
      where: {
        ...dealershipId,
        ...dateFilter,
      },
      _count: true,
      _sum: {
        amount: true,
      },
    });

    const statusColors = {
      [ClaimStatus.PENDING]: '#ed6c02', // Orange - matches claims status
      [ClaimStatus.IN_PROGRESS]: '#1976d2', // Blue - matches claims status
      [ClaimStatus.APPROVED]: '#388e3c', // Green - matches claims status
      [ClaimStatus.REJECTED]: '#d32f2f', // Red - matches claims status
      [ClaimStatus.REJECTION_RISK]: '#d32f2f', // Red - matches claims status
      [ClaimStatus.READY_TO_SEND]: '#2e7d32', // Green - matches claims status
    };

    const statusLabels = {
      [ClaimStatus.PENDING]: 'Awaiting OEM response',
      [ClaimStatus.IN_PROGRESS]: 'Pending user resubmission',
      [ClaimStatus.APPROVED]: 'Flagged for audit',
      [ClaimStatus.REJECTED]: 'Multiple submission attempts',
      [ClaimStatus.REJECTION_RISK]: 'Rejection risk',
      [ClaimStatus.READY_TO_SEND]: 'Ready to send',
    };

    return {
      breakdown: statusData.map((item) => ({
        status: statusLabels[item.status] || item.status,
        count: item._count,
        amount: item._sum.amount || 0,
        color: statusColors[item.status] || '#6b7280',
      })),
    };
  }

  public async getRejectionAnalysis(
    query: AnalyticsQueryDto,
    user: CurrentUserData,
  ): Promise<RejectionAnalysisDto> {
    this.logger.debug(
      `Getting rejection analysis for user: ${user.id}, dealership: ${user.dealershipId}`,
    );

    const dealershipId = this.getDealershipFilter(query, user);
    const dateFilter = this.getDateFilter(query);

    // Get rejected claims grouped by date
    const rejectedClaims = await this.prisma.claim.findMany({
      where: {
        ...dealershipId,
        ...dateFilter,
        status: ClaimStatus.REJECTED,
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group by date and count rejections
    const rejectionsByDate = new Map<string, number>();
    
    rejectedClaims.forEach((claim) => {
      const date = claim.createdAt.toISOString().split('T')[0];

      rejectionsByDate.set(date, (rejectionsByDate.get(date) || 0) + 1);
    });

    // Generate data points with cumulative day numbers
    let dayCounter = 0;
    const data = Array.from(rejectionsByDate.entries()).map(([date, count]) => ({
      day: ++dayCounter * 20, // Scale for chart display
      rejections: count,
      date,
    }));

    const maxRejections = Math.max(...data.map(d => d.rejections), 0);

    return {
      data,
      maxRejections: maxRejections || 30, // Default max for chart scaling
    };
  }

  public async getProcessTimelines(
    query: AnalyticsQueryDto,
    user: CurrentUserData,
  ): Promise<ProcessTimelinesDto> {
    this.logger.debug(
      `Getting process timelines for user: ${user.id}, dealership: ${user.dealershipId}`,
    );

    const dealershipId = this.getDealershipFilter(query, user);
    const dateFilter = this.getDateFilter(query);

    // Get claims with date data for processing time calculations
    const claims = await this.prisma.claim.findMany({
      where: {
        ...dealershipId,
        ...dateFilter,
        submittedAt: {
          not: null,
        },
      },
      select: {
        status: true,
        createdAt: true,
        submittedAt: true,
        updatedAt: true,
      },
    });

    // Calculate process stages based on available data
    const roToSubmissionClaims = claims.filter(c => c.submittedAt);
    const resolvedClaims = claims.filter(c =>
      c.status === ClaimStatus.APPROVED || c.status === ClaimStatus.REJECTED
    );

    const avgRoToSubmission = roToSubmissionClaims.length > 0
      ? roToSubmissionClaims.reduce((sum, claim) => {
          const days = claim.submittedAt
            ? Math.abs(claim.submittedAt.getTime() - claim.createdAt.getTime()) / (1000 * 60 * 60 * 24)
            : 0;

          return sum + days;
        }, 0) / roToSubmissionClaims.length
      : 2.5;

    const avgSubmissionToResponse = roToSubmissionClaims.length > 0
      ? roToSubmissionClaims.reduce((sum, claim) => {
          const days = claim.submittedAt
            ? Math.abs(claim.updatedAt.getTime() - claim.submittedAt.getTime()) / (1000 * 60 * 60 * 24)
            : 0;

          return sum + days;
        }, 0) / roToSubmissionClaims.length
      : 7.2;

    const avgResolveTime = resolvedClaims.length > 0
      ? resolvedClaims.reduce((sum, claim) => {
          const days = claim.submittedAt
            ? Math.abs(claim.updatedAt.getTime() - claim.submittedAt.getTime()) / (1000 * 60 * 60 * 24)
            : 0;

          return sum + days;
        }, 0) / resolvedClaims.length
      : 15.0;

    const timelines = [
      {
        stage: 'RO open to claim submission',
        avgDays: Number(avgRoToSubmission.toFixed(1)),
        count: roToSubmissionClaims.length,
        color: '#ed6c02', // Orange - matches pending status
      },
      {
        stage: 'Submission to OEM response',
        avgDays: Number(avgSubmissionToResponse.toFixed(1)),
        count: roToSubmissionClaims.length,
        color: '#1976d2', // Blue - matches in progress status
      },
      {
        stage: 'Resolve rejected claims',
        avgDays: Number(avgResolveTime.toFixed(1)),
        count: resolvedClaims.length,
        color: '#388e3c', // Green - matches approved status
      },
    ];

    const overallAvgDays = timelines.reduce((sum, timeline) => sum + timeline.avgDays, 0) / timelines.length;

    return {
      timelines,
      overallAvgDays: Number(overallAvgDays.toFixed(1)),
    };
  }

  public async getClaimsStats(
    query: AnalyticsQueryDto,
    user: CurrentUserData,
  ): Promise<ClaimsStatsDto> {
    this.logger.debug(
      `Getting claims statistics for user: ${user.id}, dealership: ${user.dealershipId}`,
    );

    const dealershipId = this.getDealershipFilter(query, user);
    const currentDateFilter = this.getDateFilter(query);

    // Calculate previous week date range for comparison
    const currentStartDate = query.startDate ? new Date(query.startDate) : new Date();
    const currentEndDate = query.endDate ? new Date(query.endDate) : new Date();

    // Calculate the difference in days between current period
    const daysDiff = Math.ceil((currentEndDate.getTime() - currentStartDate.getTime()) / (1000 * 60 * 60 * 24));

    // Calculate previous period (same duration, ending when current period starts)
    const previousEndDate = new Date(currentStartDate);

    previousEndDate.setDate(previousEndDate.getDate() - 1);

    const previousStartDate = new Date(previousEndDate);

    previousStartDate.setDate(previousStartDate.getDate() - daysDiff);

    const previousDateFilter = {
      createdAt: {
        gte: previousStartDate,
        lte: previousEndDate,
      },
    };

    // Get current period data
    const [totalCurrent, approvedCurrent, rejectedCurrent, pendingCurrent] = await Promise.all([
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...currentDateFilter,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...currentDateFilter,
          status: ClaimStatus.APPROVED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...currentDateFilter,
          status: ClaimStatus.REJECTED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...currentDateFilter,
          status: ClaimStatus.PENDING,
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    // Get previous period data
    const [totalPrevious, approvedPrevious, rejectedPrevious, pendingPrevious] = await Promise.all([
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...previousDateFilter,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...previousDateFilter,
          status: ClaimStatus.APPROVED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...previousDateFilter,
          status: ClaimStatus.REJECTED,
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.claim.aggregate({
        where: {
          ...dealershipId,
          ...previousDateFilter,
          status: ClaimStatus.PENDING,
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    // Helper function to calculate growth percentage
    const calculateGrowth = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0;

      return Number(((current - previous) / previous * 100).toFixed(1));
    };

    return {
      total: {
        name: 'Total claims',
        count: totalCurrent._count,
        amount: totalCurrent._sum.amount || 0,
        growthPercentage: calculateGrowth(
          totalCurrent._sum.amount || 0,
          totalPrevious._sum.amount || 0,
        ),
      },
      approved: {
        name: 'Approved claims',
        count: approvedCurrent._count,
        amount: approvedCurrent._sum.amount || 0,
        growthPercentage: calculateGrowth(
          approvedCurrent._sum.amount || 0,
          approvedPrevious._sum.amount || 0,
        ),
      },
      rejected: {
        name: 'Rejected claims',
        count: rejectedCurrent._count,
        amount: rejectedCurrent._sum.amount || 0,
        growthPercentage: calculateGrowth(
          rejectedCurrent._sum.amount || 0,
          rejectedPrevious._sum.amount || 0,
        ),
      },
      pending: {
        name: 'Pending claims',
        count: pendingCurrent._count,
        amount: pendingCurrent._sum.amount || 0,
        growthPercentage: calculateGrowth(
          pendingCurrent._sum.amount || 0,
          pendingPrevious._sum.amount || 0,
        ),
      },
    };
  }

  private getDealershipFilter(query: AnalyticsQueryDto, user: CurrentUserData) {
    // Admin users can filter by dealershipId, others see only their dealership
    const isAdmin = 
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (isAdmin && query.dealershipId) {
      return { dealershipId: query.dealershipId };
    }

    return user.dealershipId ? { dealershipId: user.dealershipId } : {};
  }

  private getDateFilter(query: AnalyticsQueryDto) {
    const filter: any = {};

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      
      if (query.startDate) {
        filter.createdAt.gte = new Date(query.startDate);
      }
      
      if (query.endDate) {
        filter.createdAt.lte = new Date(query.endDate);
      }
    }

    return filter;
  }
}