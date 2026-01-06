import { ApiProperty } from '@nestjs/swagger';

import { Prisma } from '@prisma/client';

import { MetadataItemDto } from './metadata-item.dto';

export class OEMConnectionDto {
  @ApiProperty({
    description: 'The unique identifier of the OEM connection',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  public id: string;

  @ApiProperty({
    description: 'The username for the OEM connection',
    example: 'fordadmin',
  })
  public username: string;

  @ApiProperty({
    description: 'The OEM ID this connection belongs to',
    example: '123e4567-e89b-12d3-a456-426614174001',
    type: 'string',
    format: 'uuid',
  })
  public oemId: string;

  @ApiProperty({
    description: 'The OEM name this connection belongs to',
    example: 'Ford',
  })
  public oemName: string;

  @ApiProperty({
    description: 'The dealership ID this connection belongs to',
    example: '123e4567-e89b-12d3-a456-426614174002',
    type: 'string',
    format: 'uuid',
  })
  public dealershipId: string;

  @ApiProperty({
    description: 'The dealership name this connection belongs to',
    example: 'Ford Downtown',
  })
  public dealershipName: string;

  @ApiProperty({
    description: 'The user ID who created this connection',
    example: '123e4567-e89b-12d3-a456-426614174003',
    type: 'string',
    format: 'uuid',
  })
  public userId: string;

  @ApiProperty({
    description: 'The date when the connection was created',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the connection was last updated',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'Additional metadata for the OEM connection as key-value pairs',
    example: [
      { key: 'apiEndpoint', value: 'https://api.ford.com/warranty' },
      { key: 'authMethod', value: 'oauth2' },
      { key: 'notes', value: 'Requires VPN access' }
    ],
    type: [MetadataItemDto],
    required: false,
  })
  public metadata?: MetadataItemDto[];
}
