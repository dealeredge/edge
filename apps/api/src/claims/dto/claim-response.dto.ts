import { ApiProperty } from '@nestjs/swagger';

import { ClaimStatus } from '@prisma/client';
import { ClaimAttachmentDto } from './claim-attachment.dto';
import { ClaimRejectionRiskDto } from './claim-rejection-risk.dto';

export class ClaimResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the claim',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The R0 number of the claim',
    example: 'R0001',
  })
  public r0Number: string;

  @ApiProperty({
    description: 'The VIN of the vehicle',
    example: 'ABC123XYZ789',
  })
  public vin: string;

  @ApiProperty({
    description: 'The model of the vehicle',
    example: 'Camry',
  })
  public model: string;

  @ApiProperty({
    description: 'The amount of the claim',
    example: 1500.75,
  })
  public amount: number;

  @ApiProperty({
    description: 'The status of the claim',
    enum: ClaimStatus,
    example: ClaimStatus.PENDING,
  })
  public status: ClaimStatus;

  @ApiProperty({
    description: 'The date when the claim was submitted',
    example: '2024-03-20T12:00:00Z',
  })
  public submittedAt: Date;

  @ApiProperty({
    description: 'The manual rejection reason provided by staff (optional)',
    example: 'Customer refused warranty coverage',
    nullable: true,
  })
  public rejectionReason: string | null;

  @ApiProperty({
    description: 'The rejection risks detected by AI analysis',
    type: [ClaimRejectionRiskDto],
    example: [],
  })
  public rejectionRisks: ClaimRejectionRiskDto[];

  @ApiProperty({
    description: 'The repair order data (optional)',
    example: { 'partNumber': 'P123456', 'labor': 2.5, 'description': 'Brake pad replacement' },
    nullable: true,
  })
  public repairOrder: Record<string, any> | null;

  @ApiProperty({
    description: 'The attachments associated with this claim',
    type: [ClaimAttachmentDto],
    example: [],
  })
  public attachments: ClaimAttachmentDto[];

  @ApiProperty({
    description: 'The date when the claim was created',
    example: '2024-03-20T12:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the claim was last updated',
    example: '2024-03-20T12:00:00Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'The ID of the user who created this claim',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public createdBy: string;


  // Relations are typically not included in response DTOs unless specifically needed and simplified
  // user: User;
  // dealership: Dealership;
  // oem: OEM;
}
