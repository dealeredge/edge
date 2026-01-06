import { ApiProperty } from '@nestjs/swagger';

export class ClaimOverviewItemDto {
  @ApiProperty({
    description: 'Type of amount (submitted, approved, rejected)',
    example: 'submitted',
  })
  public type: string;

  @ApiProperty({
    description: 'Total amount for this type',
    example: 148000,
    type: 'number',
  })
  public amount: number;

  @ApiProperty({
    description: 'Number of claims for this type',
    example: 50,
    type: 'number',
  })
  public count: number;

  @ApiProperty({
    description: 'Color for chart visualization',
    example: '#2563eb',
  })
  public color: string;
}

export class ClaimOverviewDto {
  @ApiProperty({
    description: 'Breakdown of claim amounts and counts by type',
    type: [ClaimOverviewItemDto],
  })
  public overview: ClaimOverviewItemDto[];

  @ApiProperty({
    description: 'Total number of claims submitted',
    example: 123100,
    type: 'number',
  })
  public totalClaimsSubmitted: number;

  @ApiProperty({
    description: 'Total approved amount',
    example: 148000,
    type: 'number',
  })
  public totalApprovedAmount: number;
}