import { IsEmail, IsString, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user. Must be a valid email format.',
    required: true,
    type: String,
  })
  @IsEmail()
  public email: string;

  @ApiProperty({
    example: 'password123',
    description:
      'The password of the user. Must be at least 6 characters long.',
    required: true,
    type: String,
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  public password: string;
}
