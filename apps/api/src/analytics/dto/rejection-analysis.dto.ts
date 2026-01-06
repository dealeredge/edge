import { ApiProperty } from '@nestjs/swagger';

export class RejectionDataPointDto {
  @ApiProperty({
    description: 'Day number or time period',
    example: 20,
    type: 'number',
  })
  public day: number;

  @ApiProperty({
    description: 'Number of rejections for this period',
    example: 5,
    type: 'number',
  })
  public rejections: number;

  @ApiProperty({
    description: 'Date for this data point',
    example: '2024-05-20',
  })
  public date: string;
}

export class RejectionAnalysisDto {
  @ApiProperty({
    description: 'Rejection trend data points over time',
    type: [RejectionDataPointDto],
  })
  public data: RejectionDataPointDto[];

  @ApiProperty({
    description: 'Maximum number of rejections in the period',
    example: 30,
    type: 'number',
  })
  public maxRejections: number;
}