import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AvatarUpload, DocumentUpload, ImageUpload, ImagesUpload } from './decorators/file-upload.decorator';
import { MultipleUploadResponseDto, UploadResponseDto } from './dto/upload-response.dto';
import { StorageService } from './storage.service';

@ApiTags('Storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload/avatar')
  @AvatarUpload('avatar')
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiResponse({
    status: 201,
    description: 'Avatar uploaded successfully',
    type: UploadResponseDto,
  })
  public async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadResponseDto> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return await this.storageService.uploadFile(file, {
      folder: 'avatars',
      generateUniqueKey: true,
    });
  }

  @Post('upload/image')
  @ImageUpload('image')
  @ApiOperation({ summary: 'Upload single image' })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully',
    type: UploadResponseDto,
  })
  public async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ): Promise<UploadResponseDto> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return await this.storageService.uploadFile(file, {
      folder: folder || 'images',
      generateUniqueKey: true,
    });
  }

  @Post('upload/images')
  @ImagesUpload('images', 5) // Max 5 images
  @ApiOperation({ summary: 'Upload multiple images' })
  @ApiResponse({
    status: 201,
    description: 'Images uploaded successfully',
    type: MultipleUploadResponseDto,
  })
  public async uploadImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('folder') folder?: string,
  ): Promise<MultipleUploadResponseDto> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    const uploadPromises = files.map((file) =>
      this.storageService.uploadFile(file, {
        folder: folder || 'images',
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

  @Post('upload/document')
  @DocumentUpload('document')
  @ApiOperation({ summary: 'Upload document (PDF, DOC, DOCX, TXT)' })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
    type: UploadResponseDto,
  })
  public async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ): Promise<UploadResponseDto> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return await this.storageService.uploadFile(file, {
      folder: folder || 'documents',
      generateUniqueKey: true,
    });
  }

  @Delete('files/:key')
  @ApiOperation({ summary: 'Delete a file by key' })
  @ApiResponse({
    status: 200,
    description: 'File deleted successfully',
  })
  public async deleteFile(@Param('key') key: string): Promise<{ message: string }> {
    await this.storageService.deleteFile(key);

    return { message: 'File deleted successfully' };
  }
}