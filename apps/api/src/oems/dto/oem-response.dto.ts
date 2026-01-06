import { ApiProperty } from '@nestjs/swagger';

export class OEMPortalResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the portal',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the portal',
    example: 'BMW Portal',
  })
  public name: string;

  @ApiProperty({
    description: 'The internal name of the portal',
    example: 'bmw-portal',
  })
  public internalName: string;

  @ApiProperty({
    description: 'The description of the portal',
    example: 'BMW Portal for claims and data',
  })
  public description: string;

  @ApiProperty({
    description: 'The base URL of the portal',
    example: 'https://bmw-api.example.com',
  })
  public baseUrl: string;

  @ApiProperty({
    description: 'The authentication URL of the portal',
    example: 'https://bmw-auth.example.com',
  })
  public authUrl: string;

  @ApiProperty({
    description: 'The claims URL of the portal',
    example: 'https://bmw-claims.example.com',
  })
  public claimsUrl: string;

  @ApiProperty({
    description: 'Whether the portal requires VPN access',
    example: true,
  })
  public isVPNRequired: boolean;

  @ApiProperty({
    description: 'Whether the portal requires OTP',
    example: false,
  })
  public isOTPRequired: boolean;

  @ApiProperty({
    description: 'The date when the portal was created',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the portal was last updated',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'The ID of the user who created this portal',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  public createdBy: string;
}

export class OemResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the OEM',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the OEM',
    example: 'BMW',
  })
  public name: string;

  @ApiProperty({
    description: 'The internal name of the OEM',
    example: 'bmw',
  })
  public internalName: string;

  @ApiProperty({
    description: 'The description of the OEM',
    example: 'BMW Group',
  })
  public description: string;

  @ApiProperty({
    description: 'Whether the OEM is integrated',
    example: false,
  })
  public isIntegrated: boolean;

  @ApiProperty({
    description: 'The date when the OEM was created',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the OEM was last updated',
    example: '2024-03-20T12:00:00Z',
    type: 'string',
    format: 'date-time',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'The ID of the user who created this OEM',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  public createdBy: string;

  @ApiProperty({
    description: 'The portal information for this OEM',
    type: OEMPortalResponseDto,
    required: false,
  })
  public portal?: OEMPortalResponseDto;
}
