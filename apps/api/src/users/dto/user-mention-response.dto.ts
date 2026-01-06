import { ApiProperty } from '@nestjs/swagger';

export class UserMentionResponseDto {
  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
  })
  public firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
  })
  public lastName: string;

  @ApiProperty({
    description: 'User email',
    example: 'john.doe@example.com',
  })
  public email: string;
}