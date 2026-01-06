import { ApiProperty } from '@nestjs/swagger';

import { UserMentionResponseDto } from '../../users/dto/user-mention-response.dto';

export class CommentResponseDto {
  @ApiProperty({
    description: 'Comment ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'Comment content',
    example: 'This claim looks good to me. @john.doe please review the documentation.',
  })
  public content: string;

  @ApiProperty({
    description: 'Array of mentioned user IDs',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  public mentions: string[];

  @ApiProperty({
    description: 'Comment creation timestamp',
    example: '2025-01-15T10:30:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'Comment last update timestamp',
    example: '2025-01-15T10:30:00Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'User ID who created the comment',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public createdBy: string;

  @ApiProperty({
    description: 'User ID who created the comment',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public userId: string;

  @ApiProperty({
    description: 'Claim ID the comment belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public claimId: string;

  @ApiProperty({
    description: 'Comment author details',
    type: UserMentionResponseDto,
  })
  public user: UserMentionResponseDto;

  @ApiProperty({
    description: 'Mentioned users details',
    type: [UserMentionResponseDto],
  })
  public mentionedUsers: UserMentionResponseDto[];

  @ApiProperty({
    description: 'Parent comment ID if this is a reply',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public parentId?: string;

  @ApiProperty({
    description: 'Number of direct replies to this comment',
    example: 3,
  })
  public replyCount: number;
}