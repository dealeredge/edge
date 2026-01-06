import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class PasswordResetEmailDto {
  @ApiProperty({
    description: 'Email address of the recipient',
    example: 'user@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  public to: string;

  @ApiProperty({
    description: 'First name of the user',
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  public firstName: string;

  @ApiProperty({
    description: 'Name of the dealership',
    example: 'Toyota Dealership',
  })
  @IsString()
  @IsNotEmpty()
  public dealershipName: string;

  @ApiProperty({
    description: 'URL for password reset',
    example:
      'https://app.dealeredge.com/update-password?token=xyz&isFirstLogin=false',
  })
  @IsString()
  @IsNotEmpty()
  public resetPasswordUrl: string;
}
