import { PaginationDto } from '@libs/common';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { Prisma } from '@prisma/client';

export class FindAllOemConnectionsDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter by OEM ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public oemId?: string;

  @ApiProperty({
    description: 'Filter by OEM brand name',
    example: 'Ford',
    required: false,
  })
  @IsString()
  @IsOptional()
  public oemName?: string;

  @ApiProperty({
    description: 'Filter by dealership ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
    required: false,
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public dealershipId?: string;

  @ApiProperty({
    description: 'Filter by user ID',
    example: '123e4567-e89b-12d3-a456-426614174002',
    required: false,
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public userId?: string;

  @ApiProperty({
    description: 'Filter by username',
    example: 'oem_username',
    required: false,
  })
  @IsString()
  @IsOptional()
  public username?: string;
}
