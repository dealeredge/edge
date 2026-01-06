import { ApiProperty } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({
    description: 'Success message indicating the registration was received',
    example:
      'Registration successful. Please check your email for activation instructions.',
  })
  public message: string;
}
