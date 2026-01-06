import { ApiProperty } from '@nestjs/swagger';

import {
  DealershipStatus,
  MonthlyProcessedWarrantyClaims,
} from '@prisma/client';

export class OEMDto {
  @ApiProperty({
    description: 'The unique identifier of the OEM',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the OEM',
    example: 'Toyota',
  })
  public name: string;

  @ApiProperty({
    description: 'The internal name of the OEM',
    example: 'toyota',
  })
  public internalName: string;

  @ApiProperty({
    description: 'The description of the OEM',
    example: 'Toyota Motor Corporation',
  })
  public description: string;
}

export class AdminUserDto {
  @ApiProperty({
    description: 'The unique identifier of the admin user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The email of the admin user',
    example: 'admin@dealership.com',
  })
  public email: string;

  @ApiProperty({
    description: 'The phone number of the admin user in E.164 format',
    example: '+14155552671',
    required: false,
  })
  public phoneNumber?: string;

  @ApiProperty({
    description: 'The first name of the admin user',
    example: 'John',
  })
  public firstName: string;

  @ApiProperty({
    description: 'The last name of the admin user',
    example: 'Doe',
  })
  public lastName: string;
}

export class DMSDto {
  @ApiProperty({
    description: 'The unique identifier of the DMS',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The name of the DMS',
    example: 'CDK Global',
  })
  public name: string;
}

export class DealershipResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the dealership',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The external ID from Motive Retail integration',
    example: 'MOTIVE-123456',
    required: false,
  })
  public externalId: string | null;

  @ApiProperty({
    description: 'The name of the dealership',
    example: 'Toyota Downtown',
  })
  public name: string;

  @ApiProperty({
    description: 'The location of the dealership',
    example: '123 Main St, City, State 12345',
  })
  public location: string;

  @ApiProperty({
    description: 'The status of the dealership',
    enum: DealershipStatus,
    example: DealershipStatus.PENDING_APPROVAL,
  })
  public status: DealershipStatus;

  @ApiProperty({
    description: 'The date when the dealership was created',
    example: '2024-03-20T12:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the dealership was last updated',
    example: '2024-03-20T12:00:00Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'The ID of the user who created this dealership',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  public createdBy: string;

  @ApiProperty({
    description: 'The DMS ID of the dealership',
    example: 'CDK-123456',
    required: false,
  })
  public dmsId: string | null;

  @ApiProperty({
    description: 'The DMS information of the dealership',
    type: DMSDto,
    required: false,
  })
  public dms: DMSDto | null;

  @ApiProperty({
    description: 'The monthly processed warranty claims',
    example: MonthlyProcessedWarrantyClaims.LESS_THAN_100,
    required: false,
    enum: MonthlyProcessedWarrantyClaims,
  })
  public monthlyProcessedWarrantyClaims: MonthlyProcessedWarrantyClaims | null;

  @ApiProperty({
    description: 'The OEMs associated with this dealership',
    type: [OEMDto],
  })
  public oems: OEMDto[];

  @ApiProperty({
    description: 'The admin user of this dealership',
    type: AdminUserDto,
    required: false,
  })
  public adminUser?: AdminUserDto;

  // Relations are typically not included in response DTOs unless specifically needed and simplified
  // claims: Claim[];
  // oem: OEM;
  // user: User;
  // oemConnections: OEMConnection[];
}
