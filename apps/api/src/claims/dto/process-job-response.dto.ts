import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsDate,
  ValidateNested,
} from 'class-validator';

import { JobStatusDto } from './job-status.dto';

export class ProcessJobResponseDto {
  @ApiProperty({
    description: 'Indicates if the processing request was successful',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  public success: boolean;

  @ApiProperty({
    description: 'Human-readable message about the processing request',
    example: 'Claims processing jobs have been queued successfully',
  })
  @IsString()
  @IsNotEmpty()
  public message: string;

  @ApiProperty({
    description: 'Array of job identifiers created for processing the claims',
    example: [
      'job_123e4567-e89b-12d3-a456-426614174000',
      'job_123e4567-e89b-12d3-a456-426614174001',
    ],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  public jobIds: string[];

  @ApiProperty({
    description: 'Total number of jobs created',
    example: 2,
  })
  @IsNumber()
  @IsNotEmpty()
  public totalJobs: number;

  @ApiProperty({
    description: 'Estimated completion time for all jobs',
    example: '2024-03-20T12:30:00Z',
    required: false,
    nullable: true,
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public estimatedCompletionTime?: Date | null;

  @ApiProperty({
    description: 'Additional processing metadata',
    example: {
      batchId: 'batch_123e4567-e89b-12d3-a456-426614174000',
      priority: 5,
      oemId: '123e4567-e89b-12d3-a456-426614174000',
      dealershipId: '123e4567-e89b-12d3-a456-426614174001',
    },
    required: false,
    nullable: true,
  })
  @IsOptional()
  public metadata?: Record<string, unknown> | null;

  @ApiProperty({
    description: 'Initial status of the created jobs (optional)',
    type: [JobStatusDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JobStatusDto)
  @IsOptional()
  public jobs?: JobStatusDto[];

  @ApiProperty({
    description: 'The date and time when the processing request was created',
    example: '2024-03-20T12:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  public createdAt: Date;
}