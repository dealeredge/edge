import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsDate,
  ValidateNested,
  Min,
} from 'class-validator';

import { JobStatusDto } from './job-status.dto';
import { JobStatus } from './job-status.enum';

export class JobsSummaryDto {
  @ApiProperty({
    description: 'Total number of jobs',
    example: 10,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public total: number;

  @ApiProperty({
    description: 'Number of jobs currently waiting',
    example: 2,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public waiting: number;

  @ApiProperty({
    description: 'Number of jobs currently active/processing',
    example: 3,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public active: number;

  @ApiProperty({
    description: 'Number of jobs completed successfully',
    example: 4,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public completed: number;

  @ApiProperty({
    description: 'Number of jobs that have failed',
    example: 1,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public failed: number;

  @ApiProperty({
    description: 'Number of jobs that are stalled',
    example: 0,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public stalled: number;

  @ApiProperty({
    description: 'Overall progress percentage for all jobs (0-100)',
    example: 65,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public overallProgress: number;
}

export class JobsStatusResponseDto {
  @ApiProperty({
    description: 'Summary statistics of all jobs',
    type: JobsSummaryDto,
  })
  @ValidateNested()
  @Type(() => JobsSummaryDto)
  @IsNotEmpty()
  public summary: JobsSummaryDto;

  @ApiProperty({
    description: 'Detailed status of each job',
    type: [JobStatusDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JobStatusDto)
  @IsNotEmpty()
  public jobs: JobStatusDto[];

  @ApiProperty({
    description: 'Estimated completion time for all remaining jobs',
    example: '2024-03-20T12:45:00Z',
    required: false,
    nullable: true,
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public estimatedCompletionTime?: Date | null;

  @ApiProperty({
    description: 'Additional aggregated metadata',
    example: {
      batchId: 'batch_123e4567-e89b-12d3-a456-426614174000',
      averageProcessingTime: 300,
      fastestJobTime: 120,
      slowestJobTime: 600,
      successRate: 0.85,
    },
    required: false,
    nullable: true,
  })
  @IsObject()
  @IsOptional()
  public metadata?: Record<string, unknown> | null;

  @ApiProperty({
    description: 'The date and time when this status was retrieved',
    example: '2024-03-20T12:15:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  public retrievedAt: Date;

  @ApiProperty({
    description: 'Array of job IDs that were not found or could not be retrieved',
    type: [String],
    required: false,
  })
  @IsArray()
  @IsOptional()
  public notFound?: string[];
}