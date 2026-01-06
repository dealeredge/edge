import { ApiProperty } from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

export class AuthUserResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the user. UUID format.',
    required: true,
    type: String,
  })
  public id: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user.',
    required: true,
    type: String,
  })
  public email: string;

  @ApiProperty({
    example: 'John',
    description: 'The first name of the user.',
    required: true,
    type: String,
  })
  public firstName: string;

  @ApiProperty({
    example: 'Doe',
    description: 'The last name of the user.',
    required: true,
    type: String,
  })
  public lastName: string;

  @ApiProperty({
    example: RoleName.DEALERSHIP_STAFF_USER,
    description:
      'The role of the user in the system. Possible values: DEALER_EDGE_SUPER_ADMIN (full system access), DEALER_EDGE_STAFF_USER (staff user), DEALERSHIP_OWNER (dealership owner), DEALERSHIP_STAFF_USER (dealership staff user).',
    required: true,
    type: String,
    enum: RoleName,
  })
  public role: string;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174001',
    description: 'The ID of the dealership the user belongs to. UUID format.',
    required: true,
    type: String,
  })
  public dealershipId: string;

  @ApiProperty({
    example: 'Acme Dealership',
    description: 'The name of the dealership the user belongs to.',
    required: false,
    type: String,
  })
  public dealershipName?: string;

  @ApiProperty({
    example: ['users:read', 'users:write'],
    description: "The permissions associated with the user's role.",
    required: true,
    type: [String],
  })
  public permissions: string[];

  @ApiProperty({
    example: 'ACTIVE',
    description: 'The status of the user account.',
    required: true,
    type: String,
    enum: ['ACTIVE', 'BLOCKED', 'INACTIVE', 'PENDING'],
  })
  public status: string;
}

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description:
      'JWT access token. This token must be included in the Authorization header for protected endpoints.',
    required: true,
    type: String,
  })
  public access_token: string;

  @ApiProperty({
    type: AuthUserResponseDto,
    description:
      'User information including ID, email, name, role, and dealership details.',
    required: true,
  })
  public user: AuthUserResponseDto;
}
