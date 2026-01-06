import { PaginationDto } from '@libs/common';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class FindAllRolesDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter roles by description',
    required: false,
    example: 'Administrator role',
    minLength: 2,
    maxLength: 200,
  })
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(200)
  public description?: string;
}
