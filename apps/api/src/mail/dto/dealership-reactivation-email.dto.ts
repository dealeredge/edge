import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class DealershipReactivationEmailDto {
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
    description: 'Name of the dealership being reactivated',
    example: 'Toyota Downtown',
  })
  @IsString()
  @IsNotEmpty()
  public dealershipName: string;
}
