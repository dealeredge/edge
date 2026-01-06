import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsOptional,
  IsObject,
  IsDate,
  Min,
  Max,
} from 'class-validator';

import { JobStatus } from './job-status.enum';

export class JobStatusDto {
  @ApiProperty({
    description: 'The unique identifier of the job',
    example: 'job_123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  public id: string;

  @ApiProperty({
    description: 'The current status of the job',
    enum: JobStatus,
    example: JobStatus.ACTIVE,
  })
  @IsEnum(JobStatus)
  @IsNotEmpty()
  public status: JobStatus;

  @ApiProperty({
    description: 'The progress percentage of the job (0-100)',
    example: 75,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  public progress: number;

  @ApiProperty({
    description: 'Error message if the job failed',
    example: 'Failed to process claim: Invalid OEM connection',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  public errorMessage?: string | null;

  @ApiProperty({
    description: 'Additional metadata about the job',
    example: {
      claimId: '123e4567-e89b-12d3-a456-426614174000',
      dealershipId: '123e4567-e89b-12d3-a456-426614174001',
      processingStage: 'validation',
      estimatedCompletionTime: '2024-03-20T12:30:00Z',
    },
    required: false,
    nullable: true,
  })
  @IsObject()
  @IsOptional()
  public metadata?: Record<string, unknown> | null;

  @ApiProperty({
    description: 'The date and time when the job was created',
    example: '2024-03-20T12:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  public createdAt: Date;

  @ApiProperty({
    description: 'The date and time when the job was last updated',
    example: '2024-03-20T12:15:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  public updatedAt: Date;

  @ApiProperty({
    description: 'The date and time when the job was completed (if applicable)',
    example: '2024-03-20T12:30:00Z',
    required: false,
    nullable: true,
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public completedAt?: Date | null;

  @ApiProperty({
    description: 'The type of job being processed',
    example: 'claim_processing',
  })
  @IsString()
  @IsNotEmpty()
  public jobType: string;

  @ApiProperty({
    description: 'Priority level of the job (1 = highest, 10 = lowest)',
    example: 5,
    minimum: 1,
    maximum: 10,
    required: false,
  })
  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  public priority?: number;
}