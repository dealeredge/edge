import { ApiProperty } from '@nestjs/swagger';

import { DMS } from '@prisma/client';

export class SupportedDmsResponseDto implements DMS {
  @ApiProperty({
    description: 'The unique identifier of the DMS',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the DMS',
    example: 'Auto/Mate',
  })
  public name: string;

  @ApiProperty({
    description: 'The internal name of the DMS',
    example: 'automate',
  })
  public internalName: string;

  @ApiProperty({
    description: 'The description of the DMS',
    required: false,
    nullable: true,
  })
  public description: string | null;

  @ApiProperty({
    description: 'Whether the DMS is integrated',
    example: false,
  })
  public isIntegrated: boolean;

  @ApiProperty({
    description: 'The date when the DMS was created',
    example: '2024-01-01T00:00:00.000Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the DMS was last updated',
    example: '2024-01-01T00:00:00.000Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'The user who created the DMS',
    example: 'user@example.com',
  })
  public createdBy: string;
}
