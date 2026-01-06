import { PartialType } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import { CreateRoleDto } from './create-role.dto';

export class UpdateRoleDto extends PartialType(CreateRoleDto) {
  @ApiProperty({
    description: 'The name of the role',
    enum: RoleName,
    example: RoleName.DEALERSHIP_OWNER,
    required: false,
  })
  public name?: RoleName;

  @ApiProperty({
    description: 'The description of the role',
    example: 'Administrator role with full access',
    required: false,
  })
  public description?: string;

  @ApiProperty({
    description: 'The permissions associated with the role',
    example: ['read:users', 'write:users'],
    required: false,
    type: [String],
  })
  public permissions?: string[];
}
