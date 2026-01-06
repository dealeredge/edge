import { ApiProperty } from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

export class RoleResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the role',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the role',
    example: RoleName.DEALERSHIP_OWNER,
    enum: RoleName,
  })
  public name: string;

  @ApiProperty({
    description: 'The description of the role',
    example: 'Administrator role with full access to the system',
    minLength: 2,
    maxLength: 200,
  })
  public description: string;

  @ApiProperty({
    description: 'The permissions associated with the role',
    example: ['users:read', 'users:write', 'roles:read'],
    type: [String],
  })
  public permissions: string[];

  @ApiProperty({
    description: 'The date when the role was created',
    example: '2024-03-20T12:00:00Z',
    format: 'date-time',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the role was last updated',
    example: '2024-03-20T12:00:00Z',
    format: 'date-time',
  })
  public updatedAt: Date;
}
