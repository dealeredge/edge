import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    description: 'Unique key/identifier for the uploaded file',
    example: 'avatars/123e4567-e89b-12d3-a456-426614174000.jpg',
  })
  public key: string;

  @ApiProperty({
    description: 'Publicly accessible URL to the uploaded file',
    example: 'https://storage.example.com/bucket/avatars/123e4567-e89b-12d3-a456-426614174000.jpg',
  })
  public url: string;

  @ApiProperty({
    description: 'Original filename of the uploaded file',
    example: 'profile-picture.jpg',
  })
  public fileName: string;

  @ApiProperty({
    description: 'MIME type of the uploaded file',
    example: 'image/jpeg',
  })
  public mimeType: string;

  @ApiProperty({
    description: 'Size of the uploaded file in bytes',
    example: 1024000,
  })
  public size: number;
}

export class MultipleUploadResponseDto {
  @ApiProperty({
    description: 'Array of upload results',
    type: [UploadResponseDto],
  })
  public files: UploadResponseDto[];

  @ApiProperty({
    description: 'Total number of files uploaded',
    example: 3,
  })
  public totalFiles: number;

  @ApiProperty({
    description: 'Total size of all uploaded files in bytes',
    example: 3072000,
  })
  public totalSize: number;
}