import { IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class ApproveDealershipDto {
  @ApiProperty({
    description: 'The external ID from Motive Retail integration',
    example: 'MOTIVE-123456',
    required: true,
  })
  @IsString()
  public externalId: string;
}
