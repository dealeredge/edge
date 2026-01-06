import { ApiProperty } from '@nestjs/swagger';

export class RoleDto {
  @ApiProperty({ description: 'The unique identifier of the role' })
  public id: string;

  @ApiProperty({ description: 'The name of the role' })
  public name: string;

  @ApiProperty({ description: 'The description of the role' })
  public description: string;

  @ApiProperty({ description: 'The permissions associated with the role' })
  public permissions: string[];

  @ApiProperty({ description: 'The date when the role was created' })
  public createdAt: Date;

  @ApiProperty({ description: 'The date when the role was last updated' })
  public updatedAt: Date;
}
