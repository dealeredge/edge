import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';

export class CreateRoleDto {
  @ApiProperty({ 
    description: 'The name of the role',
    enum: RoleName,
    example: RoleName.DEALERSHIP_OWNER
  })
  @IsString()
  @IsNotEmpty()
  public name: RoleName;

  @ApiProperty({ description: 'The description of the role' })
  @IsString()
  @IsNotEmpty()
  public description: string;
}
