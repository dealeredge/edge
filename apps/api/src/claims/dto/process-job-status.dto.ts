import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class ProcessJobStatusDto {
  @ApiProperty({
    description: 'The unique identifier of the job to check status for',
    example: 'job_123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  public jobId: string;
}

export class ProcessMultipleJobsStatusDto {
  @ApiProperty({
    description: 'Array of job identifiers to check status for',
    example: [
      'job_123e4567-e89b-12d3-a456-426614174000',
      'job_123e4567-e89b-12d3-a456-426614174001',
      'job_123e4567-e89b-12d3-a456-426614174002',
    ],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  public jobIds: string[];

  @ApiProperty({
    description: 'Include detailed job information in the response',
    example: false,
    required: false,
    default: false,
  })
  @IsOptional()
  public includeDetails?: boolean;
}