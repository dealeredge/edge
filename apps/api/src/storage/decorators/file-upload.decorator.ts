import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

import { createImageUploadConfig, createDocumentUploadConfig } from '../utils/multer.util';

/**
 * Decorator for single image upload with validation
 */
export function ImageUpload(
  fieldName: string = 'file',
  maxSizeMB: number = 5,
) {
  return applyDecorators(
    UseInterceptors(
      FileInterceptor(fieldName, createImageUploadConfig(maxSizeMB) as MulterOptions),
    ),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      description: 'Image file upload',
      type: 'multipart/form-data',
      schema: {
        type: 'object',
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
            description: `Image file (max ${maxSizeMB}MB)`,
          },
        },
      },
    }),
  );
}

/**
 * Decorator for multiple image uploads with validation
 */
export function ImagesUpload(
  fieldName: string = 'files',
  maxCount: number = 10,
  maxSizeMB: number = 5,
) {
  return applyDecorators(
    UseInterceptors(
      FilesInterceptor(fieldName, maxCount, createImageUploadConfig(maxSizeMB) as MulterOptions),
    ),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      description: 'Multiple image files upload',
      type: 'multipart/form-data',
      schema: {
        type: 'object',
        properties: {
          [fieldName]: {
            type: 'array',
            items: {
              type: 'string',
              format: 'binary',
            },
            description: `Image files (max ${maxCount} files, ${maxSizeMB}MB each)`,
          },
        },
      },
    }),
  );
}

/**
 * Decorator for single document upload with validation
 */
export function DocumentUpload(
  fieldName: string = 'file',
  maxSizeMB: number = 10,
) {
  return applyDecorators(
    UseInterceptors(
      FileInterceptor(fieldName, createDocumentUploadConfig(maxSizeMB) as MulterOptions),
    ),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      description: 'Document file upload',
      type: 'multipart/form-data',
      schema: {
        type: 'object',
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
            description: `Document file (max ${maxSizeMB}MB)`,
          },
        },
      },
    }),
  );
}

/**
 * Decorator for avatar upload (specific for user avatars)
 */
export function AvatarUpload(fieldName: string = 'avatar') {
  return ImageUpload(fieldName, 2); // 2MB limit for avatars
}