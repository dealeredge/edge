import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class PaginationDto {
  @ApiProperty({
    required: false,
    default: 0,
    description: 'Page number (0-based)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  public page: number = 0;

  @ApiProperty({ required: false, default: 10, description: 'Items per page' })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  public limit: number = 10;

  @ApiProperty({
    required: false,
    default: 'createdAt',
    description: 'Field to sort by',
  })
  @IsString()
  @IsOptional()
  public sortBy: string = 'createdAt';

  @ApiProperty({
    required: false,
    default: SortOrder.DESC,
    enum: SortOrder,
    description: 'Sort order (asc/desc)',
  })
  @IsEnum(SortOrder)
  @IsOptional()
  public sortOrder: SortOrder = SortOrder.DESC;
}
