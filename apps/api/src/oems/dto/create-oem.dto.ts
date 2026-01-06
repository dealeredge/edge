import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';

export class CreateOEMPortalDto {
  @IsString()
  @IsNotEmpty()
  public name: string;

  @IsString()
  @IsNotEmpty()
  public internalName: string;

  @IsString()
  @IsOptional()
  public description: string;

  @IsString()
  @IsNotEmpty()
  @IsUrl()
  public baseUrl: string;

  @IsString()
  @IsNotEmpty()
  @IsUrl()
  public authUrl: string;

  @IsString()
  @IsNotEmpty()
  @IsUrl()
  public claimsUrl: string;

  @IsOptional()
  @IsBoolean()
  public isVPNRequired: boolean;

  @IsOptional()
  @IsBoolean()
  public isOTPRequired: boolean;
}

export class CreateOemDto {
  @IsString()
  @IsNotEmpty()
  public name: string;

  @IsString()
  @IsNotEmpty()
  public internalName: string;

  @IsString()
  @IsOptional()
  public description: string;

  @ValidateNested()
  @Type(() => CreateOEMPortalDto)
  public portal: CreateOEMPortalDto;
}
