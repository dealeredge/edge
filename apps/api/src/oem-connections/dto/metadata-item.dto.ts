import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class MetadataItemDto {
  @ApiProperty({
    description: 'The key name for the metadata item',
    example: 'apiEndpoint',
  })
  @IsString()
  @IsNotEmpty()
  public key: string;

  @ApiProperty({
    description: 'The value for the metadata item',
    example: 'https://api.ford.com/warranty',
  })
  @IsString()
  @IsNotEmpty()
  public value: string;
}