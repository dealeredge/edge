import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AnalyticsService } from './analytics.service';
import {
  AnalyticsQueryDto,
  ClaimOverviewDto,
  ClaimsStatsDto,
  ProcessTimelinesDto,
  RejectionAnalysisDto,
  StatusBreakdownDto,
} from './dto';

@ApiTags('Analytics')
@Controller('analytics')
@Roles(RoleName.DEALERSHIP_OWNER, RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALER_EDGE_STAFF_USER)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get claim overview analytics',
    description: 'Returns overview of claims including submitted, approved, and rejected amounts and counts',
  })
  @ApiResponse({
    status: 200,
    description: 'Claim overview data retrieved successfully',
    type: ClaimOverviewDto,
  })
  public async getClaimOverview(
    @Query() query: AnalyticsQueryDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimOverviewDto> {
    return this.analyticsService.getClaimOverview(query, user);
  }

  @Get('status-breakdown')
  @ApiOperation({
    summary: 'Get claim status breakdown',
    description: 'Returns breakdown of claims by status with counts and amounts',
  })
  @ApiResponse({
    status: 200,
    description: 'Status breakdown data retrieved successfully',
    type: StatusBreakdownDto,
  })
  public async getStatusBreakdown(
    @Query() query: AnalyticsQueryDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<StatusBreakdownDto> {
    return this.analyticsService.getStatusBreakdown(query, user);
  }

  @Get('rejection-analysis')
  @ApiOperation({
    summary: 'Get rejection analysis data',
    description: 'Returns trend analysis of claim rejections over time',
  })
  @ApiResponse({
    status: 200,
    description: 'Rejection analysis data retrieved successfully',
    type: RejectionAnalysisDto,
  })
  public async getRejectionAnalysis(
    @Query() query: AnalyticsQueryDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<RejectionAnalysisDto> {
    return this.analyticsService.getRejectionAnalysis(query, user);
  }

  @Get('process-timelines')
  @ApiOperation({
    summary: 'Get process timeline analytics',
    description: 'Returns average processing times for different claim stages',
  })
  @ApiResponse({
    status: 200,
    description: 'Process timeline data retrieved successfully',
    type: ProcessTimelinesDto,
  })
  public async getProcessTimelines(
    @Query() query: AnalyticsQueryDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ProcessTimelinesDto> {
    return this.analyticsService.getProcessTimelines(query, user);
  }

  @Get('claims-stats')
  @ApiOperation({
    summary: 'Get claims statistics with weekly growth',
    description: 'Returns high-level claims statistics including total, approved, rejected, and pending claims with weekly growth percentages',
  })
  @ApiResponse({
    status: 200,
    description: 'Claims statistics retrieved successfully',
    type: ClaimsStatsDto,
  })
  public async getClaimsStats(
    @Query() query: AnalyticsQueryDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ClaimsStatsDto> {
    return this.analyticsService.getClaimsStats(query, user);
  }
}