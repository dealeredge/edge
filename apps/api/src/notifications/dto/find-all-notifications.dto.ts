import { PaginationDto } from '@libs/common';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { NotificationType } from '@prisma/client';

export class FindAllNotificationsDto extends PaginationDto {
  @ApiProperty({
    required: false,
    description: 'Filter notifications by read status',
    example: false,
    default: undefined,
  })
  @IsBoolean()
  @IsOptional()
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
  public isRead?: boolean;

  @ApiProperty({
    enum: NotificationType,
    required: false,
    description: 'Filter notifications by type',
    example: NotificationType.NEW_COMMENT,
    default: undefined,
  })
  @IsEnum(NotificationType)
  @IsOptional()
  public type?: NotificationType;
}
