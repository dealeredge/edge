import { ApiProperty } from '@nestjs/swagger';

export class OemConnectionResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the OEM connection',
    example: '123e4567-e89b-12d3-a456-426614174000',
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
  })
  public userId: string;

  @ApiProperty({
    description: 'The date when the connection was created',
    example: '2024-03-20T12:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the connection was last updated',
    example: '2024-03-20T12:00:00Z',
  })
  public updatedAt: Date;
}
