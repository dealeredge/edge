import { ApiProperty } from '@nestjs/swagger';

import { RejectionRiskLevel } from '@prisma/client';

export class ClaimRejectionRiskDto {
  @ApiProperty({
    description: 'The unique identifier of the rejection risk',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The risk level of the rejection risk',
    enum: RejectionRiskLevel,
    example: RejectionRiskLevel.HIGH,
  })
  public riskLevel: RejectionRiskLevel;

  @ApiProperty({
    description: 'The AI-detected risk motive',
    example: 'Incomplete documentation',
  })
  public motive: string;

  @ApiProperty({
    description: 'Detailed description of the rejection risk (optional)',
    example: 'Missing required repair order documentation',
    nullable: true,
  })
  public description: string | null;

  @ApiProperty({
    description: 'Indicates if the risk has been manually resolved',
    example: false,
  })
  public isResolved: boolean;

  @ApiProperty({
    description: 'The date when the risk was detected',
    example: '2024-03-20T12:00:00Z',
  })
  public detectedAt: Date;

  @ApiProperty({
    description: 'The date when the risk was resolved (optional)',
    example: '2024-03-21T10:30:00Z',
    nullable: true,
  })
  public resolvedAt: Date | null;

  @ApiProperty({
    description: 'The ID of the user who resolved the risk (optional)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    nullable: true,
  })
  public resolvedBy: string | null;
}