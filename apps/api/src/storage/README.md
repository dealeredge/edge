# Storage Service

S3-compatible storage service for NestJS with support for Minio (local development) and Digital Ocean Spaces (production).

## Features

- ✅ S3-compatible storage (Minio, AWS S3, Digital Ocean Spaces)
- ✅ File validation (size, type, extension)
- ✅ Image upload utilities with automatic validation
- ✅ Unique filename generation to avoid conflicts
- ✅ Pre-configured decorators for common use cases
- ✅ Environment-based configuration
- ✅ Comprehensive error handling
- ✅ Swagger/OpenAPI documentation

## Environment Setup

Add the following variables to your `.env` file:

```bash
# S3-Compatible Storage Configuration
S3_ENDPOINT=http://localhost:9000              # Minio for local, remove for AWS S3
S3_ACCESS_KEY_ID=minioadmin                    # Your access key
S3_SECRET_ACCESS_KEY=minioadmin                # Your secret key
S3_BUCKET_NAME=dealeredge-files                # Bucket name
S3_REGION=us-east-1                            # AWS region
S3_FORCE_PATH_STYLE=true                       # Required for Minio

# File Upload Configuration
MAX_FILE_SIZE=5242880                          # 5MB in bytes
ALLOWED_IMAGE_TYPES=image/jpeg,image/jpg,image/png,image/gif,image/webp
```

## Usage Examples

### 1. Avatar Upload

```typescript
import { Controller, Post, UploadedFile } from '@nestjs/common';
import { AvatarUpload, StorageService, UploadResponseDto } from '../storage';

@Controller('users')
export class UsersController {
  constructor(private readonly storageService: StorageService) {}

  @Post('avatar')
  @AvatarUpload('avatar') // Automatically validates image files up to 2MB
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadResponseDto> {
    return await this.storageService.uploadFile(file, {
      folder: 'avatars',
      generateUniqueKey: true,
    });
  }
}
```

### 2. Multiple Image Upload

```typescript
import { Controller, Post, UploadedFiles } from '@nestjs/common';
import { ImagesUpload, StorageService, MultipleUploadResponseDto } from '../storage';

@Controller('products')
export class ProductsController {
  constructor(private readonly storageService: StorageService) {}

  @Post('images')
  @ImagesUpload('images', 5, 10) // Max 5 files, 10MB each
  async uploadProductImages(
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<MultipleUploadResponseDto> {
    const uploadPromises = files.map((file) =>
      this.storageService.uploadFile(file, {
        folder: 'products',
        generateUniqueKey: true,
      }),
    );

    const uploadResults = await Promise.all(uploadPromises);

    return {
      files: uploadResults,
      totalFiles: uploadResults.length,
      totalSize: uploadResults.reduce((sum, result) => sum + result.size, 0),
    };
  }
}
```

### 3. Custom File Validation

```typescript
import { Controller, Post, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileValidator, StorageService } from '../storage';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadResponseDto> {
    // Custom validation
    const validationOptions = FileValidator.getDocumentValidationOptions(20); // 20MB limit
    FileValidator.validateFileOrThrow(file, validationOptions);

    return await this.storageService.uploadFile(file, {
      folder: 'documents',
      generateUniqueKey: true,
    });
  }
}
```

### 4. File Management

```typescript
import { Controller, Delete, Get, Param } from '@nestjs/common';
import { StorageService } from '../storage';

@Controller('files')
export class FilesController {
  constructor(private readonly storageService: StorageService) {}

  @Get(':key(*)')
  async getFileUrl(@Param('key') key: string): Promise<{ url: string }> {
    const url = await this.storageService.getFileUrl(key, 3600); // 1 hour expiry
    return { url };
  }

  @Delete(':key(*)')
  async deleteFile(@Param('key') key: string): Promise<{ message: string }> {
    await this.storageService.deleteFile(key);
    return { message: 'File deleted successfully' };
  }
}
```

## Available Decorators

### `@AvatarUpload(fieldName?)`
- Pre-configured for avatar uploads
- 2MB size limit
- Image files only
- Single file upload

### `@ImageUpload(fieldName?, maxSizeMB?)`
- Configurable image upload
- Default 5MB size limit
- Image files only
- Single file upload

### `@ImagesUpload(fieldName?, maxCount?, maxSizeMB?)`
- Multiple image uploads
- Default 10 files max, 5MB each
- Image files only

### `@DocumentUpload(fieldName?, maxSizeMB?)`
- Document file uploads
- Default 10MB size limit
- PDF, DOC, DOCX, TXT files

## File Validation

The service includes comprehensive file validation:

- **Size validation**: Configurable maximum file size
- **MIME type validation**: Restrict allowed file types
- **Extension validation**: Validate file extensions
- **Content validation**: Verify file content matches declared type

## Storage Configuration

### For Minio (Local Development)
```typescript
{
  endpoint: 'http://localhost:9000',
  accessKeyId: 'minioadmin',
  secretAccessKey: 'minioadmin',
  forcePathStyle: true, // Required for Minio
}
```

### For Digital Ocean Spaces
```typescript
{
  endpoint: 'https://your-space-name.fra1.digitaloceanspaces.com',
  accessKeyId: 'your-spaces-access-key',
  secretAccessKey: 'your-spaces-secret-key',
  forcePathStyle: false,
}
```

### For AWS S3
```typescript
{
  // endpoint: undefined, // Use default AWS S3 endpoints
  region: 'us-east-1',
  accessKeyId: 'your-aws-access-key',
  secretAccessKey: 'your-aws-secret-key',
  forcePathStyle: false,
}
```

## Error Handling

The service provides comprehensive error handling:

- **Upload failures**: Network issues, permission errors
- **Validation failures**: Size, type, or extension violations
- **Storage errors**: Bucket creation, file operations
- **Configuration errors**: Invalid credentials or endpoints

All errors include descriptive messages and proper HTTP status codes.

## Testing

To test the storage service with Minio:

1. Start the Docker services:
   ```bash
   npm run docker
   ```

2. Access Minio Console at: http://localhost:9001
   - Username: `minioadmin`
   - Password: `minioadmin`

3. The bucket will be created automatically on first use.

## API Documentation

The storage endpoints are automatically documented in Swagger/OpenAPI. Visit `/api` on your NestJS application to see the interactive documentation.