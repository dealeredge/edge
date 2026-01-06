import { IsEmail, IsNotEmpty, IsString, IsUrl } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class DealershipActivationEmailDto {
  @ApiProperty({
    description: 'Email address of the recipient',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  public to: string;

  @ApiProperty({
    description: 'First name of the recipient',
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  public firstName: string;

  @ApiProperty({
    description: 'Name of the dealership being activated',
    example: 'Toyota Downtown',
  })
  @IsString()
  @IsNotEmpty()
  public dealershipName: string;

  @ApiProperty({
    description: 'URL for setting up the password',
    example:
      'https://app.dealeredge.com/setup-password?token=xyz123&isFirstLogin=true',
  })
  @IsUrl()
  @IsNotEmpty()
  public setupPasswordUrl: string;
}
