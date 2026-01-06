import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateOemPortalDto {
  @ApiProperty({
    description: 'The name of the portal',
    example: 'Honda Portal',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  public name?: string;

  @ApiProperty({
    description: 'The internal name of the portal',
    example: 'honda-portal',
    required: false,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  public internalName?: string;

  @ApiProperty({
    description: 'The description of the portal',
    example: 'Honda Portal for claims and data',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  public description?: string;

  @ApiProperty({
    description: 'The base URL of the portal',
    example: 'https://honda-api.example.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsUrl()
  public baseUrl?: string;

  @ApiProperty({
    description: 'The authentication URL of the portal',
    example: 'https://honda-auth.example.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsUrl()
  public authUrl?: string;

  @ApiProperty({
    description: 'The claims URL of the portal',
    example: 'https://honda-claims.example.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsUrl()
  public claimsUrl?: string;

  @ApiProperty({
    description: 'Whether the portal requires VPN',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  public isVPNRequired?: boolean;

  @ApiProperty({
    description: 'Whether the portal requires OTP',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  public isOTPRequired?: boolean;
}

export class UpdateOemDto {
  @ApiProperty({
    description: 'The name of the OEM',
    example: 'Honda',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  public name?: string;

  @ApiProperty({
    description: 'The internal name of the OEM',
    example: 'honda',
    required: false,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  public internalName?: string;

  @ApiProperty({
    description: 'The description of the OEM',
    example:
      'Honda Motor Company, Ltd. is a Japanese public multinational conglomerate manufacturer of automobiles, motorcycles, and power equipment.',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  public description?: string;

  @ApiProperty({
    description: 'Whether the OEM is integrated',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  public isIntegrated?: boolean;

  @ApiProperty({
    description: 'Portal information',
    type: UpdateOemPortalDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => UpdateOemPortalDto)
  @IsOptional()
  public portal?: UpdateOemPortalDto;
}
