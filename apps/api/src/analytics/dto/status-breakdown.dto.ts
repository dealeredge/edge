import { ApiProperty } from '@nestjs/swagger';

export class StatusBreakdownItemDto {
  @ApiProperty({
    description: 'Status category',
    example: 'Awaiting OEM response',
  })
  public status: string;

  @ApiProperty({
    description: 'Number of claims with this status',
    example: 25,
    type: 'number',
  })
  public count: number;

  @ApiProperty({
    description: 'Total amount for claims with this status',
    example: 45000,
    type: 'number',
  })
  public amount: number;

  @ApiProperty({
    description: 'Color for chart visualization',
    example: '#3b82f6',
  })
  public color: string;
}

export class StatusBreakdownDto {
  @ApiProperty({
    description: 'Breakdown of claims by status',
    type: [StatusBreakdownItemDto],
  })
  public breakdown: StatusBreakdownItemDto[];
}