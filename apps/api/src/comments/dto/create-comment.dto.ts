import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({
    description: 'The content of the comment',
    example: 'This claim looks good to me. @John Doe please review the documentation.',
  })
  @IsString()
  @IsNotEmpty()
  public content: string;

  @ApiProperty({
    description: 'ID of the parent comment if this is a reply (max depth: 1 level)',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public parentId?: string;
}