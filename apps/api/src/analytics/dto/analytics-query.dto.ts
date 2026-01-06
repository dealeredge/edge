import { IsDateString, IsOptional, IsUUID } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class AnalyticsQueryDto {
  @ApiPropertyOptional({
    description: 'Start date for analytics data (ISO format)',
    example: '2024-05-20T00:00:00.000Z',
    type: 'string',
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  public startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for analytics data (ISO format)',
    example: '2024-05-20T23:59:59.999Z',
    type: 'string',
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  public endDate?: string;

  @ApiPropertyOptional({
    description: 'Dealership ID to filter analytics (admin only)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public dealershipId?: string;
}