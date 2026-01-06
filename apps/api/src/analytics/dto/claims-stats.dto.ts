import { ApiProperty } from '@nestjs/swagger';

export class ClaimsStatsItemDto {
  @ApiProperty({
    description: 'Status or category name',
    example: 'Total Claims',
  })
  public name: string;

  @ApiProperty({
    description: 'Total count of claims',
    example: 156,
  })
  public count: number;

  @ApiProperty({
    description: 'Total amount of claims',
    example: 234500.75,
  })
  public amount: number;

  @ApiProperty({
    description: 'Percentage growth from previous week',
    example: 6.7,
  })
  public growthPercentage: number;
}

export class ClaimsStatsDto {
  @ApiProperty({
    description: 'Statistics for total claims',
    type: ClaimsStatsItemDto,
  })
  public total: ClaimsStatsItemDto;

  @ApiProperty({
    description: 'Statistics for approved claims',
    type: ClaimsStatsItemDto,
  })
  public approved: ClaimsStatsItemDto;

  @ApiProperty({
    description: 'Statistics for rejected claims',
    type: ClaimsStatsItemDto,
  })
  public rejected: ClaimsStatsItemDto;

  @ApiProperty({
    description: 'Statistics for pending claims',
    type: ClaimsStatsItemDto,
  })
  public pending: ClaimsStatsItemDto;
}