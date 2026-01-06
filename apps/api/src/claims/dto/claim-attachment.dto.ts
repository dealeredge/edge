import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class ClaimAttachmentDto {
  @ApiProperty({
    description: 'The unique identifier of the attachment',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  public id: string;

  @ApiProperty({
    description: 'The original file name',
    example: 'invoice.pdf',
  })
  @IsString()
  @IsNotEmpty()
  public originalName: string;

  @ApiProperty({
    description: 'The display name (can be customized by user)',
    example: 'Service Invoice - March 2024',
  })
  @IsString()
  @IsNotEmpty()
  public displayName: string;

  @ApiProperty({
    description: 'The storage key for the file',
    example: 'claims/attachments/uuid/invoice.pdf',
  })
  @IsString()
  @IsNotEmpty()
  public fileKey: string;

  @ApiProperty({
    description: 'The URL to access the file',
    example: 'https://storage.example.com/claims/attachments/uuid/invoice.pdf',
  })
  @IsString()
  @IsNotEmpty()
  public url: string;

  @ApiProperty({
    description: 'The MIME type of the file',
    example: 'application/pdf',
  })
  @IsString()
  @IsNotEmpty()
  public mimeType: string;

  @ApiProperty({
    description: 'The size of the file in bytes',
    example: 1024576,
  })
  @IsNotEmpty()
  public size: number;

  @ApiProperty({
    description: 'The date when the attachment was uploaded',
    example: '2024-03-20T12:00:00Z',
  })
  @IsNotEmpty()
  public uploadedAt: Date;

  @ApiProperty({
    description: 'The ID of the user who uploaded the attachment',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  public uploadedBy: string;

  @ApiProperty({
    description: 'The ID of the dealership this attachment belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  public dealershipId?: string;
}

export class CreateAttachmentDto {
  @ApiProperty({
    description: 'The display name for the attachment (optional)',
    example: 'Service Invoice - March 2024',
    required: false,
  })
  @IsString()
  @IsOptional()
  public displayName?: string;

  @ApiProperty({
    description: 'The folder to upload the file to (optional)',
    example: 'claims/attachments',
    required: false,
  })
  @IsString()
  @IsOptional()
  public folder?: string;
}

export class UpdateAttachmentDto {
  @ApiProperty({
    description: 'The new display name for the attachment',
    example: 'Updated Service Invoice - March 2024',
  })
  @IsString()
  @IsNotEmpty()
  public displayName: string;
}