import { IsNotEmpty, IsString, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class SetupPasswordDto {
  @ApiProperty({
    description: 'The new password for the user account',
    minLength: 8,
    example: 'newSecurePassword123',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  public password: string;
}
