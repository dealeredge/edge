import { IsBoolean, IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDmsDto {
  @ApiPropertyOptional({
    description: 'The name of the DMS',
    example: 'Auto/Mate',
  })
  @IsOptional()
  @IsString()
  public name?: string;

  @ApiPropertyOptional({
    description: 'The description of the DMS',
    example: 'Auto/Mate DMS System',
  })
  @IsOptional()
  @IsString()
  public description?: string;

  @ApiPropertyOptional({
    description: 'Whether the DMS is integrated',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  public isIntegrated?: boolean;
}
