import { ApiProperty } from '@nestjs/swagger';

export class ProcessTimelineItemDto {
  @ApiProperty({
    description: 'Process stage name',
    example: 'RO open to claim submission',
  })
  public stage: string;

  @ApiProperty({
    description: 'Average time in days for this stage',
    example: 2.5,
    type: 'number',
  })
  public avgDays: number;

  @ApiProperty({
    description: 'Number of claims that went through this stage',
    example: 150,
    type: 'number',
  })
  public count: number;

  @ApiProperty({
    description: 'Color for chart visualization',
    example: '#ef4444',
  })
  public color: string;
}

export class ProcessTimelinesDto {
  @ApiProperty({
    description: 'Process timeline data for different stages',
    type: [ProcessTimelineItemDto],
  })
  public timelines: ProcessTimelineItemDto[];

  @ApiProperty({
    description: 'Overall average processing time in days',
    example: 5.2,
    type: 'number',
  })
  public overallAvgDays: number;
}