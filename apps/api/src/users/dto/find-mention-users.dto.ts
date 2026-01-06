import { PaginationDto } from '@libs/common';
import { IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class FindMentionUsersDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter users by first name for mention search',
    required: false,
    example: 'John',
  })
  @IsString()
  @IsOptional()
  public firstName?: string;

  @ApiProperty({
    description: 'Filter users by last name for mention search',
    required: false,
    example: 'Doe',
  })
  @IsString()
  @IsOptional()
  public lastName?: string;

  @ApiProperty({
    description: 'Filter users by email for mention search',
    required: false,
    example: 'john.doe@example.com',
  })
  @IsString()
  @IsOptional()
  public email?: string;

  @ApiProperty({
    description: 'Filter users by dealership ID for cross-dealership communication',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public dealershipId?: string;
}