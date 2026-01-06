import { PaginationDto } from '@libs/common';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class FindAllOemsDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter OEMs by name (case-insensitive partial match)',
    required: false,
    example: 'Toyota',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  public name?: string;

  @ApiProperty({
    description:
      'Filter OEMs by internal name (case-insensitive partial match)',
    required: false,
    example: 'toyota',
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  public internalName?: string;

  @ApiProperty({
    description: 'Filter OEMs by description (case-insensitive partial match)',
    required: false,
    example: 'Japanese automobile manufacturer',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  public description?: string;

  @ApiProperty({
    description: 'Filter OEMs by integration status',
    required: false,
    example: true,
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') {
      return undefined;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }

    return Boolean(value);
  })
  public isIntegrated?: boolean;
}
